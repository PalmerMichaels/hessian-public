import "./styles.css";
import {
  agentDeployments,
  auditEvents,
  mockedIntegrations,
  operationsTasks,
  processRuns,
  syntheticAssumptions,
  workflows
} from "./data/seed.js";
import {
  calculatePortfolioAnalytics,
  calculateWorkflowOpportunity,
  prioritizeTasks,
  recommendDeploymentAction
} from "./lib/operations.js";
import { cleanRoomDisclaimer, integrationDisclaimer, nonRegulatedDisclaimer } from "./content/disclaimers.js";
import type { AgentDeployment, Workflow } from "./types.js";

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("Missing #app root element.");
}

const root = app;

const dateFormatter = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit"
});

const currencyFormatter = new Intl.NumberFormat("en", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

let selectedWorkflowId = workflows[0]?.id ?? "";
let rolloutDrafts = Object.fromEntries(agentDeployments.map((agent) => [agent.id, agent.rolloutPercentage]));

function activeAgents(): AgentDeployment[] {
  return agentDeployments.map((agent) => ({
    ...agent,
    rolloutPercentage: rolloutDrafts[agent.id] ?? agent.rolloutPercentage
  }));
}

function formatDate(value: string) {
  return dateFormatter.format(new Date(value));
}

function statusLabel(status: string) {
  return status.replace("mock-", "").replace("-", " ");
}

function workflowById(workflowId: string) {
  const workflow = workflows.find((candidate) => candidate.id === workflowId);

  if (!workflow) {
    throw new Error(`Unknown workflow ${workflowId}`);
  }

  return workflow;
}

function renderWorkflowPicker() {
  return workflows
    .map(
      (workflow) => `
        <button class="workflow-tab ${workflow.id === selectedWorkflowId ? "active" : ""}" data-workflow-id="${workflow.id}">
          <span>${workflow.businessUnit}</span>
          ${workflow.name}
        </button>
      `
    )
    .join("");
}

function renderWorkflowMap(workflow: Workflow) {
  const opportunity = calculateWorkflowOpportunity(workflow);

  return `
    <section class="panel workflow-panel">
      <div class="section-heading">
        <p class="eyebrow">Workflow Mapping</p>
        <h2>${workflow.name}</h2>
        <p>${workflow.trigger}</p>
      </div>
      <div class="workflow-outcome">
        <strong>Target outcome</strong>
        <span>${workflow.outcome}</span>
      </div>
      <div class="step-rail">
        ${workflow.steps
          .map(
            (step, index) => `
              <article class="step-card risk-${step.risk}">
                <div class="step-index">${String(index + 1).padStart(2, "0")}</div>
                <div>
                  <h3>${step.label}</h3>
                  <p>${step.owner} in ${step.system}</p>
                </div>
                <dl>
                  <div><dt>Manual</dt><dd>${step.minutesManual}m</dd></div>
                  <div><dt>Fit</dt><dd>${Math.round(step.automationFit * 100)}%</dd></div>
                  <div><dt>Risk</dt><dd>${step.risk}</dd></div>
                </dl>
                <div class="chips">
                  ${step.controls.map((control) => `<span>${control}</span>`).join("")}
                </div>
              </article>
            `
          )
          .join("")}
      </div>
      <div class="recommendation-card">
        <span>Highest leverage step</span>
        <strong>${opportunity.highestLeverageStep.label}</strong>
        <p>${opportunity.highestLeverageStep.explanation}</p>
      </div>
    </section>
  `;
}

function renderRunTable(workflow: Workflow) {
  const rows = processRuns.filter((run) => run.workflowId === workflow.id);

  return `
    <section class="panel">
      <div class="section-heading compact">
        <p class="eyebrow">Process Runs</p>
        <h2>Active synthetic runs</h2>
      </div>
      <div class="run-list">
        ${rows
          .map(
            (run) => `
              <article class="run-row status-${run.status}">
                <div>
                  <strong>${run.id}</strong>
                  <span>${formatDate(run.startedAt)} at ${run.currentStepId}</span>
                </div>
                <span class="status-pill">${run.status}</span>
                <span>${run.manualMinutesAvoided}m avoided</span>
                <small>${run.exceptions.length === 0 ? "No exceptions" : run.exceptions.join("; ")}</small>
              </article>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderDeploymentControls() {
  return `
    <section class="panel control-panel">
      <div class="section-heading compact">
        <p class="eyebrow">Agent Deployment Controls</p>
        <h2>Guarded rollout simulator</h2>
        <p>Changing a slider only recalculates the local demo analytics.</p>
      </div>
      <div class="agent-grid">
        ${activeAgents()
          .map((agent) => {
            const recommendation = recommendDeploymentAction(agent, processRuns);

            return `
              <article class="agent-card">
                <div class="agent-topline">
                  <div>
                    <h3>${agent.name}</h3>
                    <span>${agent.mode.replace("-", " ")} mode</span>
                  </div>
                  <strong>${agent.rolloutPercentage}%</strong>
                </div>
                <p>${agent.mission}</p>
                <label>
                  Rollout coverage
                  <input type="range" min="0" max="100" value="${agent.rolloutPercentage}" data-agent-rollout="${agent.id}" />
                </label>
                <div class="recommendation-inline">
                  <span>${recommendation.action}</span>
                  <p>${recommendation.rationale}</p>
                </div>
                <div class="chips">
                  ${agent.guardrails.map((guardrail) => `<span>${guardrail}</span>`).join("")}
                </div>
              </article>
            `;
          })
          .join("")}
      </div>
    </section>
  `;
}

function renderTaskQueue() {
  return `
    <section class="panel">
      <div class="section-heading compact">
        <p class="eyebrow">Task Queue</p>
        <h2>Explainable priority stack</h2>
      </div>
      <div class="task-stack">
        ${prioritizeTasks(operationsTasks)
          .map(
            (task) => `
              <article class="task-card severity-${task.severity}">
                <div>
                  <strong>${task.title}</strong>
                  <span>${workflowById(task.workflowId).businessUnit} | ${task.assignedTo}</span>
                </div>
                <div class="score-badge">${task.score}</div>
                <p>${task.reason}</p>
                <small>${task.blockers.length === 0 ? "No blockers" : task.blockers.join("; ")}</small>
              </article>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderAuditAndIntegrations() {
  return `
    <section class="panel audit-panel">
      <div class="section-heading compact">
        <p class="eyebrow">Audit Trail</p>
        <h2>Recent synthetic decisions</h2>
      </div>
      <div class="audit-list">
        ${auditEvents
          .map(
            (event) => `
              <article>
                <time>${formatDate(event.timestamp)}</time>
                <strong>${event.actor}: ${event.action}</strong>
                <p>${event.rationale}</p>
              </article>
            `
          )
          .join("")}
      </div>
    </section>
    <section class="panel integration-panel">
      <div class="section-heading compact">
        <p class="eyebrow">Mocked Enterprise Systems</p>
        <h2>Read-only demo boundaries</h2>
      </div>
      <div class="integration-list">
        ${mockedIntegrations
          .map(
            (integration) => `
              <article class="integration-card ${integration.status}">
                <div>
                  <strong>${integration.name}</strong>
                  <span>${integration.kind.toUpperCase()} | ${statusLabel(integration.status)}</span>
                </div>
                <small>${integration.latencyMs}ms latency | last sync ${formatDate(integration.lastSync)}</small>
                <p>${integration.dataBoundary}</p>
              </article>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function render() {
  const selectedWorkflow = workflowById(selectedWorkflowId);
  const analytics = calculatePortfolioAnalytics(
    workflows,
    processRuns,
    activeAgents(),
    mockedIntegrations,
    syntheticAssumptions
  );

  root.innerHTML = `
    <main>
      <section class="hero">
        <div>
          <p class="eyebrow">Hessian public-copy assignment | clean-room TypeScript demo</p>
          <h1>Operations Agent Workspace</h1>
          <p class="hero-copy">
            A synthetic workspace for mapping business workflows, supervising operations-agent runs,
            prioritizing exception work, and estimating time saved from guarded automation.
          </p>
        </div>
        <aside class="disclaimer-card">
          <strong>Demo boundaries</strong>
          <p>${cleanRoomDisclaimer}</p>
          <p>${nonRegulatedDisclaimer}</p>
          <p>${integrationDisclaimer}</p>
        </aside>
      </section>

      <section class="metric-grid" aria-label="Portfolio analytics">
        <article><span>Projected weekly hours saved</span><strong>${analytics.projectedWeeklyHoursSaved}</strong></article>
        <article><span>Verified run hours saved</span><strong>${analytics.currentWeekVerifiedHoursSaved}</strong></article>
        <article><span>Annualized synthetic value</span><strong>${currencyFormatter.format(analytics.annualizedProjectedValueUsd)}</strong></article>
        <article><span>Automation coverage</span><strong>${analytics.opportunityCoveragePercent}%</strong></article>
      </section>

      <nav class="workflow-tabs" aria-label="Workflow selector">
        ${renderWorkflowPicker()}
      </nav>

      <div class="workspace-grid">
        <div class="primary-column">
          ${renderWorkflowMap(selectedWorkflow)}
          ${renderRunTable(selectedWorkflow)}
          ${renderDeploymentControls()}
        </div>
        <aside class="secondary-column">
          ${renderTaskQueue()}
          ${renderAuditAndIntegrations()}
        </aside>
      </div>
    </main>
  `;

  document.querySelectorAll<HTMLButtonElement>("[data-workflow-id]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedWorkflowId = button.dataset.workflowId ?? selectedWorkflowId;
      render();
    });
  });

  document.querySelectorAll<HTMLInputElement>("[data-agent-rollout]").forEach((input) => {
    input.addEventListener("input", () => {
      const agentId = input.dataset.agentRollout;

      if (agentId) {
        rolloutDrafts = { ...rolloutDrafts, [agentId]: Number(input.value) };
        render();
      }
    });
  });
}

render();
