import { createAgentRun, type AgentRun } from "@/lib/knowns/run";
import type { AgentEvent } from "@/lib/knowns/types";
import type { EvalScenario, Lang } from "@/data/evalContent";

export interface ScenarioReplayStep {
  delayMs: number;
  events: AgentEvent[];
}

function baseActors(): AgentEvent[] {
  return [
    {
      type: "actor",
      actor: {
        id: "cd",
        type: "human",
        label: "Creative Director",
        short: "CD",
        description: "Final blind publish sign-off for Tier 3 calibration.",
      },
    },
    {
      type: "actor",
      actor: {
        id: "orch",
        type: "agent",
        label: "Eval Orchestrator",
        short: "Orch",
        model: "Sonnet 4.5",
        root: true,
        subtitle: "Fail-fast DAG router",
        description: "Routes branded video candidates through Tiers 0 to 3 and stops on hard blockers.",
        state: "busy",
      },
    },
    {
      type: "actor",
      actor: {
        id: "tier0",
        type: "tool",
        label: "Tier 0 Contract Gate",
        short: "Tier 0",
        subtitle: "0 cr deterministic",
        description: "Checks aspect ratio, brand-kit logo contrast, legal claims, and LUFS safe zones.",
        state: "idle",
      },
    },
    {
      type: "actor",
      actor: {
        id: "tier1",
        type: "tool",
        label: "Tier 1 Multimodal Probes",
        short: "Tier 1",
        subtitle: "~10 cr STT + SigLIP",
        description: "Runs Scribe v2 back-transcription WER, retry cap, and packaging SigLIP similarity.",
        state: "idle",
      },
    },
    {
      type: "actor",
      actor: {
        id: "tier2",
        type: "agent",
        label: "Tier 2 VLM Judge",
        short: "VLM Judge",
        model: "Gemini 2.5 Pro",
        subtitle: "Calibrated k=0.87",
        description: "Executes 15 atomic PASS/FAIL checks with timestamp citations and position-swap mode.",
        state: "idle",
      },
    },
    {
      type: "actor",
      actor: {
        id: "router",
        type: "tool",
        label: "Attribution Router",
        short: "Attribution",
        subtitle: "Maps code to layer",
        description: "Assigns typed failure codes to the responsible Agent Harness layer for concrete fixes.",
        state: "idle",
      },
    },
    { type: "link", from: "cd", to: "orch" },
    { type: "link", from: "orch", to: "tier0" },
    { type: "link", from: "orch", to: "tier1" },
    { type: "link", from: "orch", to: "tier2" },
    { type: "link", from: "orch", to: "router" },
  ];
}

export function buildScenarioSteps(scenario: EvalScenario, lang: Lang): ScenarioReplayStep[] {
  const t0 = Date.now();
  const base = baseActors();

  if (scenario.id === "scenario-aspect" || scenario.id === "scenario-logo") {
    const isAspect = scenario.id === "scenario-aspect";
    const summary = isAspect
      ? lang === "vi"
        ? "Chặn lệch tỉ lệ 9:16 vs 1:1 trước khi gọi Veo"
        : "Blocked 9:16 vs 1:1 mismatch before Veo dispatch"
      : lang === "vi"
        ? "Từ chối logo UUID độ tương phản 2.1:1 trên nền tối"
        : "Rejected untagged UUID logo (2.1:1 contrast)";
    return [
      { delayMs: 0, events: base },
      {
        delayMs: 220,
        events: [
          { type: "actor", actor: { id: "tier0", type: "tool", label: "Tier 0 Contract Gate", state: "busy" } },
          {
            type: "span.start",
            id: "sp-t0",
            from: "orch",
            to: "tier0",
            summary: isAspect ? "Validate VideoNode vs FirstFrameNode aspect" : "Validate logo variant metadata & contrast",
            input: isAspect
              ? { video_node_aspect: "9:16", first_frame_aspect: "1:1", planned_model: "Veo 3.1 Lite" }
              : { asset_id: "uuid-9f31-untagged", backdrop: "dark", min_contrast: 4.5 },
            at: t0,
          },
        ],
      },
      {
        delayMs: 850,
        events: [
          {
            type: "span.end",
            id: "sp-t0",
            outcome: "failure",
            summary,
            output: scenario.toolOutput,
            error: `${scenario.failureCode}: Pre-render hard blocker triggered (0 cr spent, ${scenario.savedCredits} cr saved).`,
            at: t0 + scenario.latencyMs,
          },
          { type: "actor", actor: { id: "tier0", type: "tool", label: "Tier 0 Contract Gate", state: "failed" } },
          { type: "actor", actor: { id: "router", type: "tool", label: "Attribution Router", state: "busy" } },
          {
            type: "span.start",
            id: "sp-attr",
            from: "orch",
            to: "router",
            summary: `Route ${scenario.failureCode} to ${scenario.ownerLayer}`,
            input: { failure_code: scenario.failureCode },
            at: t0 + scenario.latencyMs + 15,
          },
        ],
      },
      {
        delayMs: 1450,
        events: [
          {
            type: "span.end",
            id: "sp-attr",
            outcome: "success",
            summary: `Assigned to ${scenario.ownerLayer}`,
            output: { owner_layer: scenario.ownerLayer, blocked_before_render: true, saved_credits: scenario.savedCredits },
            at: t0 + scenario.latencyMs + 55,
          },
          { type: "actor", actor: { id: "router", type: "tool", label: "Attribution Router", state: "finished" } },
          { type: "actor", actor: { id: "orch", type: "agent", label: "Eval Orchestrator", state: "finished", spend: 0 } },
        ],
      },
    ];
  }

  if (scenario.id === "scenario-tts") {
    return [
      { delayMs: 0, events: base },
      {
        delayMs: 200,
        events: [
          { type: "actor", actor: { id: "tier0", type: "tool", label: "Tier 0 Contract Gate", state: "busy" } },
          {
            type: "span.start",
            id: "sp-t0",
            from: "orch",
            to: "tier0",
            summary: "Pre-render schema, logo, and compliance checks",
            input: { target_aspect: "9:16", logo_tagged: true, lufs: -14.1 },
            at: t0,
          },
        ],
      },
      {
        delayMs: 650,
        events: [
          {
            type: "span.end",
            id: "sp-t0",
            outcome: "success",
            summary: "All Tier 0 deterministic gates passed (0 cr)",
            output: { passed: true, checks: 5 },
            at: t0 + 36,
          },
          { type: "actor", actor: { id: "tier0", type: "tool", label: "Tier 0 Contract Gate", state: "finished" } },
          { type: "actor", actor: { id: "tier1", type: "tool", label: "Tier 1 Multimodal Probes", state: "busy" } },
          {
            type: "span.start",
            id: "sp-t1",
            from: "orch",
            to: "tier1",
            summary: "Scribe v2 STT back-transcription + retry cap check",
            input: { max_retries: 2, wer_threshold: 0.12, voice_lang: "vi-VN" },
            at: t0 + 40,
          },
        ],
      },
      {
        delayMs: 1350,
        events: [
          {
            type: "span.end",
            id: "sp-t1",
            outcome: "failure",
            summary: "TTS prompt leak & WER 0.24 (retry cap enforced at 2)",
            output: scenario.toolOutput,
            error: "T1_TTS_PROMPT_LEAK: Spoken stage directions detected; halted before 35.8x retry spike.",
            at: t0 + 3200,
          },
          { type: "actor", actor: { id: "tier1", type: "tool", label: "Tier 1 Multimodal Probes", state: "failed" } },
          { type: "actor", actor: { id: "router", type: "tool", label: "Attribution Router", state: "busy" } },
          {
            type: "span.start",
            id: "sp-attr",
            from: "orch",
            to: "router",
            summary: "Route T1_TTS_PROMPT_LEAK to Model Routing & Self-QC Cap",
            input: { failure_code: "T1_TTS_PROMPT_LEAK", retry_count: 2 },
            at: t0 + 3210,
          },
        ],
      },
      {
        delayMs: 1950,
        events: [
          {
            type: "span.end",
            id: "sp-attr",
            outcome: "success",
            summary: "Strip bracketed instructions & cap TTS retries",
            output: { owner_layer: "Model Routing & Self-QC Cap", saved_credits: 194 },
            at: t0 + 3280,
          },
          { type: "actor", actor: { id: "router", type: "tool", label: "Attribution Router", state: "finished" } },
          { type: "actor", actor: { id: "orch", type: "agent", label: "Eval Orchestrator", state: "finished", spend: 10 } },
        ],
      },
    ];
  }

  return [
    { delayMs: 0, events: base },
    {
      delayMs: 180,
      events: [
        { type: "actor", actor: { id: "tier0", type: "tool", label: "Tier 0 Contract Gate", state: "busy" } },
        {
          type: "span.start",
          id: "sp-t0",
          from: "orch",
          to: "tier0",
          summary: "Check aspect ratio, brand kit, claim linter, LUFS",
          input: { target_aspect: "9:16", first_frame_aspect: "9:16", contrast: 8.4, lufs: -13.9 },
          at: t0,
        },
      ],
    },
    {
      delayMs: 600,
      events: [
        {
          type: "span.end",
          id: "sp-t0",
          outcome: "success",
          summary: "5/5 Tier 0 contract checks passed",
          output: { passed: true, credits: 0 },
          at: t0 + 42,
        },
        { type: "actor", actor: { id: "tier0", type: "tool", label: "Tier 0 Contract Gate", state: "finished" } },
        { type: "actor", actor: { id: "tier1", type: "tool", label: "Tier 1 Multimodal Probes", state: "busy" } },
        {
          type: "span.start",
          id: "sp-t1",
          from: "orch",
          to: "tier1",
          summary: "SigLIP packaging match + Scribe v2 STT WER",
          input: { keyframes: 4, siglip_min: 0.82, wer_max: 0.12 },
          at: t0 + 50,
        },
      ],
    },
    {
      delayMs: 1180,
      events: [
        {
          type: "span.end",
          id: "sp-t1",
          outcome: "success",
          summary: "SigLIP 0.92 and STT WER 0.04 passed",
          output: { siglip_similarity: 0.92, ocr_brand_match: true, stt_wer: 0.04, credits: 10 },
          at: t0 + 2950,
        },
        { type: "actor", actor: { id: "tier1", type: "tool", label: "Tier 1 Multimodal Probes", state: "finished" } },
        { type: "actor", actor: { id: "tier2", type: "agent", label: "Tier 2 VLM Judge", state: "busy" } },
        {
          type: "span.start",
          id: "sp-t2",
          from: "orch",
          to: "tier2",
          summary: "Run calibrated 15-check binary VLM rubric",
          input: { mode: "binary_checklist_v2", position_swap: true },
          at: t0 + 3000,
        },
      ],
    },
    {
      delayMs: 1850,
      events: [
        {
          type: "span.end",
          id: "sp-t2",
          outcome: "success",
          summary: "15/15 binary checks passed (hook at 00:01.2)",
          output: scenario.toolOutput,
          at: t0 + 14800,
        },
        { type: "actor", actor: { id: "tier2", type: "agent", label: "Tier 2 VLM Judge", state: "finished" } },
        { type: "actor", actor: { id: "orch", type: "agent", label: "Eval Orchestrator", state: "blocked", spend: 65 } },
        {
          type: "approval.request",
          id: "apr-cd-01",
          actor: "orch",
          title:
            lang === "vi"
              ? "Duyệt xuất bản video Skincare 9:16 lên kênh quảng cáo"
              : "Approve Skincare 9:16 launch hook for paid social publish",
          detail:
            lang === "vi"
              ? "Tier 0: Đạt (0 cr) | Tier 1: SigLIP 0.92, WER 0.04 (10 cr) | Tier 2: 15/15 Đạt (55 cr). Chờ chữ ký Giám đốc Sáng tạo."
              : "Tier 0: PASS (0 cr) | Tier 1: SigLIP 0.92, WER 0.04 (10 cr) | Tier 2: 15/15 PASS (55 cr). Ready for blind Creative Director sign-off.",
          at: t0 + 14850,
        },
      ],
    },
  ];
}

export function createImmediateScenarioRun(scenario: EvalScenario, lang: Lang): AgentRun {
  const run = createAgentRun();
  const steps = buildScenarioSteps(scenario, lang);
  steps.forEach((step) => run.emit(step.events));
  return run;
}
