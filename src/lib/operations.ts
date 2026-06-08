import type {
  AgentDeployment,
  MockIntegration,
  OperationsTask,
  ProcessRun,
  RunStatus,
  SyntheticAssumptions,
  TaskSeverity,
  Workflow,
  WorkflowStep
} from "../types.js";

export interface StepOpportunity {
  stepId: string;
  label: string;
  owner: string;
  system: string;
  risk: WorkflowStep["risk"];
  manualMinutesPerWeek: number;
  automatableMinutesPerWeek: number;
  explanation: string;
}

export interface WorkflowOpportunity {
  workflowId: string;
  workflowName: string;
  businessUnit: string;
  volumePerWeek: number;
  manualMinutesPerWeek: number;
  automatableMinutesPerWeek: number;
  highestLeverageStep: StepOpportunity;
  steps: StepOpportunity[];
}

export interface PortfolioAnalytics {
  manualHoursPerWeek: number;
  projectedWeeklyHoursSaved: number;
  currentWeekVerifiedHoursSaved: number;
  annualizedProjectedValueUsd: number;
  opportunityCoveragePercent: number;
  activeRunCount: number;
  mockedIntegrationCount: number;
  runStatusCounts: Record<RunStatus, number>;
}

export interface ScoredTask extends OperationsTask {
  score: number;
  reason: string;
}

export interface DeploymentRecommendation {
  agentId: string;
  action: string;
  confidence: number;
  rationale: string;
  nextControls: string[];
}

const severityWeights: Record<TaskSeverity, number> = {
  low: 15,
  medium: 35,
  high: 60
};

const runStatusDefaults: Record<RunStatus, number> = {
  healthy: 0,
  attention: 0,
  blocked: 0
};

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

const round = (value: number, digits = 1) => {
  const factor = 10 ** digits;
  return Math.round((value + Number.EPSILON) * factor) / factor;
};

export function calculateWorkflowOpportunity(workflow: Workflow): WorkflowOpportunity {
  const steps = workflow.steps.map((step) => {
    const manualMinutesPerWeek = workflow.volumePerWeek * step.minutesManual;
    const automatableMinutesPerWeek = manualMinutesPerWeek * step.automationFit;

    return {
      stepId: step.id,
      label: step.label,
      owner: step.owner,
      system: step.system,
      risk: step.risk,
      manualMinutesPerWeek: round(manualMinutesPerWeek),
      automatableMinutesPerWeek: round(automatableMinutesPerWeek),
      explanation: `${Math.round(step.automationFit * 100)}% fit because the step has repeatable inputs from ${step.system} and ${step.controls.length} configured controls.`
    } satisfies StepOpportunity;
  });

  const highestLeverageStep = [...steps].sort(
    (left, right) => right.automatableMinutesPerWeek - left.automatableMinutesPerWeek
  )[0];

  return {
    workflowId: workflow.id,
    workflowName: workflow.name,
    businessUnit: workflow.businessUnit,
    volumePerWeek: workflow.volumePerWeek,
    manualMinutesPerWeek: round(sum(steps.map((step) => step.manualMinutesPerWeek))),
    automatableMinutesPerWeek: round(sum(steps.map((step) => step.automatableMinutesPerWeek))),
    highestLeverageStep,
    steps
  };
}

export function calculatePortfolioAnalytics(
  workflows: Workflow[],
  runs: ProcessRun[],
  agents: AgentDeployment[],
  integrations: MockIntegration[],
  assumptions: SyntheticAssumptions
): PortfolioAnalytics {
  const opportunities = workflows.map(calculateWorkflowOpportunity);
  const manualMinutesPerWeek = sum(opportunities.map((workflow) => workflow.manualMinutesPerWeek));
  const totalAutomatableMinutesPerWeek = sum(opportunities.map((workflow) => workflow.automatableMinutesPerWeek));
  const deployedAutomatableMinutesPerWeek = sum(
    opportunities.map((workflow) => {
      const scopedAgents = agents.filter((agent) => agent.workflowIds.includes(workflow.workflowId));
      const highestRollout = Math.max(0, ...scopedAgents.map((agent) => agent.rolloutPercentage));
      return workflow.automatableMinutesPerWeek * (highestRollout / 100);
    })
  );

  const runStatusCounts = runs.reduce<Record<RunStatus, number>>(
    (counts, run) => ({ ...counts, [run.status]: counts[run.status] + 1 }),
    { ...runStatusDefaults }
  );

  const projectedWeeklyHoursSaved = deployedAutomatableMinutesPerWeek / 60;

  return {
    manualHoursPerWeek: round(manualMinutesPerWeek / 60),
    projectedWeeklyHoursSaved: round(projectedWeeklyHoursSaved),
    currentWeekVerifiedHoursSaved: round(sum(runs.map((run) => run.manualMinutesAvoided)) / 60),
    annualizedProjectedValueUsd: Math.round(
      projectedWeeklyHoursSaved * assumptions.weeksPerYear * assumptions.hourlyOpsCostUsd
    ),
    opportunityCoveragePercent: round((deployedAutomatableMinutesPerWeek / totalAutomatableMinutesPerWeek) * 100),
    activeRunCount: runs.length,
    mockedIntegrationCount: integrations.filter((integration) => integration.mocked).length,
    runStatusCounts
  };
}

export function prioritizeTasks(tasks: OperationsTask[]): ScoredTask[] {
  return [...tasks]
    .map((task) => {
      const dueScore = task.dueInHours <= 4 ? 30 : task.dueInHours <= 8 ? 22 : task.dueInHours <= 24 ? 12 : 4;
      const blockerScore = task.status === "blocked" ? 18 : task.status === "waiting" ? 6 : 0;
      const effortBoost = Math.max(0, 12 - Math.ceil(task.estimateMinutes / 6));
      const score = severityWeights[task.severity] + dueScore + blockerScore + effortBoost;
      const reasonParts = [
        `${task.severity} severity`,
        `${task.dueInHours}h due window`,
        task.status === "blocked" ? "blocked dependency" : "ready for queue review"
      ];

      return {
        ...task,
        score,
        reason: reasonParts.join("; ")
      } satisfies ScoredTask;
    })
    .sort((left, right) => right.score - left.score || left.dueInHours - right.dueInHours);
}

export function recommendDeploymentAction(agent: AgentDeployment, runs: ProcessRun[]): DeploymentRecommendation {
  const scopedRuns = runs.filter((run) => run.agentId === agent.id);
  const blockedRuns = scopedRuns.filter((run) => run.status === "blocked");
  const attentionRuns = scopedRuns.filter((run) => run.status === "attention");
  const attentionRate = scopedRuns.length === 0 ? 0 : attentionRuns.length / scopedRuns.length;

  if (blockedRuns.length > 0) {
    return {
      agentId: agent.id,
      action: "Hold rollout",
      confidence: 0.86,
      rationale: `${blockedRuns.length} blocked run requires operator review before increasing coverage.`,
      nextControls: ["Inspect blocker evidence", "Keep human approval gates", "Refresh mocked integration data"]
    };
  }

  if (attentionRate > 0.34) {
    return {
      agentId: agent.id,
      action: "Keep rollout steady",
      confidence: 0.74,
      rationale: `${Math.round(attentionRate * 100)}% of recent runs need attention, so the safest next step is stabilization.`,
      nextControls: ["Review exception taxonomy", "Sample completed packets", "Confirm audit notes"]
    };
  }

  if (agent.mode === "observe") {
    return {
      agentId: agent.id,
      action: "Promote to assist pilot",
      confidence: 0.69,
      rationale: "Observe mode has no blocked runs in the review window, so a small assist-mode pilot is reasonable.",
      nextControls: ["Limit to draft-only actions", "Require owner acknowledgement", "Recheck after 10 runs"]
    };
  }

  if (agent.rolloutPercentage < 70) {
    return {
      agentId: agent.id,
      action: "Expand rollout by 10%",
      confidence: 0.78,
      rationale: "Current run health supports a measured expansion while preserving human review controls.",
      nextControls: ["Keep rollback switch visible", "Audit the next batch", "Compare time-saved estimate to actuals"]
    };
  }

  return {
    agentId: agent.id,
    action: "Run governance review",
    confidence: 0.72,
    rationale: "Coverage is high enough that the next useful action is a control review instead of more expansion.",
    nextControls: ["Review permissions", "Check drift metrics", "Reapprove workflow map"]
  };
}

export function validateSeedData(
  workflows: Workflow[],
  runs: ProcessRun[],
  agents: AgentDeployment[],
  tasks: OperationsTask[],
  integrations: MockIntegration[]
) {
  const failures: string[] = [];
  const workflowIds = new Set(workflows.map((workflow) => workflow.id));
  const agentIds = new Set(agents.map((agent) => agent.id));
  const stepIdsByWorkflow = new Map(workflows.map((workflow) => [workflow.id, new Set(workflow.steps.map((step) => step.id))]));

  for (const workflow of workflows) {
    if (workflow.steps.length < 3) {
      failures.push(`${workflow.name} must include at least three mapped steps.`);
    }
  }

  for (const agent of agents) {
    if (agent.workflowIds.some((workflowId) => !workflowIds.has(workflowId))) {
      failures.push(`${agent.name} references an unknown workflow.`);
    }
    if (agent.rolloutPercentage < 0 || agent.rolloutPercentage > 100) {
      failures.push(`${agent.name} rollout must be between 0 and 100.`);
    }
  }

  for (const run of runs) {
    if (!workflowIds.has(run.workflowId)) {
      failures.push(`${run.id} references an unknown workflow.`);
    }
    if (!agentIds.has(run.agentId)) {
      failures.push(`${run.id} references an unknown agent.`);
    }
    if (!stepIdsByWorkflow.get(run.workflowId)?.has(run.currentStepId)) {
      failures.push(`${run.id} references a step outside its workflow.`);
    }
  }

  for (const task of tasks) {
    if (!workflowIds.has(task.workflowId)) {
      failures.push(`${task.id} references an unknown workflow.`);
    }
  }

  for (const integration of integrations) {
    if (!integration.mocked) {
      failures.push(`${integration.name} must be mocked for this clean-room demo.`);
    }
  }

  return {
    valid: failures.length === 0,
    failures
  };
}
