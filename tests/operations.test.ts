import assert from "node:assert/strict";
import test from "node:test";
import {
  agentDeployments,
  mockedIntegrations,
  operationsTasks,
  processRuns,
  syntheticAssumptions,
  workflows
} from "../src/data/seed.js";
import {
  calculatePortfolioAnalytics,
  calculateWorkflowOpportunity,
  prioritizeTasks,
  recommendDeploymentAction,
  validateSeedData
} from "../src/lib/operations.js";

test("seed data is internally consistent and mocked", () => {
  const result = validateSeedData(workflows, processRuns, agentDeployments, operationsTasks, mockedIntegrations);

  assert.equal(result.valid, true, result.failures.join("\n"));
  assert.equal(mockedIntegrations.every((integration) => integration.mocked), true);
});

test("portfolio analytics calculate deterministic time-saved estimates", () => {
  const analytics = calculatePortfolioAnalytics(
    workflows,
    processRuns,
    agentDeployments,
    mockedIntegrations,
    syntheticAssumptions
  );

  assert.equal(analytics.manualHoursPerWeek, 172.1);
  assert.equal(analytics.projectedWeeklyHoursSaved, 58.2);
  assert.equal(analytics.currentWeekVerifiedHoursSaved, 3.2);
  assert.equal(analytics.opportunityCoveragePercent, 45.7);
  assert.equal(analytics.mockedIntegrationCount, 5);
  assert.deepEqual(analytics.runStatusCounts, { healthy: 2, attention: 3, blocked: 1 });
});

test("workflow opportunity exposes explainable highest leverage step", () => {
  const invoice = workflows.find((workflow) => workflow.id === "wf-invoice");

  assert.ok(invoice);

  const opportunity = calculateWorkflowOpportunity(invoice);

  assert.equal(opportunity.highestLeverageStep.stepId, "inv-match");
  assert.match(opportunity.highestLeverageStep.explanation, /repeatable inputs/);
});

test("task priority favors urgent blocked work", () => {
  const prioritized = prioritizeTasks(operationsTasks);

  assert.equal(prioritized[0]?.id, "task-procurement-supplier");
  assert.match(prioritized[0]?.reason ?? "", /blocked dependency/);
});

test("deployment recommendation holds rollout when a run is blocked", () => {
  const scout = agentDeployments.find((agent) => agent.id === "agent-scout");

  assert.ok(scout);

  const recommendation = recommendDeploymentAction(scout, processRuns);

  assert.equal(recommendation.action, "Hold rollout");
  assert.match(recommendation.rationale, /blocked run/);
});
