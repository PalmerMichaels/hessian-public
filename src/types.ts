export type RiskLevel = "low" | "medium" | "high";
export type RunStatus = "healthy" | "attention" | "blocked";
export type AgentMode = "observe" | "assist" | "supervise" | "autonomous-draft";
export type TaskSeverity = "low" | "medium" | "high";
export type TaskStatus = "open" | "waiting" | "blocked";
export type IntegrationStatus = "mock-live" | "mock-lagging" | "mock-paused";

export interface WorkflowStep {
  id: string;
  label: string;
  owner: string;
  system: string;
  minutesManual: number;
  automationFit: number;
  risk: RiskLevel;
  dependencies: string[];
  controls: string[];
}

export interface Workflow {
  id: string;
  name: string;
  businessUnit: string;
  trigger: string;
  outcome: string;
  volumePerWeek: number;
  steps: WorkflowStep[];
}

export interface ProcessRun {
  id: string;
  workflowId: string;
  agentId: string;
  startedAt: string;
  status: RunStatus;
  currentStepId: string;
  completedSteps: string[];
  exceptions: string[];
  manualMinutesAvoided: number;
}

export interface AgentDeployment {
  id: string;
  name: string;
  mission: string;
  mode: AgentMode;
  rolloutPercentage: number;
  workflowIds: string[];
  guardrails: string[];
  lastReview: string;
}

export interface OperationsTask {
  id: string;
  workflowId: string;
  title: string;
  severity: TaskSeverity;
  estimateMinutes: number;
  dueInHours: number;
  source: string;
  status: TaskStatus;
  assignedTo: string;
  blockers: string[];
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  rationale: string;
  integrationId?: string;
}

export interface MockIntegration {
  id: string;
  name: string;
  kind: "crm" | "erp" | "ticketing" | "hris" | "messaging";
  status: IntegrationStatus;
  latencyMs: number;
  lastSync: string;
  mocked: true;
  dataBoundary: string;
}

export interface SyntheticAssumptions {
  hourlyOpsCostUsd: number;
  weeksPerYear: number;
  reviewWindowDays: number;
}
