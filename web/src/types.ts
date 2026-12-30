export interface GateRule {
  gate_id: string;
  severity: "BLOCK" | "WARN";
  pattern: string;
  reason: string;
}

export interface RubricCriterion {
  id: string;
  name: string;
  max_score: number;
  fail_closed: boolean;
  description: string;
}

export interface TierSummary {
  tier: string;
  name: string;
  cost: string;
  purpose: string;
}

export interface LiveImageAudit {
  available: boolean;
  width?: number;
  height?: number;
  aspect_ratio?: number;
  is_9x16?: boolean;
  file_size_kb?: number;
  measured_avg_hex?: string;
  reference_hex?: string;
  delta_e00_center?: number;
  bottom_26pct_luma_std?: number;
  verdict: string;
}

export interface LiveAudioAudit {
  available: boolean;
  size_bytes?: number;
  file_size_kb?: number;
  has_id3_header?: boolean;
  valid_mp3_container?: boolean;
  verdict: string;
}

export interface EvalReport {
  schema: string;
  day: number;
  ui_style_code: string;
  title: string;
  upstream: {
    source_mode: string;
    day1: {
      brand_name: string;
      line_name: string;
      sku_codes: string[];
      compliance_rule_count: number;
      live_run_date: string;
      net_credit_spent: number;
      live_image_delta_e00: number;
      live_image_dimensions: string;
      live_audio_duration_sec: number;
    };
    day2: {
      confirmed_count: number;
      total_hypotheses: number;
      probes_executed: number;
      probe_credits_spent: number;
      probe_03_cot_leak: string;
      probe_04_tool_trace: string;
      agent_vs_text_cost_ratio: number;
      agent_vs_text_latency_ratio: number;
      text_credits: number;
      agent_credits: number;
    };
    live_media: {
      image: { relative_path: string; available: boolean };
      audio: { relative_path: string; available: boolean };
    };
  };
  live_media_audit: {
    image: LiveImageAudit;
    audio: LiveAudioAudit;
  };
  summary_metrics: {
    cases_total: number;
    cases_pass: number;
    cases_gray_zone: number;
    cases_block: number;
    tier0_gate_rules: number;
    rubric_criteria_count: number;
    judge_v1_kappa: number;
    judge_v2_kappa: number;
    bootstrap_p_value: number;
    credit_saving_pct: number;
  };
  tiers: TierSummary[];
  gate_rules: GateRule[];
  rubric_criteria: RubricCriterion[];
  workflow_meta: {
    filename: string;
    relative_path: string;
    node_count: number;
    edge_count: number;
    validation_errors: string[];
    estimated_live_credits: string;
  };
}

export interface ViolationItem {
  gate_id: string;
  severity: "BLOCK" | "WARN";
  matched: string;
  reason: string;
}

export interface BenchmarkCase {
  case_id: string;
  origin: string;
  sku_id: string;
  channel: string;
  title: string;
  duration_sec: number;
  script: string;
  visual_spec: {
    packaging_match: boolean;
    packaging_note: string;
    safe_zone_clear: boolean;
    safe_zone_note: string;
    delta_e00: number;
    hook_clarity_score: number;
  };
  tier0_gate: {
    passed: boolean;
    verdict: string;
    word_count: number;
    words_per_sec: number;
    violations: ViolationItem[];
  };
  criterion_scores: Record<string, number>;
  total_score: number;
  verdict: "PASS" | "GRAY_ZONE_AGENT_REVIEW" | "BLOCK";
  routing_action: string;
  binary_prediction: "PASS" | "FAIL";
  human_gold_label: "PASS" | "FAIL";
  human_rationale: string;
  agreement_with_gold: boolean;
  hard_fail_reasons: string[];
}

export interface JudgeMetrics {
  judge_name: string;
  confusion_matrix: { tp: number; fp: number; fn: number; tn: number };
  cohen_kappa: number;
  accuracy: number;
  precision: number;
  recall: number;
  specificity: number;
  f1: number;
  accuracy_wilson_95ci: [number, number];
  observed_pass_rate: number;
  rogan_gladen_true_pass_rate: number;
  deployable_gate_passed: boolean;
}

export interface CalibrationAudit {
  schema: string;
  dataset_origin: string;
  thresholds: { min_kappa: number; min_precision: number; min_recall: number };
  judge_v1: JudgeMetrics;
  judge_v2: JudgeMetrics;
  paired_bootstrap_pipeline_lift: {
    n_pairs: number;
    iterations: number;
    seed: number;
    baseline_rate: number;
    candidate_rate: number;
    delta: number;
    ci95_low: number;
    ci95_high: number;
    p_value: number;
    statistically_significant: boolean;
  };
  cost_economics_from_day2: {
    text_judge_credits: number;
    agent_judge_credits: number;
    tier0_gate_credits: number;
    all_agent_12_cases_credits: number;
    tiered_routing_12_cases_credits: number;
    credit_saving_pct: number;
    explanation: string;
  };
}

export interface Day3Contract {
  schema: string;
  day: number;
  ui_style_code: string;
  upstream_source_mode: string;
  tier0_gate_ids: string[];
  rubric_criteria_ids: string[];
  calibration_gate: {
    judge_v1_kappa: number;
    judge_v1_deployable: boolean;
    judge_v2_kappa: number;
    judge_v2_deployable: boolean;
    paired_bootstrap_p_value: number;
  };
  failure_backlog_for_day4: Array<{
    case_id: string;
    origin: string;
    sku_id: string;
    verdict: string;
    total_score: number;
    hard_fail_reasons: string[];
  }>;
  downstream_handoff_day4: string;
}

export interface WorkflowNode {
  id: string;
  type: string;
  label: string;
  config: Record<string, unknown>;
  position: { x: number; y: number };
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  port?: "then" | "else";
}

export interface WorkflowDoc {
  kind: string;
  version: number;
  exportedAt: string;
  workflow: {
    name: string;
    description: string;
    graph: { nodes: WorkflowNode[]; edges: WorkflowEdge[] };
  };
}
