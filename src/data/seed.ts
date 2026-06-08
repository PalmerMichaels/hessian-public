import type {
  AgentDeployment,
  AuditEvent,
  MockIntegration,
  OperationsTask,
  ProcessRun,
  SyntheticAssumptions,
  Workflow
} from "../types.js";

export const syntheticAssumptions: SyntheticAssumptions = {
  hourlyOpsCostUsd: 72,
  weeksPerYear: 52,
  reviewWindowDays: 14
};

export const workflows: Workflow[] = [
  {
    id: "wf-onboarding",
    name: "Customer Onboarding Escalation",
    businessUnit: "Revenue Operations",
    trigger: "New customer record arrives with missing implementation details",
    outcome: "Escalation packet is routed with evidence, owner, and customer-safe update",
    volumePerWeek: 86,
    steps: [
      {
        id: "onb-intake",
        label: "Capture intake packet",
        owner: "Implementation Coordinator",
        system: "Mock CRM",
        minutesManual: 8,
        automationFit: 0.72,
        risk: "low",
        dependencies: ["Customer ID", "signed order form"],
        controls: ["PII redaction check", "duplicate account check"]
      },
      {
        id: "onb-entity-check",
        label: "Resolve entity mismatch",
        owner: "RevOps Analyst",
        system: "Mock ERP",
        minutesManual: 15,
        automationFit: 0.58,
        risk: "high",
        dependencies: ["billing entity", "tax region"],
        controls: ["human approval required", "audit note required"]
      },
      {
        id: "onb-brief",
        label: "Draft fulfillment brief",
        owner: "Operations Agent",
        system: "Mock Ticketing",
        minutesManual: 12,
        automationFit: 0.82,
        risk: "medium",
        dependencies: ["implementation tier", "launch date"],
        controls: ["source citation", "SLA timer"]
      },
      {
        id: "onb-notice",
        label: "Prepare customer update",
        owner: "Customer Success",
        system: "Mock Messaging",
        minutesManual: 7,
        automationFit: 0.9,
        risk: "medium",
        dependencies: ["approved brief"],
        controls: ["tone checklist", "send approval"]
      }
    ]
  },
  {
    id: "wf-procurement",
    name: "Procurement Exception Loop",
    businessUnit: "Supply Operations",
    trigger: "Purchase request exceeds preferred-vendor or budget threshold",
    outcome: "Exception is classified, routed, and prepared for approval without auto-purchase",
    volumePerWeek: 64,
    steps: [
      {
        id: "proc-intake",
        label: "Normalize request details",
        owner: "Procurement Coordinator",
        system: "Mock Ticketing",
        minutesManual: 6,
        automationFit: 0.78,
        risk: "low",
        dependencies: ["requester", "cost center", "item category"],
        controls: ["schema validation", "duplicate request check"]
      },
      {
        id: "proc-policy",
        label: "Compare policy exceptions",
        owner: "Procurement Analyst",
        system: "Mock ERP",
        minutesManual: 18,
        automationFit: 0.65,
        risk: "high",
        dependencies: ["vendor class", "budget owner", "threshold table"],
        controls: ["policy citation", "approval gate"]
      },
      {
        id: "proc-supplier",
        label: "Collect supplier context",
        owner: "Operations Agent",
        system: "Mock Vendor Portal",
        minutesManual: 10,
        automationFit: 0.77,
        risk: "medium",
        dependencies: ["supplier ID", "past lead time"],
        controls: ["read-only connector", "freshness warning"]
      },
      {
        id: "proc-brief",
        label: "Assemble approval brief",
        owner: "Finance Business Partner",
        system: "Mock Messaging",
        minutesManual: 9,
        automationFit: 0.77,
        risk: "medium",
        dependencies: ["exception reason", "supplier context"],
        controls: ["human send", "budget owner acknowledgement"]
      }
    ]
  },
  {
    id: "wf-invoice",
    name: "Invoice Reconciliation Backlog",
    businessUnit: "Finance Operations",
    trigger: "Invoice line does not match purchase order or receiving record",
    outcome: "Variance packet is classified with suggested next step and evidence links",
    volumePerWeek: 120,
    steps: [
      {
        id: "inv-ingest",
        label: "Ingest invoice variance",
        owner: "AP Specialist",
        system: "Mock ERP",
        minutesManual: 5,
        automationFit: 0.88,
        risk: "low",
        dependencies: ["invoice ID", "purchase order ID"],
        controls: ["read-only extract", "amount sanity check"]
      },
      {
        id: "inv-match",
        label: "Match receiving evidence",
        owner: "AP Analyst",
        system: "Mock ERP",
        minutesManual: 14,
        automationFit: 0.6,
        risk: "high",
        dependencies: ["receipt", "quantity", "price tolerance"],
        controls: ["three-way match evidence", "no payment release"]
      },
      {
        id: "inv-vendor",
        label: "Draft vendor question",
        owner: "Operations Agent",
        system: "Mock Messaging",
        minutesManual: 8,
        automationFit: 0.85,
        risk: "medium",
        dependencies: ["variance reason", "vendor contact"],
        controls: ["human send", "approved template"]
      },
      {
        id: "inv-ticket",
        label: "Update resolution ticket",
        owner: "AP Specialist",
        system: "Mock Ticketing",
        minutesManual: 6,
        automationFit: 0.92,
        risk: "low",
        dependencies: ["next step", "owner"],
        controls: ["status taxonomy", "audit link"]
      }
    ]
  }
];

export const agentDeployments: AgentDeployment[] = [
  {
    id: "agent-atlas",
    name: "Atlas Intake Agent",
    mission: "Prepare customer onboarding escalation packets with cited evidence and routing notes.",
    mode: "supervise",
    rolloutPercentage: 45,
    workflowIds: ["wf-onboarding"],
    guardrails: ["human approval before customer message", "entity mismatch cannot be auto-resolved", "citation required for each recommendation"],
    lastReview: "2026-06-05T17:20:00Z"
  },
  {
    id: "agent-scout",
    name: "Procurement Scout Agent",
    mission: "Classify procurement exceptions and assemble approval-ready briefs without placing orders.",
    mode: "observe",
    rolloutPercentage: 25,
    workflowIds: ["wf-procurement"],
    guardrails: ["read-only supplier context", "no purchase order creation", "budget owner approval required"],
    lastReview: "2026-06-04T14:10:00Z"
  },
  {
    id: "agent-ledger",
    name: "Ledger Relay Agent",
    mission: "Classify invoice variances and draft follow-up packets while blocking payment release actions.",
    mode: "assist",
    rolloutPercentage: 60,
    workflowIds: ["wf-invoice"],
    guardrails: ["no payment release", "three-way match evidence required", "vendor messages require human send"],
    lastReview: "2026-06-06T09:35:00Z"
  }
];

export const processRuns: ProcessRun[] = [
  {
    id: "run-onb-1048",
    workflowId: "wf-onboarding",
    agentId: "agent-atlas",
    startedAt: "2026-06-08T08:12:00Z",
    status: "healthy",
    currentStepId: "onb-notice",
    completedSteps: ["onb-intake", "onb-entity-check", "onb-brief"],
    exceptions: [],
    manualMinutesAvoided: 42
  },
  {
    id: "run-onb-1049",
    workflowId: "wf-onboarding",
    agentId: "agent-atlas",
    startedAt: "2026-06-08T09:30:00Z",
    status: "attention",
    currentStepId: "onb-entity-check",
    completedSteps: ["onb-intake"],
    exceptions: ["billing entity differs from signed order form"],
    manualMinutesAvoided: 31
  },
  {
    id: "run-proc-778",
    workflowId: "wf-procurement",
    agentId: "agent-scout",
    startedAt: "2026-06-08T07:46:00Z",
    status: "blocked",
    currentStepId: "proc-supplier",
    completedSteps: ["proc-intake", "proc-policy"],
    exceptions: ["supplier freshness window expired", "budget owner missing"],
    manualMinutesAvoided: 0
  },
  {
    id: "run-proc-779",
    workflowId: "wf-procurement",
    agentId: "agent-scout",
    startedAt: "2026-06-08T10:08:00Z",
    status: "attention",
    currentStepId: "proc-brief",
    completedSteps: ["proc-intake", "proc-policy", "proc-supplier"],
    exceptions: ["vendor lead time is older than review window"],
    manualMinutesAvoided: 17
  },
  {
    id: "run-inv-3320",
    workflowId: "wf-invoice",
    agentId: "agent-ledger",
    startedAt: "2026-06-08T06:55:00Z",
    status: "healthy",
    currentStepId: "inv-ticket",
    completedSteps: ["inv-ingest", "inv-match", "inv-vendor"],
    exceptions: [],
    manualMinutesAvoided: 55
  },
  {
    id: "run-inv-3321",
    workflowId: "wf-invoice",
    agentId: "agent-ledger",
    startedAt: "2026-06-08T11:18:00Z",
    status: "attention",
    currentStepId: "inv-match",
    completedSteps: ["inv-ingest"],
    exceptions: ["receipt quantity is outside tolerance"],
    manualMinutesAvoided: 48
  }
];

export const operationsTasks: OperationsTask[] = [
  {
    id: "task-procurement-supplier",
    workflowId: "wf-procurement",
    title: "Refresh supplier master data for exception PR-778",
    severity: "high",
    estimateMinutes: 25,
    dueInHours: 2,
    source: "Mock ERP freshness monitor",
    status: "blocked",
    assignedTo: "Procurement Analyst",
    blockers: ["supplier record older than 14 days", "budget owner lookup missing"]
  },
  {
    id: "task-invoice-tolerance",
    workflowId: "wf-invoice",
    title: "Review receipt quantity tolerance for invoice INV-3321",
    severity: "high",
    estimateMinutes: 18,
    dueInHours: 6,
    source: "Mock three-way match",
    status: "open",
    assignedTo: "AP Analyst",
    blockers: ["requires receiving evidence"]
  },
  {
    id: "task-customer-notice",
    workflowId: "wf-onboarding",
    title: "Approve customer-safe update for onboarding account ACME-SYN-42",
    severity: "medium",
    estimateMinutes: 10,
    dueInHours: 12,
    source: "Mock customer messaging queue",
    status: "waiting",
    assignedTo: "Customer Success Manager",
    blockers: ["waiting for entity mismatch approval"]
  },
  {
    id: "task-audit-evidence",
    workflowId: "wf-onboarding",
    title: "Attach SOP evidence to escalation run ONB-1049",
    severity: "low",
    estimateMinutes: 15,
    dueInHours: 24,
    source: "Mock audit trail",
    status: "open",
    assignedTo: "Implementation Coordinator",
    blockers: []
  }
];

export const auditEvents: AuditEvent[] = [
  {
    id: "audit-901",
    timestamp: "2026-06-08T11:24:00Z",
    actor: "Ledger Relay Agent",
    action: "Drafted variance packet",
    target: "run-inv-3321",
    rationale: "Receipt quantity was outside tolerance, so the agent assembled evidence and requested AP analyst review.",
    integrationId: "int-erp"
  },
  {
    id: "audit-902",
    timestamp: "2026-06-08T11:02:00Z",
    actor: "Procurement Scout Agent",
    action: "Paused supplier recommendation",
    target: "run-proc-778",
    rationale: "Supplier data freshness exceeded the configured review window and purchase execution is outside scope.",
    integrationId: "int-erp"
  },
  {
    id: "audit-903",
    timestamp: "2026-06-08T10:42:00Z",
    actor: "Atlas Intake Agent",
    action: "Requested human approval",
    target: "run-onb-1049",
    rationale: "Billing entity mismatch is marked high risk and requires human approval before customer communication.",
    integrationId: "int-crm"
  },
  {
    id: "audit-904",
    timestamp: "2026-06-08T09:50:00Z",
    actor: "Ops Lead",
    action: "Updated rollout control",
    target: "agent-ledger",
    rationale: "Ledger Relay Agent remained in assist mode with no payment-release permissions.",
    integrationId: "int-ticketing"
  }
];

export const mockedIntegrations: MockIntegration[] = [
  {
    id: "int-crm",
    name: "Mock CRM",
    kind: "crm",
    status: "mock-live",
    latencyMs: 142,
    lastSync: "2026-06-08T11:21:00Z",
    mocked: true,
    dataBoundary: "Synthetic customer records only; no account writes."
  },
  {
    id: "int-erp",
    name: "Mock ERP",
    kind: "erp",
    status: "mock-lagging",
    latencyMs: 418,
    lastSync: "2026-06-08T10:58:00Z",
    mocked: true,
    dataBoundary: "Read-only synthetic purchase, invoice, and supplier records."
  },
  {
    id: "int-ticketing",
    name: "Mock Ticketing",
    kind: "ticketing",
    status: "mock-live",
    latencyMs: 96,
    lastSync: "2026-06-08T11:25:00Z",
    mocked: true,
    dataBoundary: "Synthetic tickets can be drafted locally but are never sent to a live system."
  },
  {
    id: "int-hris",
    name: "Mock HRIS",
    kind: "hris",
    status: "mock-paused",
    latencyMs: 0,
    lastSync: "2026-06-07T16:00:00Z",
    mocked: true,
    dataBoundary: "Synthetic roster fields only; no employee data or permission changes."
  },
  {
    id: "int-messaging",
    name: "Mock Messaging",
    kind: "messaging",
    status: "mock-live",
    latencyMs: 121,
    lastSync: "2026-06-08T11:22:00Z",
    mocked: true,
    dataBoundary: "Draft-only messages with human-send gates."
  }
];
