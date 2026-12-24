export type Lang = "en" | "vi";

export interface EvalReport {
  metadata: {
    benchmark_type: string;
    n_items: number;
    seed: number;
    positive_class: string;
  };
  calibration: {
    confusion_matrix: { tp: number; fp: number; fn: number; tn: number };
    cohen_kappa: number;
    precision: number;
    recall: number;
    specificity: number;
    f1: number;
    accuracy: number;
    observed_defect_rate: number;
    true_defect_rate: number;
    rogan_gladen_corrected_defect_rate: number;
    calibration_gate_passed: boolean;
  };
  funnel_economics: {
    tier_stops: Record<string, number>;
    funnel_eval_credits: number;
    naive_full_vlm_credits: number;
    eval_cost_savings_pct: number;
  };
  slice_gates: Array<{
    slice: string;
    n: number;
    kappa: number;
    precision: number;
    recall: number;
    gate_pass: boolean;
  }>;
  attribution: Array<{
    code: string;
    count: number;
    layer: string;
    fix: string;
  }>;
  layer_summary?: Record<string, number>;
  ab_release_gate: {
    n_paired_prompts: number;
    v1_publish_rate: number;
    v2_publish_rate: number;
    v1_wilson_95: [number, number];
    v2_wilson_95: [number, number];
    bootstrap_diff_mean: number;
    bootstrap_ci_95: [number, number];
    statistically_significant: boolean;
    cppa_v1_credits: number;
    cppa_v2_credits: number;
    cppa_reduction_pct: number;
    spearman_rho_cd_approval: number;
    reliability_k3: {
      v1_pass_at_3: number;
      v1_pass_hat_3: number;
      v2_pass_at_3: number;
      v2_pass_hat_3: number;
    };
  };
}

export interface RubricCriterion {
  code: string;
  axis: string;
  check: { en: string; vi: string };
  tier: string;
  severity: "HARD" | "SOFT";
  evidence: { en: string; vi: string };
}

export interface EvalScenario {
  id: "scenario-aspect" | "scenario-tts" | "scenario-logo" | "scenario-pass";
  badge: { en: string; vi: string };
  label: { en: string; vi: string };
  summary: { en: string; vi: string };
  verdict: "BLOCKED" | "PUBLISH_READY";
  stoppedAt: string;
  evalCredits: number;
  savedCredits: number;
  latencyMs: number;
  failureCode?: string;
  ownerLayer?: string;
  toolOutput: Record<string, unknown>;
}

export const FALLBACK_REPORT: EvalReport = {
  metadata: {
    benchmark_type: "Synthetic calibration benchmark grounded in Day 2 Vita Dream telemetry",
    n_items: 120,
    seed: 20261223,
    positive_class: "FAIL",
  },
  calibration: {
    confusion_matrix: { tp: 54, fp: 3, fn: 5, tn: 58 },
    cohen_kappa: 0.8666,
    precision: 0.9474,
    recall: 0.9153,
    specificity: 0.9508,
    f1: 0.931,
    accuracy: 0.9333,
    observed_defect_rate: 0.475,
    true_defect_rate: 0.4917,
    rogan_gladen_corrected_defect_rate: 0.4917,
    calibration_gate_passed: true,
  },
  funnel_economics: {
    tier_stops: {
      "Tier 0 (Deterministic)": 32,
      "PASS (Publish-Ready)": 63,
      "Tier 1 (Multimodal Probes)": 13,
      "Tier 2 (Calibrated VLM)": 12,
    },
    funnel_eval_credits: 5005.0,
    naive_full_vlm_credits: 7800.0,
    eval_cost_savings_pct: 35.8,
  },
  slice_gates: [
    { slice: "skincare_9x16_hook", n: 30, kappa: 0.8, precision: 0.8667, recall: 0.9286, gate_pass: true },
    { slice: "luxury_dark_bg_logo", n: 30, kappa: 0.8611, precision: 0.9167, recall: 0.9167, gate_pass: true },
    { slice: "promo_compliance_copy", n: 30, kappa: 0.9333, precision: 1.0, recall: 0.9375, gate_pass: true },
    { slice: "tts_vietnamese_voiceover", n: 30, kappa: 0.8667, precision: 1.0, recall: 0.8824, gate_pass: true },
  ],
  attribution: [
    { code: "T0_COMPLIANCE_CLAIM", count: 15, layer: "Guardrails & Prompt Brief", fix: "Run deterministic legal/advertising claim linter on script + CTA before TTS/video synthesis." },
    { code: "T1_TTS_PROMPT_LEAK", count: 11, layer: "Model Routing & Self-QC Cap", fix: "Strip stage-direction brackets before TTS, cap self-QC retries at 2, and flag WER > 0.12 for prompt rewrite." },
    { code: "T0_BRAND_ASSET_META", count: 11, layer: "Context / Brand Kit", fix: "Require typed logo variant metadata (light_bg / dark_bg / monochrome) and reject untagged UUID assets." },
    { code: "T2_HOOK_RETENTION", count: 8, layer: "Prompt / Creative Brief", fix: "Require 0-3s visual pattern-interrupt + clear product reveal in storyboard node before rendering." },
    { code: "T0_ASPECT_CONTRACT", count: 6, layer: "Orchestrator / DAG Compiler", fix: "Enforce strict schema assertion: VideoNode.aspect_ratio == FirstFrameNode.aspect_ratio before dispatch." },
    { code: "T2_TEMPORAL_ARTIFACT", count: 3, layer: "Model Routing / Motion Budget", fix: "Lower camera motion amplitude or route hand/bottle close-ups to higher-consistency I2V tier." },
    { code: "T2_BRAND_FIDELITY", count: 2, layer: "Context / Playbook Injection", fix: "Split monolithic 13k-char guidelines.md into scoped brand constraints injected per node role." },
    { code: "T1_PRODUCT_DRIFT", count: 2, layer: "Model Routing / Keyframe Lock", fix: "Increase reference image weight or switch I2V backend when SigLIP product similarity drops below 0.82." },
  ],
  ab_release_gate: {
    n_paired_prompts: 120,
    v1_publish_rate: 0.5083,
    v2_publish_rate: 0.7667,
    v1_wilson_95: [0.42, 0.5961],
    v2_wilson_95: [0.6834, 0.8333],
    bootstrap_diff_mean: 0.2583,
    bootstrap_ci_95: [0.1833, 0.3417],
    statistically_significant: true,
    cppa_v1_credits: 3715.3,
    cppa_v2_credits: 939.5,
    cppa_reduction_pct: 74.7,
    spearman_rho_cd_approval: 1.0,
    reliability_k3: {
      v1_pass_at_3: 0.9667,
      v1_pass_hat_3: 0.1667,
      v2_pass_at_3: 1.0,
      v2_pass_hat_3: 0.4667,
    },
  },
};

export const UI_COPY = {
  en: {
    brand: "Branded Video Eval",
    navWorkbench: "Agent workbench",
    navLab: "Validation lab",
    navRubric: "Rubric",
    navLoop: "Improvement loop",
    exportJson: "Export JSON",
    badgeTelemetry: "Grounded in Day 2 Vita Dream telemetry",
    badgeUi: "Powered by Knowns UI",
    badgeDate: "23/12/2026",
    heroTitle: "Eval system for AI-generated branded video creatives",
    heroLead:
      "Generic video metrics (FVD, VBench) measure pixels, not publish-readiness. This blueprint combines a 4-tier fail-fast eval funnel, a statistically calibrated VLM judge, and node-level failure attribution to predict publishable ads and guide concrete agent fixes.",
    kpiKappa: "Judge calibration (k)",
    kpiSavings: "Funnel eval savings",
    kpiLift: "Publish-ready lift (A/B)",
    kpiCppa: "CPPA reduction",
    wbEyebrow: "01 / Live agent eval workbench",
    wbTitle: "Replay real Day 2 failure scenarios through one run store",
    wbDesc:
      "Every view below (Agent Graph, Trace Waterfall, Tool Call Card, Approval Prompt) binds directly to a single Knowns UI createAgentRun() instance so state, timing, and human gates stay synchronized.",
    replayBtn: "Replay run",
    labEyebrow: "02 / Validation and statistical calibration",
    labTitle: "Proving the eval predicts publish-ready work",
    labDesc:
      "Treat the judge as a binary defect detector (FAIL = positive class). No judge enters CI/CD until it passes Cohen's kappa >= 0.60, Precision >= 0.80, and Recall >= 0.70 on every stratified slice, with Rogan-Gladen correction and Paired Bootstrap release gates.",
    synthNotice:
      "Transparency note: The N=120 calibration numbers below come from a deterministic synthetic benchmark (seed 20261223) grounded in Day 2 Vita Dream telemetry (credit rates, aspect mismatch, untagged UUID logos, TTS self-QC loops) to demonstrate the math end-to-end without fabricating production traffic.",
    funnelTitle: "4-tier fail-fast funnel (N = 120)",
    funnelDesc: "Expensive VLM judgment runs only on candidates passing deterministic and lightweight probes.",
    simTitle: "Calibration and CPPA what-if simulator",
    simDesc: "Adjust judge sensitivity, specificity, defect prevalence, and self-QC retry caps to inspect Rogan-Gladen recovery and unit economics.",
    sliceTitle: "Stratified slice gates",
    sliceDesc: "Every critical brand slice must clear k >= 0.60, P >= 0.80, R >= 0.70 independently.",
    abTitle: "A/B release gate (Agent v1 vs v2)",
    abDesc: "Paired Bootstrap (2,000 resamples), Wilson 95% CI, and pass@3 vs pass^3 reliability.",
    rubricEyebrow: "03 / Publish-ready rubric",
    rubricTitle: "Decomposed binary checklist (15 atomic checks)",
    rubricDesc: "Atomic PASS/FAIL questions prevent verbosity bias and separate hard publish blockers from soft creative signals.",
    filterAll: "All checks",
    filterHard: "Hard-fail blockers",
    filterSoft: "Soft-fail quality",
    loopEyebrow: "04 / Closing the loop",
    loopTitle: "Routing eval failures to concrete harness upgrades",
    loopDesc: "Each typed failure code points to one owner layer in the Agent Harness and is verified against a monthly private holdout ratchet.",
    inspectTitle: "Live eval_results.json inspector",
    inspectDesc: "Interactive JSON tree loaded directly from the Python harness output.",
    copyOneLinerLabel: "Submission one-liner",
    copyRunLabel: "Reproduce Python eval harness",
    copyTestLabel: "Run unit test suite (8/8)",
    oneLiner:
      "Designed a 4-tier fail-fast eval funnel + calibrated VLM judge (Cohen's k=0.87, Rogan-Gladen prevalence correction, Paired Bootstrap & Slice Gates) grounded in Day 2 Vita Dream telemetry; on the N=120 benchmark, funnel gating cuts eval cost by 35.8% and node-level failure attribution reduces Cost-to-Publishable-Asset (CPPA) by 74.7%.",
  },
  vi: {
    brand: "Eval Video Thương Hiệu",
    navWorkbench: "Luồng kiểm thử",
    navLab: "Phòng hiệu chuẩn",
    navRubric: "Tiêu chí",
    navLoop: "Vòng cải tiến",
    exportJson: "Xuất JSON",
    badgeTelemetry: "Neo trên dữ liệu thực nghiệm Vita Dream Day 2",
    badgeUi: "Xây dựng trên Knowns UI",
    badgeDate: "23/12/2026",
    heroTitle: "Hệ thống đánh giá video thương hiệu tạo bởi AI",
    heroLead:
      "Các thước đo video thông thường (FVD, VBench) chỉ đánh giá điểm ảnh chứ không dự đoán được khả năng xuất bản thương mại. Kiến trúc này kết hợp phễu 4 tầng chặn lỗi sớm, giám khảo VLM hiệu chuẩn thống kê và quy nguyên nhân về từng tầng Agent Harness để nâng cấp hệ thống thực chất.",
    kpiKappa: "Đồng thuận giám khảo (k)",
    kpiSavings: "Tiết kiệm chi phí eval",
    kpiLift: "Tăng tỷ lệ xuất bản (A/B)",
    kpiCppa: "Giảm CPPA",
    wbEyebrow: "01 / Bàn điều khiển kiểm thử trực tiếp",
    wbTitle: "Phát lại các tình huống lỗi thật từ Day 2 trên cùng một run store",
    wbDesc:
      "Mọi góc nhìn bên dưới (Agent Graph, Trace Waterfall, Tool Call Card, Approval Prompt) đều đọc chung một đối tượng createAgentRun() của Knowns UI để trạng thái, thời gian và cổng duyệt người thật luôn đồng bộ.",
    replayBtn: "Phát lại luồng",
    labEyebrow: "02 / Kiểm chứng và hiệu chuẩn thống kê",
    labTitle: "Chứng minh hệ thống eval dự đoán đúng video đạt chuẩn",
    labDesc:
      "Coi giám khảo như bộ phát hiện lỗi nhị phân (FAIL = lớp dương tính). Không giám khảo nào vào CI/CD nếu chưa vượt ngưỡng Cohen's kappa >= 0.60, Precision >= 0.80 và Recall >= 0.70 trên từng lát cắt phân tầng, kết hợp hiệu chỉnh Rogan-Gladen và Paired Bootstrap.",
    synthNotice:
      "Ghi chú minh bạch: Số liệu hiệu chuẩn N=120 bên dưới đến từ bộ chuẩn tổng hợp có hạt giống cố định (seed 20261223), neo trên thông số thực nghiệm Vita Dream Day 2 (đơn giá credit, lệch tỉ lệ, logo UUID thiếu nhãn, vòng lặp TTS) nhằm chứng minh trọn vẹn phép toán mà không giả mạo dữ liệu production.",
    funnelTitle: "Phễu chặn lỗi sớm 4 tầng (N = 120)",
    funnelDesc: "Giám khảo VLM đắt tiền chỉ chạy trên ứng viên đã vượt qua cổng tất định và đầu dò nhẹ.",
    simTitle: "Bộ mô phỏng hiệu chuẩn và CPPA",
    simDesc: "Kéo chỉnh độ nhạy, độ đặc hiệu, tỷ lệ lỗi nền và trần lặp tự hậu kiểm để quan sát hiệu chỉnh Rogan-Gladen và chi phí.",
    sliceTitle: "Cổng lát cắt phân tầng",
    sliceDesc: "Mỗi lát cắt thương hiệu quan trọng phải đạt độc lập k >= 0.60, P >= 0.80, R >= 0.70.",
    abTitle: "Cổng phát hành A/B (Agent v1 vs v2)",
    abDesc: "Paired Bootstrap (2.000 mẫu), Wilson 95% CI và độ tin cậy pass@3 so với pass^3.",
    rubricEyebrow: "03 / Bảng tiêu chí sẵn sàng xuất bản",
    rubricTitle: "Bảng kiểm nhị phân phân rã (15 tiêu chí)",
    rubricDesc: "Câu hỏi ĐẠT/LỖI nguyên tử giúp loại bỏ thiên lệch độ dài và tách rõ lỗi chặn cứng với lỗi chất lượng mềm.",
    filterAll: "Tất cả tiêu chí",
    filterHard: "Chặn cứng (Hard-fail)",
    filterSoft: "Chất lượng (Soft-fail)",
    loopEyebrow: "04 / Khép kín vòng cải tiến",
    loopTitle: "Ánh xạ lỗi đánh giá sang bản vá Agent Harness",
    loopDesc: "Mỗi mã lỗi định kiểu trỏ về đúng một tầng phụ trách trong Agent Harness và được kiểm chứng trên tập ẩn xoay vòng hàng tháng.",
    inspectTitle: "Trình kiểm tra eval_results.json trực tiếp",
    inspectDesc: "Cây JSON tương tác nạp thẳng từ kết quả chạy bộ Python harness.",
    copyOneLinerLabel: "Dòng tóm tắt nộp bài",
    copyRunLabel: "Chạy lại Python eval harness",
    copyTestLabel: "Chạy kiểm thử đơn vị (8/8)",
    oneLiner:
      "Thiết kế hệ thống đánh giá 4 tầng chặn lỗi sớm + giám khảo VLM hiệu chuẩn (Cohen's k=0.87, hiệu chỉnh Rogan-Gladen, Paired Bootstrap & Slice Gates) neo trên dữ liệu thực nghiệm Vita Dream Day 2; trên tập chuẩn N=120, phễu phân tầng giảm 35,8% chi phí đánh giá và cơ chế quy nguyên nhân theo từng tầng harness giúp giảm 74,7% chi phí trên mỗi video đạt chuẩn xuất bản (CPPA).",
  },
} as const;

export const RUBRIC_CRITERIA: RubricCriterion[] = [
  {
    code: "T0_ASPECT_CONTRACT",
    axis: "Brand & Spec",
    check: {
      en: "Video aspect ratio strictly matches first-frame keyframe and target channel spec.",
      vi: "Tỉ lệ video khớp tuyệt đối với khung hình đầu và chuẩn kênh xuất bản.",
    },
    tier: "Tier 0",
    severity: "HARD",
    evidence: {
      en: "Day 2 SOLA LAB JSON: 9:16 video node wired to 1:1 image-2",
      vi: "Day 2 SOLA LAB JSON: node video 9:16 nối với ảnh đầu 1:1",
    },
  },
  {
    code: "T0_BRAND_ASSET_META",
    axis: "Brand & Spec",
    check: {
      en: "Approved logo variant matches background luminance (contrast >= 4.5:1); brand font bound.",
      vi: "Biến thể logo khớp độ sáng nền (tương phản >= 4.5:1) và gắn đúng font thương hiệu.",
    },
    tier: "Tier 0",
    severity: "HARD",
    evidence: {
      en: "Day 2 /assets: 13/15 UUID logos untagged; Lexend mislabeled heading",
      vi: "Day 2 /assets: 13/15 logo UUID thiếu nhãn nền sáng/tối",
    },
  },
  {
    code: "T0_COMPLIANCE_CLAIM",
    axis: "Compliance",
    check: {
      en: "Zero prohibited medical/cosmetic cure claims or unverified superlatives in script/captions.",
      vi: "Không chứa tuyên bố chữa khỏi 100% / trị dứt điểm vi phạm Luật Quảng cáo.",
    },
    tier: "Tier 0",
    severity: "HARD",
    evidence: {
      en: "Day 2 P3: cosmetic claim soft-warned, not hard-gated before render",
      vi: "Day 2 P3: claim mỹ phẩm chỉ cảnh báo mềm, chưa chặn cứng trước render",
    },
  },
  {
    code: "T0_SAFE_ZONE_AUDIO",
    axis: "Publish Spec",
    check: {
      en: "Audio loudness within -14 +/- 1.5 LUFS and CTA clear of TikTok/Reels HUD masks.",
      vi: "Âm lượng trong ngưỡng -14 +/- 1.5 LUFS và CTA không bị UI TikTok/Reels che.",
    },
    tier: "Tier 0",
    severity: "HARD",
    evidence: {
      en: "Day 2 Sandbox render.mjs lacked automated safe-zone validator",
      vi: "Day 2 Sandbox render.mjs thiếu bước kiểm tra vùng an toàn tự động",
    },
  },
  {
    code: "T0_AI_DISCLOSURE",
    axis: "Compliance",
    check: {
      en: "Visible AI disclosure + C2PA machine-readable provenance present when policy requires.",
      vi: "Có nhãn miễn trừ AI hiển thị kèm siêu dữ liệu máy đọc C2PA khi chính sách yêu cầu.",
    },
    tier: "Tier 0",
    severity: "HARD",
    evidence: {
      en: "Day 2 Download Settings: visual label only, no C2PA metadata",
      vi: "Day 2 Cài đặt tải xuống: chỉ có nhãn hình, chưa có C2PA",
    },
  },
  {
    code: "T1_TTS_PROMPT_LEAK",
    axis: "Audio & Copy",
    check: {
      en: "Zero spoken stage directions in audio; STT back-transcription WER <= 0.12.",
      vi: "Không đọc nhầm chỉ dẫn giọng vào audio; WER chép lời ngược <= 0.12.",
    },
    tier: "Tier 1",
    severity: "HARD",
    evidence: {
      en: "Day 2 P2: TTS read tone instructions aloud + 35.8x retry loop",
      vi: "Day 2 P2: TTS đọc luôn chỉ dẫn giọng và lặp tự hậu kiểm gấp 35,8 lần",
    },
  },
  {
    code: "T1_PRODUCT_DRIFT",
    axis: "Brand & Spec",
    check: {
      en: "Product packaging SigLIP similarity >= 0.82 across hook/hero/end-card; brand OCR exact.",
      vi: "Độ tương đồng bao bì SigLIP >= 0.82 xuyên suốt khung hình; OCR tên thương hiệu chính xác.",
    },
    tier: "Tier 1",
    severity: "HARD",
    evidence: {
      en: "Day 2 I2V keyframe drift across multi-shot skincare clips",
      vi: "Trôi nhận diện bao bì sản phẩm giữa các cảnh I2V",
    },
  },
  {
    code: "T1_RETRY_BUDGET",
    axis: "Economics",
    check: {
      en: "Node self-QC retries <= 2 and orchestration overhead <= 25% of media spend.",
      vi: "Tự hậu kiểm tối đa 2 vòng và chi phí điều phối <= 25% tổng ngân sách media.",
    },
    tier: "Tier 1",
    severity: "SOFT",
    evidence: {
      en: "Day 2 Analytics: Claude orchestration took 27.1% of total credits",
      vi: "Day 2 Analytics: chi phí điều phối chiếm 27,1% tổng credit",
    },
  },
  {
    code: "T2_BRAND_FIDELITY",
    axis: "Brand & Spec",
    check: {
      en: "Color palette, typography hierarchy, and tone of voice align with active Brand Playbook.",
      vi: "Bảng màu, hệ chữ và giọng văn khớp với Brand Playbook hiện hành.",
    },
    tier: "Tier 2",
    severity: "HARD",
    evidence: {
      en: "Day 2: 13,298-char guidelines.md re-read monolithically",
      vi: "Day 2: guidelines.md 13.298 ký tự bị đọc lại nguyên khối",
    },
  },
  {
    code: "T2_HOOK_RETENTION",
    axis: "Creative Hook",
    check: {
      en: "First 0-3s establishes clear visual hook, subject focal point, and value proposition.",
      vi: "3 giây đầu tạo điểm dừng thị giác rõ nét, thấy chủ thể và lợi ích chính.",
    },
    tier: "Tier 2",
    severity: "SOFT",
    evidence: {
      en: "Core predictor of paid-social 3s thumbstop and publish approval",
      vi: "Yếu tố dự báo tỷ lệ giữ chân 3s đầu trên quảng cáo video ngắn",
    },
  },
  {
    code: "T2_TEMPORAL_ARTIFACT",
    axis: "Visual Craft",
    check: {
      en: "No severe morphing, flickering, warped hands/bottles, or unreadable gibberish text.",
      vi: "Không biến dạng chai/tay, nhấp nháy khung hình hay chữ rác không đọc được.",
    },
    tier: "Tier 2",
    severity: "HARD",
    evidence: {
      en: "Primary Creative Director rejection reason in I2V generation",
      vi: "Nguyên nhân từ chối hàng đầu khi sinh video I2V",
    },
  },
  {
    code: "T2_AV_SYNC",
    axis: "Audio & Copy",
    check: {
      en: "Voiceover pacing, lip-sync, music ducking, and scene cuts align smoothly.",
      vi: "Nhịp lời đọc, khẩu hình, nhạc nền hạ âm và điểm cắt cảnh đồng bộ mượt mà.",
    },
    tier: "Tier 2",
    severity: "SOFT",
    evidence: {
      en: "Day 2 audio clips lacked timeline feedback button",
      vi: "Day 2 clip âm thanh thiếu nút gửi phản hồi theo mốc thời gian",
    },
  },
  {
    code: "T2_CTA_CLARITY",
    axis: "Creative Hook",
    check: {
      en: "End-card holds >= 1.5s with legible offer, logo lockup, and single clear CTA.",
      vi: "Khung kết giữ >= 1.5s với ưu đãi rõ, cụm logo chuẩn và một CTA duy nhất.",
    },
    tier: "Tier 2",
    severity: "SOFT",
    evidence: {
      en: "Brand ad publish checklist for conversion campaigns",
      vi: "Bảng kiểm xuất bản quảng cáo chuyển đổi",
    },
  },
  {
    code: "T2_MEMORY_PRECEDENCE",
    axis: "Governance",
    check: {
      en: "Current user brief overrides stale personal memory without silent layout hijacking.",
      vi: "Brief hiện tại ghi đè bộ nhớ cá nhân cũ, không tự ý đổi bố cục sản phẩm.",
    },
    tier: "Tier 2",
    severity: "HARD",
    evidence: {
      en: "Day 2 P4 & Luxury Sunscreen: implicit personal memory altered bottle layout",
      vi: "Day 2 P4: bộ nhớ cá nhân ngầm tự đổi bố cục chai sản phẩm",
    },
  },
  {
    code: "T3_CD_PUBLISH_SIGN",
    axis: "Human Anchor",
    check: {
      en: "Blind Creative Director verdict: publish as-is vs needs edit or reject.",
      vi: "Phán quyết chấm mù của Giám đốc Sáng tạo: duyệt đăng hay trả sửa.",
    },
    tier: "Tier 3",
    severity: "HARD",
    evidence: {
      en: "Ground-truth calibration label for kappa, Precision/Recall, Spearman rho",
      vi: "Nhãn đối chứng gốc để hiệu chuẩn kappa, Precision/Recall và Spearman rho",
    },
  },
];

export const EVAL_SCENARIOS: EvalScenario[] = [
  {
    id: "scenario-aspect",
    badge: { en: "Tier 0 block", vi: "Chặn ở Tầng 0" },
    label: { en: "SOLA LAB 9:16 vs 1:1 mismatch", vi: "Lệch tỉ lệ 9:16 vs 1:1 (SOLA LAB)" },
    summary: {
      en: "Pre-render DAG schema assertion catches mismatched first-frame aspect ratio before spending 1,000 cr on Veo 3.1 Lite.",
      vi: "Kiểm tra hợp đồng DAG chặn ngay lỗi lệch tỉ lệ khung hình đầu trước khi đốt 1.000 cr render Veo 3.1 Lite.",
    },
    verdict: "BLOCKED",
    stoppedAt: "Tier 0 (Deterministic)",
    evalCredits: 0,
    savedCredits: 1000,
    latencyMs: 38,
    failureCode: "T0_ASPECT_CONTRACT",
    ownerLayer: "Orchestrator / DAG Compiler",
    toolOutput: {
      gate: "tier0_contract_validator",
      target_aspect: "9:16",
      first_frame_aspect: "1:1",
      veo_dispatch_blocked: true,
      credits_saved: 1000,
      fix: "Regenerate keyframe in 9:16 before invoking VideoNode",
    },
  },
  {
    id: "scenario-tts",
    badge: { en: "Tier 1 block", vi: "Chặn ở Tầng 1" },
    label: { en: "Vietnamese TTS prompt leak", vi: "Rò rỉ chỉ dẫn giọng TTS tiếng Việt" },
    summary: {
      en: "Scribe v2 STT back-transcription detects spoken stage directions and 'năng động' to 'nắng độc' drift, capping retries at 2 instead of 35.8x.",
      vi: "Chép lời ngược Scribe v2 bắt lỗi đọc nhầm chỉ dẫn giọng và biến âm 'năng động' thành 'nắng độc', chặn trần lặp ở 2 lần.",
    },
    verdict: "BLOCKED",
    stoppedAt: "Tier 1 (Multimodal Probes)",
    evalCredits: 10,
    savedCredits: 194,
    latencyMs: 3200,
    failureCode: "T1_TTS_PROMPT_LEAK",
    ownerLayer: "Model Routing & Self-QC Cap",
    toolOutput: {
      gate: "tier1_stt_wer_probe",
      stt_model: "ElevenLabs Scribe v2",
      wer: 0.24,
      stage_direction_leak: true,
      retry_count: 2,
      retry_cap_enforced: true,
      flagged_phrase: "nang dong -> nang doc",
    },
  },
  {
    id: "scenario-logo",
    badge: { en: "Tier 0 block", vi: "Chặn ở Tầng 0" },
    label: { en: "Untagged UUID dark-bg logo", vi: "Logo UUID thiếu nhãn trên nền tối" },
    summary: {
      en: "Brand Kit metadata check rejects an untagged UUID logo with 2.1:1 luminance contrast against a luxury dark backdrop.",
      vi: "Cổng Brand Kit từ chối logo UUID trần có độ tương phản 2.1:1 quá thấp trên nền tối dòng sản phẩm cao cấp.",
    },
    verdict: "BLOCKED",
    stoppedAt: "Tier 0 (Deterministic)",
    evalCredits: 0,
    savedCredits: 1000,
    latencyMs: 24,
    failureCode: "T0_BRAND_ASSET_META",
    ownerLayer: "Context / Brand Kit",
    toolOutput: {
      gate: "tier0_brand_kit_validator",
      asset_id: "uuid-9f31-untagged",
      variant_tag: null,
      contrast_ratio: 2.1,
      required_contrast: 4.5,
      fix: "Bind light-on-dark monochrome logo variant",
    },
  },
  {
    id: "scenario-pass",
    badge: { en: "Publish-ready", vi: "Đạt xuất bản" },
    label: { en: "Skincare 9:16 launch hook", vi: "Hook ra mắt mỹ phẩm 9:16" },
    summary: {
      en: "Passes Tier 0 contracts, Tier 1 SigLIP/STT probes, and Tier 2 VLM binary checklist, then pauses at Tier 3 Creative Director Approval Prompt.",
      vi: "Vượt qua Tầng 0, Tầng 1 và bảng kiểm nhị phân VLM Tầng 2, rồi gửi yêu cầu phê duyệt Tầng 3 cho Giám đốc Sáng tạo.",
    },
    verdict: "PUBLISH_READY",
    stoppedAt: "Tier 3 (Human Approval)",
    evalCredits: 65,
    savedCredits: 0,
    latencyMs: 14800,
    toolOutput: {
      gate: "tier2_vlm_binary_judge",
      brand_fidelity: "PASS",
      hook_0_3s: "PASS (00:01.2 reveal)",
      temporal_continuity: "PASS",
      av_sync: "PASS",
      siglip_similarity: 0.92,
      stt_wer: 0.04,
      recommended_action: "APPROVE_FOR_PUBLISH",
    },
  },
];
