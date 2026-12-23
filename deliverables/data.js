/* Bilingual content + fallback benchmark snapshot (exact match with eval_results.json) */

window.DAY3_I18N = {
  en: {
    bannerText: "Day 3 Submission: 4-tier branded video eval system + calibrated Python harness (N=120, 8/8 unit tests passing).",
    btnCopy: "Copy submission one-liner",
    copied: "Copied!",
    brandTitle: "Branded Video Eval",
    navArch: "4-Tier Funnel",
    navRubric: "Rubric",
    navLab: "Validation Lab",
    navLoop: "Improvement Loop",
    navCode: "Harness Code",
    btnExport: "Export JSON",
    heroBadge1: "Grounded in Day 2 Vita Dream Telemetry",
    heroBadge2: "Python Harness + Live Simulator",
    heroBadge3: "23/12/2026",
    heroTitle: "Designing & Validating an Evaluation System for AI-Generated Branded Video Creatives",
    heroLead: "Standard video benchmarks (FVD, VBench) measure pixel aesthetics, not whether a brand can legally and confidently publish an ad. This blueprint pairs a fail-fast 4-tier eval funnel with statistically calibrated judges and node-level failure attribution to predict publish-readiness and drive concrete agent fixes.",
    sec1Eye: "01 / Core thesis and architecture",
    sec1Title: "Why generic video evals fail: the 4-tier fail-fast funnel",
    sec1Desc: "In Day 2 live probes of Vita Dream, uncapped self-QC loops burned 35.8x audio credits while still shipping TTS errors, and aspect-ratio mismatches passed into video nodes. Running a frontier VLM on every output is both too slow and too expensive. Instead, we gate cheaply before render and escalate only surviving candidates.",
    sec2Eye: "02 / Publish-ready rubric",
    sec2Title: "Decomposed Binary Checklist (5 Axes, 15 Criteria)",
    sec2Desc: "Likert 1-to-10 prompts suffer from verbosity bias and inter-rater drift. We decompose publish-readiness into atomic PASS/FAIL checks split into Hard-Fail publish blockers and Soft-Fail creative quality signals, anchored to real Day 2 failure modes.",
    sec3Eye: "03 / Validation and statistical calibration",
    sec3Title: "Proving the Eval Predicts Publish-Ready Work",
    sec3Desc: "Treat the automated judge as a binary defect detector (FAIL = positive class). No judge enters CI/CD until it clears Cohen's kappa >= 0.65, Precision >= 0.85, and Recall >= 0.80 on a stratified Gold Set, with Rogan-Gladen prevalence adjustment and Paired Bootstrap release gates.",
    sec4Eye: "04 / Closing the loop",
    sec4Title: "Turning Eval Failures into Concrete Agent Harness Upgrades",
    sec4Desc: "A single aggregate score cannot tell an engineer what to fix. Every failed check emits a typed failure code routed to one of five harness layers, preventing reward hacking via a monthly Holdout Ratchet.",
    sec5Eye: "05 / Reproducible Python harness",
    sec5Title: "Zero-Dependency Reference Implementation",
    sec5Desc: "All calibration metrics, Rogan-Gladen correction, Wilson 95% CI, Paired Bootstrap, pass@k / pass^k, and Tier 0-2 funnel gates are implemented and verified in Python.",
    synthNote: "Transparency note: The N=120 calibration numbers below come from a deterministic synthetic benchmark (seed=20261223) grounded in Day 2 Vita Dream telemetry (credit rates, aspect mismatch, UUID logo gaps, TTS self-QC loops) to demonstrate the math end-to-end without fabricating production traffic.",
    simTitle: "Interactive Calibration & CPPA What-If Simulator",
    simDesc: "Adjust judge sensitivity, specificity, true defect prevalence, and self-QC retry caps to inspect Rogan-Gladen recovery, Cohen's kappa gate status, and Cost-to-Publishable-Asset (CPPA).",
    filterAll: "All Criteria",
    filterHard: "Hard-Fail Blockers",
    filterSoft: "Soft-Fail Quality",
    thCode: "Code",
    thAxis: "Axis",
    thCheck: "Atomic Binary Check",
    thTier: "Tier",
    thSeverity: "Severity",
    thEvidence: "Day 2 Grounding",
    thSlice: "Stratified Slice",
    thN: "N",
    thKappa: "Cohen's k",
    thPrec: "Precision",
    thRec: "Recall",
    thGate: "Gate",
    thFailCode: "Failure Code",
    thCount: "Hits",
    thLayer: "Harness Owner Layer",
    thFix: "Concrete Engineering Fix",
    oneLiner: "Designed a 4-tier fail-fast eval funnel + calibrated VLM judge (Cohen's k=0.87, Rogan-Gladen prevalence correction, Paired Bootstrap & Slice Gates) grounded in Day 2 Vita Dream telemetry; on the N=120 benchmark, funnel gating cuts eval cost by 35.8% and node-level failure attribution reduces Cost-to-Publishable-Asset (CPPA) by 74.7%."
  },
  vi: {
    bannerText: "Bài nộp Day 3: Hệ thống Eval 4 tầng cho video thương hiệu AI + bộ Python Harness hiệu chuẩn (N=120, 8/8 unit test đạt).",
    btnCopy: "Sao chép dòng tóm tắt nộp bài",
    copied: "Đã sao chép!",
    brandTitle: "Eval Video Thương Hiệu",
    navArch: "Phễu 4 Tầng",
    navRubric: "Tiêu Chí",
    navLab: "Phòng Thí Nghiệm",
    navLoop: "Vòng Cải Tiến",
    navCode: "Mã Nguồn",
    btnExport: "Xuất JSON",
    heroBadge1: "Neo trên dữ liệu thực nghiệm Vita Dream Day 2",
    heroBadge2: "Mã Python chạy thật + Bộ mô phỏng trực tiếp",
    heroBadge3: "23/12/2026",
    heroTitle: "Thiết Kế & Kiểm Chứng Hệ Thống Đánh Giá Video Thương Hiệu Tạo Bởi AI",
    heroLead: "Các bộ chuẩn video thông thường (FVD, VBench) chỉ đo độ đẹp điểm ảnh chứ không dự đoán được khả năng xuất bản thương mại. Kiến trúc này kết hợp phễu đánh giá 4 tầng chặn lỗi sớm (fail-fast), giám khảo hiệu chuẩn thống kê và quy nguyên nhân về từng tầng Agent Harness để nâng cấp hệ thống thực chất.",
    sec1Eye: "01 / Luận điểm lõi và kiến trúc",
    sec1Title: "Vì sao eval video thông thường thất bại: phễu 4 tầng chặn sớm",
    sec1Desc: "Trong thực nghiệm Day 2 trên Vita Dream, vòng tự hậu kiểm không giới hạn đốt gấp 35,8 lần credit audio nhưng vẫn lọt lỗi TTS, còn lỗi lệch tỉ lệ 9:16/1:1 vẫn lọt vào node video. Chấm VLM trên mọi đầu ra vừa chậm vừa đắt; thay vào đó, ta chặn sớm bằng quy tắc tất định ở 0 credit trước khi render.",
    sec2Eye: "02 / Bảng tiêu chí sẵn sàng xuất bản",
    sec2Title: "Bảng Kiểm Nhị Phân Phân Rã (5 Trục, 15 Tiêu Chí)",
    sec2Desc: "Chấm thang 1–10 dễ bị thiên lệch độ dài và trôi điểm giữa người chấm. Ta rã khả năng xuất bản thành các câu hỏi ĐẠT/LỖI nguyên tử chia thành lỗi chặn cứng (Hard-Fail) và lỗi chất lượng mềm (Soft-Fail), neo thẳng vào các lỗi thật ở Day 2.",
    sec3Eye: "03 / Kiểm chứng và hiệu chuẩn thống kê",
    sec3Title: "Chứng Minh Hệ Thống Eval Dự Đoán Đúng Video Sẵn Sàng Xuất Bản",
    sec3Desc: "Coi giám khảo tự động như bộ phân loại lỗi nhị phân (FAIL = lớp dương tính). Không giám khảo nào được vào CI/CD nếu chưa vượt ngưỡng Cohen's kappa >= 0.65, Precision >= 0.85 và Recall >= 0.80 trên tập chuẩn Gold Set, kết hợp hiệu chỉnh Rogan-Gladen và Paired Bootstrap.",
    sec4Eye: "04 / Khép kín vòng cải tiến",
    sec4Title: "Biến Lỗi Đánh Giá Thành Bản Vá Cụ Thể Cho Agent Harness",
    sec4Desc: "Một điểm tổng duy nhất không chỉ ra kỹ sư cần sửa gì. Mọi tiêu chí trượt đều phát ra mã lỗi định kiểu trỏ về đúng 1 trong 5 tầng của Agent Harness, đồng thời chống học vẹt điểm số bằng chốt giữ tập ẩn (Holdout Ratchet) hàng tháng.",
    sec5Eye: "05 / Bộ eval harness Python tái lập được",
    sec5Title: "Mã Tham Chiếu Thuần Python Không Thư Viện Ngoài",
    sec5Desc: "Toàn bộ hàm Cohen's Kappa, hiệu chỉnh Rogan-Gladen, Wilson 95% CI, Paired Bootstrap, pass@k / pass^k và phễu Tier 0–2 đều đã cài đặt và kiểm chứng bằng pytest.",
    synthNote: "Ghi chú minh bạch: Số liệu hiệu chuẩn N=120 bên dưới đến từ bộ chuẩn tổng hợp có hạt giống cố định (seed=20261223) được neo trên thông số thực nghiệm Day 2 của Vita Dream (đơn giá credit, lệch tỉ lệ, logo UUID thiếu nhãn, vòng lặp TTS) nhằm chứng minh đầy đủ phép toán mà không giả mạo dữ liệu production.",
    simTitle: "Bộ Mô Phỏng Hiệu Chuẩn & CPPA Trực Tiếp",
    simDesc: "Kéo chỉnh độ nhạy, độ đặc hiệu giám khảo, tỷ lệ lỗi thực tế và giới hạn vòng lặp tự hậu kiểm để quan sát hiệu chỉnh Rogan-Gladen, trạng thái cổng Kappa và chi phí trên mỗi video xuất bản được (CPPA).",
    filterAll: "Tất cả tiêu chí",
    filterHard: "Chặn cứng (Hard-Fail)",
    filterSoft: "Chất lượng (Soft-Fail)",
    thCode: "Mã",
    thAxis: "Trục",
    thCheck: "Kiểm tra nhị phân nguyên tử",
    thTier: "Tầng",
    thSeverity: "Mức độ",
    thEvidence: "Neo thực nghiệm Day 2",
    thSlice: "Lát cắt phân tầng",
    thN: "N",
    thKappa: "Cohen's k",
    thPrec: "Precision",
    thRec: "Recall",
    thGate: "Cổng",
    thFailCode: "Mã lỗi",
    thCount: "Số ca",
    thLayer: "Tầng Harness chịu trách nhiệm",
    thFix: "Bản vá kỹ thuật cụ thể",
    oneLiner: "Designed a 4-tier fail-fast eval funnel + calibrated VLM judge (Cohen's k=0.87, Rogan-Gladen prevalence correction, Paired Bootstrap & Slice Gates) grounded in Day 2 Vita Dream telemetry; on the N=120 benchmark, funnel gating cuts eval cost by 35.8% and node-level failure attribution reduces Cost-to-Publishable-Asset (CPPA) by 74.7%."
  }
};

window.DAY3_TIERS = [
  {
    id: "t0",
    cost: "0 cr | < 50 ms",
    name: { en: "Tier 0: Deterministic Pre-Render & Asset Gates", vi: "Tầng 0: Cổng Tất Định Trước Khi Render" },
    summary: {
      en: "Blocks schema, brand-kit, compliance, and audio/safe-zone contract violations BEFORE dispatching 1,000-credit Veo/Seedance video renders.",
      vi: "Chặn lỗi hợp đồng tỉ lệ khung hình, bộ nhận diện thương hiệu, tuyên bố quảng cáo cấm và vùng an toàn TRƯỚC KHI đốt 1.000 cr render video."
    },
    bullets: {
      en: [
        "DAG Contract Assertion: verifies VideoNode.aspect_ratio == FirstFrameNode.aspect_ratio (catches Day 2 SOLA LAB 9:16 vs 1:1 bug).",
        "Brand Kit Metadata Gate: rejects untagged UUID logos without light_bg/dark_bg contrast >= 4.5:1 or mismatched Lexend/VSF font bindings.",
        "Regulatory Claim Linter: regex + policy dictionary flags illegal medical/cosmetic cure claims before TTS synthesis.",
        "FFmpeg & Safe-Area Check: enforces -14 +/- 1.5 LUFS loudness and TikTok/Reels HUD safe-zone overlap <= 2%."
      ],
      vi: [
        "Kiểm tra hợp đồng DAG: bắt buộc tỉ lệ VideoNode khớp khung hình đầu (bắt lỗi SOLA LAB 9:16 vs 1:1 ở Day 2).",
        "Cổng dữ liệu Brand Kit: từ chối logo UUID trần thiếu nhãn nền sáng/tối hoặc độ tương phản < 4.5:1.",
        "Bộ lọc pháp lý quảng cáo: quét cụm từ cam kết chữa khỏi 100% / trị dứt điểm trước khi tổng hợp giọng đọc.",
        "Chuẩn hóa FFmpeg & vùng an toàn: kiểm tra âm lượng -14 +/- 1.5 LUFS và vùng che UI TikTok/Reels <= 2%."
      ]
    }
  },
  {
    id: "t1",
    cost: "~10 cr | < 5 s",
    name: { en: "Tier 1: Lightweight Multimodal Probes", vi: "Tầng 1: Đầu Dò Đa Phương Thức Nhẹ" },
    summary: {
      en: "Fast, specialized models run on 3-5 extracted keyframes and the audio track to catch sensory defects that text-only checks miss.",
      vi: "Chạy các mô hình chuyên biệt gọn nhẹ trên 3–5 khung hình khóa và kênh âm thanh để bắt lỗi cảm quan mà kiểm tra văn bản bỏ sót."
    },
    bullets: {
      en: [
        "STT Back-Transcription + WER: transcribes TTS with Scribe v2; flags stage-direction prompt leaks and WER > 0.12 (catches Day 2 P2 'nang dong' -> 'nang doc' drift).",
        "Self-QC Retry Cap: hard-caps automated audio/image retries at 2 attempts instead of uncapped loops (eliminates 35.8x credit spikes).",
        "Product Identity Lock (SigLIP + OCR): compares bottle/packaging embeddings across hook, hero, and end-card frames (threshold >= 0.82) plus brand-name OCR verification."
      ],
      vi: [
        "Chép lời ngược STT + WER: dùng Scribe v2 bắt lỗi đọc nhầm chỉ dẫn giọng và WER > 0.12 (bắt lỗi P2 Day 2 'năng động' -> 'nắng độc').",
        "Trần lặp tự hậu kiểm: chặn cứng tối đa 2 lần thử lại thay vì vòng lặp vô hạn (triệt tiêu mức đội chi phí 35,8 lần).",
        "Khóa nhận diện sản phẩm (SigLIP + OCR): đo độ tương đồng bao bì giữa khung mở đầu, cận cảnh và end-card (>= 0.82) kèm OCR tên thương hiệu."
      ]
    }
  },
  {
    id: "t2",
    cost: "~55 cr | < 18 s",
    name: { en: "Tier 2: Calibrated VLM-as-a-Judge", vi: "Tầng 2: Giám Khảo VLM Đã Hiệu Chuẩn" },
    summary: {
      en: "Runs only on candidates surviving Tiers 0-1 (saving 35.8% eval cost). Evaluates creative, narrative, and temporal quality via decomposed binary checklists.",
      vi: "Chỉ chạy trên video vượt qua Tầng 0–1 (tiết kiệm 35,8% chi phí eval). Đánh giá chất lượng sáng tạo, nhịp kể chuyện và độ mượt khung hình bằng bảng kiểm nhị phân."
    },
    bullets: {
      en: [
        "Decomposed Binary Prompts: 15 atomic PASS/FAIL questions instead of vague 1-10 scores to neutralize verbosity and politeness bias.",
        "Position-Swap Pairwise Mode: for A/B prompt/model comparisons, runs (A,B) and (B,A) and marks ties on order-flip disagreements.",
        "Mandatory Evidence Grounding: judge must cite timestamp (e.g., 00:01.8) and failure code before outputting FAIL."
      ],
      vi: [
        "Prompt nhị phân phân rã: 15 câu ĐẠT/LỖI nguyên tử thay cho thang 1–10 mơ hồ để triệt tiêu thiên lệch độ dài.",
        "So sánh cặp đảo vị trí: khi so A/B giữa hai bản agent, chấm cả (A,B) và (B,A) để loại bỏ thiên lệch thứ tự.",
        "Bắt buộc trích mốc thời gian: giám khảo phải chỉ rõ giây xảy ra lỗi (vd 00:01.8) và mã lỗi trước khi chấm FAIL."
      ]
    }
  },
  {
    id: "t3",
    cost: "Human Anchor | Monthly",
    name: { en: "Tier 3: Human Calibration & Production Outcome Anchor", vi: "Tầng 3: Neo Hiệu Chuẩn Người Thật & Tín Hiệu Xuất Bản" },
    summary: {
      en: "Grounds automated scores against real Creative Director publish approvals and post-publish ad performance so the eval never drifts from business reality.",
      vi: "Neo chặt điểm tự động vào quyết định duyệt xuất bản của Giám đốc Sáng tạo và hiệu suất chạy quảng cáo thực tế để eval không trôi khỏi mục tiêu kinh doanh."
    },
    bullets: {
      en: [
        "Stratified Gold Set (N=120): 3 Creative Directors rate blind clips across 4 slices; Fleiss' kappa verifies human alignment before calibrating the VLM.",
        "Calibration Gate: requires Cohen's kappa >= 0.65, Precision >= 0.85, Recall >= 0.80, plus Rogan-Gladen correction for unbiased true publish-rate reporting.",
        "Production Feedback Loop: tracks Spearman rank correlation between eval scores, CD approval rate, and 3-second thumbstop/hold rate; rotates 30% private holdout monthly."
      ],
      vi: [
        "Tập chuẩn Gold Set phân tầng (N=120): 3 Giám đốc Sáng tạo chấm mù trên 4 lát cắt; đo Fleiss' kappa trước khi hiệu chuẩn VLM.",
        "Cổng hiệu chuẩn bắt buộc: yêu cầu Cohen's kappa >= 0.65, Precision >= 0.85, Recall >= 0.80 kèm hiệu chỉnh Rogan-Gladen.",
        "Vòng phản hồi sản xuất: theo dõi tương quan hạng Spearman giữa điểm eval với tỷ lệ duyệt xuất bản và tỷ lệ giữ chân 3 giây đầu; xoay vòng 30% tập ẩn hàng tháng."
      ]
    }
  }
];

window.DAY3_RUBRIC = [
  { code: "T0_ASPECT_CONTRACT", axis: "Brand & Spec", check: "Video aspect ratio strictly matches first-frame keyframe and target channel spec.", tier: "Tier 0", severity: "HARD", evidence: "Day 2 SOLA LAB JSON: 9:16 video node wired to 1:1 image-2" },
  { code: "T0_BRAND_ASSET_META", axis: "Brand & Spec", check: "Approved logo variant matches background luminance (contrast >= 4.5:1); brand font bound.", tier: "Tier 0", severity: "HARD", evidence: "Day 2 /assets: 13/15 UUID logos untagged; Lexend mislabeled heading" },
  { code: "T0_COMPLIANCE_CLAIM", axis: "Compliance", check: "Zero prohibited medical/cosmetic cure claims or unverified superlatives in script/captions.", tier: "Tier 0", severity: "HARD", evidence: "Day 2 P3: cosmetic claim soft-warned, not hard-gated before render" },
  { code: "T0_SAFE_ZONE_AUDIO", axis: "Publish Spec", check: "Audio loudness within -14 +/- 1.5 LUFS and captions/CTA clear of TikTok/Reels HUD masks.", tier: "Tier 0", severity: "HARD", evidence: "Day 2 Sandbox render.mjs lacked automated safe-zone validator" },
  { code: "T0_AI_DISCLOSURE", axis: "Compliance", check: "Visible AI disclosure + C2PA machine-readable provenance present when policy requires.", tier: "Tier 0", severity: "HARD", evidence: "Day 2 Download Settings: visual label only, no C2PA metadata" },
  { code: "T1_TTS_PROMPT_LEAK", axis: "Audio & Copy", check: "Zero spoken stage directions in audio; STT back-transcription WER <= 0.12.", tier: "Tier 1", severity: "HARD", evidence: "Day 2 P2: TTS read tone instructions aloud + 35.8x retry loop" },
  { code: "T1_PRODUCT_DRIFT", axis: "Brand & Spec", check: "Product packaging SigLIP similarity >= 0.82 across hook/hero/end-card; brand OCR exact.", tier: "Tier 1", severity: "HARD", evidence: "Day 2 I2V keyframe drift across multi-shot skincare clips" },
  { code: "T1_RETRY_BUDGET", axis: "Economics", check: "Node self-QC retries <= 2 and total orchestration overhead <= 25% of media spend.", tier: "Tier 1", severity: "SOFT", evidence: "Day 2 Analytics: Claude orchestration took 27.1% of total credits" },
  { code: "T2_BRAND_FIDELITY", axis: "Brand & Spec", check: "Color palette, typography hierarchy, and tone of voice align with active Brand Playbook.", tier: "Tier 2", severity: "HARD", evidence: "Day 2: 13,298-char guidelines.md re-read monolithically" },
  { code: "T2_HOOK_RETENTION", axis: "Creative Hook", check: "First 0-3s establishes clear visual hook, subject focal point, and value proposition.", tier: "Tier 2", severity: "SOFT", evidence: "Core predictor of paid-social 3s thumbstop & publish approval" },
  { code: "T2_TEMPORAL_ARTIFACT", axis: "Visual Craft", check: "No severe morphing, flickering, warped hands/bottles, or unreadable gibberish text.", tier: "Tier 2", severity: "HARD", evidence: "Primary Creative Director rejection reason in I2V generation" },
  { code: "T2_AV_SYNC", axis: "Audio & Copy", check: "Voiceover pacing, lip-sync, music ducking, and scene cuts align without jarring gaps.", tier: "Tier 2", severity: "SOFT", evidence: "Day 2 audio clips lacked 'Send to Dream' timeline feedback loop" },
  { code: "T2_CTA_CLARITY", axis: "Creative Hook", check: "End-card holds >= 1.5s with legible offer, logo lockup, and single clear call-to-action.", tier: "Tier 2", severity: "SOFT", evidence: "Brand ad publish checklist for conversion campaigns" },
  { code: "T2_MEMORY_PRECEDENCE", axis: "Governance", check: "Current user brief overrides stale personal memory without silent layout hijacking.", tier: "Tier 2", severity: "HARD", evidence: "Day 2 P4 & Luxury Sunscreen: implicit personal memory altered bottle layout" },
  { code: "T3_CD_PUBLISH_SIGN", axis: "Human Anchor", check: "Blind Creative Director verdict: 'Ready to publish as-is' vs 'Needs edit / Reject'.", tier: "Tier 3", severity: "HARD", evidence: "Ground-truth calibration label for kappa, Precision/Recall, and Spearman rho" }
];

window.DAY3_FALLBACK_RESULTS = {
  metadata: {
    benchmark_type: "Synthetic calibration benchmark grounded in Day 2 Vita Dream telemetry",
    n_items: 120,
    seed: 20261223,
    positive_class: "FAIL"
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
    calibration_gate_passed: true
  },
  funnel_economics: {
    tier_stops: {
      "Tier 0 (Deterministic)": 32,
      "PASS (Publish-Ready)": 63,
      "Tier 1 (Multimodal Probes)": 13,
      "Tier 2 (Calibrated VLM)": 12
    },
    funnel_eval_credits: 5005.0,
    naive_full_vlm_credits: 7800.0,
    eval_cost_savings_pct: 35.8
  },
  slice_gates: [
    { slice: "skincare_9x16_hook", n: 30, kappa: 0.8, precision: 0.8667, recall: 0.9286, gate_pass: true },
    { slice: "luxury_dark_bg_logo", n: 30, kappa: 0.8611, precision: 0.9167, recall: 0.9167, gate_pass: true },
    { slice: "promo_compliance_copy", n: 30, kappa: 0.9333, precision: 1.0, recall: 0.9375, gate_pass: true },
    { slice: "tts_vietnamese_voiceover", n: 30, kappa: 0.8667, precision: 1.0, recall: 0.8824, gate_pass: true }
  ],
  attribution: [
    { code: "T0_COMPLIANCE_CLAIM", count: 15, layer: "Guardrails & Prompt Brief", fix: "Run deterministic legal/advertising claim linter on script + CTA before TTS/video synthesis." },
    { code: "T1_TTS_PROMPT_LEAK", count: 11, layer: "Model Routing & Self-QC Cap", fix: "Strip stage-direction brackets before TTS, cap self-QC retries at 2, and flag WER > 0.12 for prompt rewrite." },
    { code: "T0_BRAND_ASSET_META", count: 11, layer: "Context / Brand Kit", fix: "Require typed logo variant metadata (light_bg / dark_bg / monochrome) and reject untagged UUID assets." },
    { code: "T2_HOOK_RETENTION", count: 8, layer: "Prompt / Creative Brief", fix: "Require 0-3s visual pattern-interrupt + clear product reveal in storyboard node before rendering." },
    { code: "T0_ASPECT_CONTRACT", count: 6, layer: "Orchestrator / DAG Compiler", fix: "Enforce strict schema assertion: VideoNode.aspect_ratio == FirstFrameNode.aspect_ratio before dispatch." },
    { code: "T2_TEMPORAL_ARTIFACT", count: 3, layer: "Model Routing / Motion Budget", fix: "Lower camera motion amplitude or route hand/bottle close-ups to higher-consistency I2V tier." },
    { code: "T2_BRAND_FIDELITY", count: 2, layer: "Context / Playbook Injection", fix: "Split monolithic 13k-char guidelines.md into scoped brand constraints injected per node role." },
    { code: "T1_PRODUCT_DRIFT", count: 2, layer: "Model Routing / Keyframe Lock", fix: "Increase reference image weight or switch I2V backend when SigLIP product similarity drops below 0.82." }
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
      v2_pass_hat_3: 0.4667
    }
  }
};
