export type ProductLifecycle = "discovery" | "active" | "maintenance" | "retired";
export type ConnectionStatus =
  | "not_configured"
  | "testing"
  | "active"
  | "degraded"
  | "disabled";
export type DataStatus = "unknown" | "fresh" | "stale" | "partial" | "invalid";

export type MetricState =
  | "available"
  | "not_supported"
  | "not_connected"
  | "no_data"
  | "stale"
  | "partial"
  | "invalid"
  | "unauthorized";

export type MetricCategory =
  | "size"
  | "money"
  | "funnel"
  | "cost"
  | "quality"
  | "version";

export type ProductRecord = {
  product_id: string;
  display_name: string;
  repo: string;
  lifecycle: ProductLifecycle;
  connection: ConnectionStatus;
  data_status: DataStatus;
  owner: string | null;
  dashboard_focus: string;
  notes: string;
  candidate: boolean;
};

export type ProductRegistry = {
  updated_at: string;
  registry_version: number;
  scope_note?: string;
  products: ProductRecord[];
  candidates: ProductRecord[];
};

export type MetricSlot = {
  metric_id: string;
  category: MetricCategory;
  display_name: string;
  decision_question: string;
  formula: string | null;
  numerator: string | null;
  denominator: string | null;
  unit: string;
  grain: string;
  time_window: string | null;
  timezone: string;
  source: string;
  state: MetricState;
  value: number | string | null;
  last_data_at: string | null;
};

export type SessionUser = {
  id: string;
  display_name: string;
  roles: string[];
  scopes: string[];
};

export type TodayAlert = {
  id: string;
  severity: "info" | "warn" | "critical";
  product_id: string | null;
  title: string;
  detail: string;
  source: string;
  observed_at: string;
  actionable: boolean;
};

export type ProductPlanItem = {
  id: string;
  title: string;
  detail: string;
};

export type ProductPlanWorkItem = ProductPlanItem & {
  status: "planned" | "in_progress" | "blocked" | "done";
  owner: string;
  blocks_panel?: boolean;
};

export type ProductPlan = {
  product_id: string;
  updated_at: string;
  north_star: string;
  audience: string;
  current_focus: string;
  direction: ProductPlanItem[];
  in_progress: ProductPlanWorkItem[];
  upcoming: ProductPlanItem[];
  open_questions: string[];
};
