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

export interface TierInfo {
  id: string;
  step: string;
  title: string;
  cost: string;
  stoppedKey: string;
  isPass?: boolean;
  summary: string;
  bullets: string[];
}

export interface RubricRow {
  code: string;
  criterion: string;
  tier: string;
  severity: "HARD" | "SOFT";
  evidence: string;
}

export const FALLBACK_REPORT: EvalReport = {
  metadata: {
    benchmark_type: "Bộ chuẩn tổng hợp neo theo số liệu thực nghiệm Vita Dream Day 2",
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
    { code: "T0_COMPLIANCE_CLAIM", count: 15, layer: "Kiểm duyệt", fix: "Quét câu quảng cáo cấm trước khi tạo giọng đọc." },
    { code: "T1_TTS_PROMPT_LEAK", count: 11, layer: "Âm thanh", fix: "Cắt bỏ chỉ dẫn giọng trong ngoặc và chặn tối đa 2 lần thử lại." },
    { code: "T0_BRAND_ASSET_META", count: 11, layer: "Kho tài sản", fix: "Bắt buộc gắn nhãn nền sáng/tối cho mọi logo." },
    { code: "T2_HOOK_RETENTION", count: 8, layer: "Kịch bản", fix: "Ép có điểm nhấn thị giác và hiện sản phẩm trong 3 giây đầu." },
    { code: "T0_ASPECT_CONTRACT", count: 6, layer: "Điều phối", fix: "Khóa tỉ lệ khung hình đầu khớp tỉ lệ video trước khi xuất." },
    { code: "T2_TEMPORAL_ARTIFACT", count: 3, layer: "Chọn mô hình", fix: "Giảm biên độ chuyển động camera hoặc nâng cấp mô hình quay cận." },
    { code: "T2_BRAND_FIDELITY", count: 2, layer: "Hướng dẫn", fix: "Tách cẩm nang 13.000 ký tự thành quy tắc ngắn theo từng bước." },
    { code: "T1_PRODUCT_DRIFT", count: 2, layer: "Chọn mô hình", fix: "Tăng trọng số ảnh mẫu khi độ khớp bao bì tụt dưới 0,82." },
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

export const SLICE_LABELS: Record<string, string> = {
  skincare_9x16_hook: "Mỹ phẩm dọc 9:16",
  luxury_dark_bg_logo: "Logo trên nền tối",
  promo_compliance_copy: "Câu chữ khuyến mãi",
  tts_vietnamese_voiceover: "Giọng đọc tiếng Việt",
};

export const ATTRIBUTION_VI: Record<string, { layer: string; fix: string }> = {
  T0_COMPLIANCE_CLAIM: {
    layer: "Kiểm duyệt nội dung",
    fix: "Quét tự động câu quảng cáo cấm trước khi tạo giọng đọc và video.",
  },
  T1_TTS_PROMPT_LEAK: {
    layer: "Âm thanh và giới hạn lặp",
    fix: "Lọc bỏ chỉ dẫn giọng trong ngoặc; chặn cứng tối đa 2 lần thử lại.",
  },
  T0_BRAND_ASSET_META: {
    layer: "Kho nhận diện",
    fix: "Bắt buộc gắn nhãn nền sáng/tối và độ tương phản cho mọi logo.",
  },
  T2_HOOK_RETENTION: {
    layer: "Kịch bản mở đầu",
    fix: "Yêu cầu hiện rõ sản phẩm và thông điệp trong 3 giây đầu.",
  },
  T0_ASPECT_CONTRACT: {
    layer: "Điều phối luồng",
    fix: "Khóa tỉ lệ ảnh đầu phải khớp tỉ lệ video trước khi xuất bản.",
  },
  T2_TEMPORAL_ARTIFACT: {
    layer: "Chọn mô hình video",
    fix: "Giảm biên độ chuyển động camera hoặc nâng cấp mô hình quay cận cảnh.",
  },
  T2_BRAND_FIDELITY: {
    layer: "Hướng dẫn thương hiệu",
    fix: "Tách cẩm nang 13.000 ký tự thành quy tắc ngắn gọn theo từng bước.",
  },
  T1_PRODUCT_DRIFT: {
    layer: "Khóa ảnh sản phẩm",
    fix: "Tăng trọng số ảnh tham chiếu khi độ khớp bao bì tụt dưới 0,82.",
  },
};

export const FUNNEL_TIERS: TierInfo[] = [
  {
    id: "t0",
    step: "Tầng 0",
    title: "Kiểm tra quy tắc trước khi tạo video",
    cost: "0 credit · Dưới 50 ms",
    stoppedKey: "Tier 0 (Deterministic)",
    summary: "Chặn ngay lỗi kỹ thuật và pháp lý trước khi tốn 1.000 credit tạo video.",
    bullets: [
      "Khóa tỉ lệ ảnh đầu phải khớp hoàn toàn với tỉ lệ video đầu ra.",
      "Từ chối logo thiếu nhãn nền sáng/tối hoặc độ tương phản dưới 4,5:1.",
      "Quét câu cam kết chữa khỏi 100% và kiểm tra âm lượng chuẩn -14 LUFS.",
    ],
  },
  {
    id: "t1",
    step: "Tầng 1",
    title: "Đo kiểm âm thanh và sản phẩm nhẹ",
    cost: "~10 credit · Dưới 5 giây",
    stoppedKey: "Tier 1 (Multimodal Probes)",
    summary: "Dùng mô hình nhỏ bắt lỗi đọc nhầm và biến dạng bao bì giữa các cảnh.",
    bullets: [
      "Chép lời ngược để phát hiện rò rỉ chỉ dẫn giọng và sai dấu tiếng Việt.",
      "Giới hạn tự sửa tối đa 2 vòng thay vì lặp vô hạn gây tốn gấp 35,8 lần.",
      "So sánh độ giống nhau của bao bì sản phẩm xuyên suốt 3 khung hình chính.",
    ],
  },
  {
    id: "t2",
    step: "Tầng 2",
    title: "Chấm chất lượng sáng tạo bằng AI đã hiệu chuẩn",
    cost: "~55 credit · Dưới 18 giây",
    stoppedKey: "Tier 2 (Calibrated VLM)",
    summary: "Chỉ chạy trên video qua Tầng 0 và 1; chấm bằng bảng câu hỏi Đạt/Lỗi.",
    bullets: [
      "Dùng 15 câu hỏi Đạt/Lỗi rõ ràng thay cho thang điểm 1 đến 10 mơ hồ.",
      "Chấm đảo thứ tự khi so sánh hai phiên bản để loại bỏ thiên lệch vị trí.",
      "Bắt buộc chỉ rõ giây xảy ra lỗi trước khi đánh trượt video.",
    ],
  },
  {
    id: "t3",
    step: "Tầng 3",
    title: "Đối chiếu người thật và kết quả đăng thật",
    cost: "Định kỳ hàng tháng",
    stoppedKey: "PASS (Publish-Ready)",
    isPass: true,
    summary: "Giữ thước đo tự động luôn bám sát mắt nhìn của Giám đốc Sáng tạo.",
    bullets: [
      "3 Giám đốc Sáng tạo chấm mù 120 video mẫu chia đều theo 4 nhóm chủ đề.",
      "Chỉ dùng giám khảo AI khi đạt đồng thuận κ ≥ 0,60, chuẩn xác ≥ 80%.",
      "Xoay vòng 30% mẫu kiểm tra ẩn mỗi tháng để tránh học vẹt điểm số.",
    ],
  },
];

export const RUBRIC_ROWS: RubricRow[] = [
  { code: "R01", criterion: "Tỉ lệ video khớp tuyệt đối với khung hình đầu và chuẩn kênh.", tier: "Tầng 0", severity: "HARD", evidence: "Day 2 SOLA LAB: video 9:16 nối nhầm ảnh 1:1" },
  { code: "R02", criterion: "Logo đúng biến thể nền sáng/tối, độ tương phản từ 4,5:1 trở lên.", tier: "Tầng 0", severity: "HARD", evidence: "Day 2: 13/15 logo thiếu nhãn nền sáng/tối" },
  { code: "R03", criterion: "Không có lời cam kết chữa khỏi 100% hay vi phạm luật quảng cáo.", tier: "Tầng 0", severity: "HARD", evidence: "Day 2 P3: câu vi phạm mới chỉ cảnh báo nhẹ" },
  { code: "R04", criterion: "Âm lượng đạt -14 ± 1,5 LUFS; chữ không bị giao diện mạng xã hội che.", tier: "Tầng 0", severity: "HARD", evidence: "Day 2: thiếu bước kiểm tra vùng an toàn tự động" },
  { code: "R05", criterion: "Có nhãn minh bạch nội dung AI kèm dữ liệu nguồn gốc máy đọc.", tier: "Tầng 0", severity: "HARD", evidence: "Day 2: mới có nhãn hình, chưa có chuẩn C2PA" },
  { code: "R06", criterion: "Không đọc nhầm chỉ dẫn giọng; tỉ lệ sai từ chép lời ngược ≤ 12%.", tier: "Tầng 1", severity: "HARD", evidence: "Day 2 P2: đọc sai 'năng động' thành 'nắng độc'" },
  { code: "R07", criterion: "Bao bì sản phẩm giữ nguyên hình dáng và tên hiệu xuyên suốt cảnh.", tier: "Tầng 1", severity: "HARD", evidence: "Lỗi thường gặp khi nối nhiều cảnh video AI" },
  { code: "R08", criterion: "Số vòng tự hậu kiểm tối đa 2 lần; phí điều phối ≤ 25% chi phí.", tier: "Tầng 1", severity: "SOFT", evidence: "Day 2: riêng phí điều phối chiếm 27,1% tổng credit" },
  { code: "R09", criterion: "Màu sắc, kiểu chữ và giọng văn đúng hướng dẫn thương hiệu.", tier: "Tầng 2", severity: "HARD", evidence: "Day 2: tài liệu 13.000 ký tự bị đọc lại nguyên khối" },
  { code: "R10", criterion: "3 giây đầu rõ chủ thể, tạo điểm dừng và nêu lợi ích chính.", tier: "Tầng 2", severity: "SOFT", evidence: "Quyết định trực tiếp tỷ lệ người xem dừng lại" },
  { code: "R11", criterion: "Không méo tay, méo chai, nhấp nháy khung hình hay chữ rác.", tier: "Tầng 2", severity: "HARD", evidence: "Lý do từ chối hàng đầu của đội sáng tạo" },
  { code: "R12", criterion: "Nhịp lời đọc, khẩu hình và nhạc nền ăn khớp tự nhiên.", tier: "Tầng 2", severity: "SOFT", evidence: "Day 2: clip âm thanh thiếu nút gửi góp ý theo giây" },
  { code: "R13", criterion: "Cảnh kết giữ ít nhất 1,5 giây, rõ logo, ưu đãi và nút kêu gọi.", tier: "Tầng 2", severity: "SOFT", evidence: "Danh sách kiểm tra bắt buộc cho quảng cáo chuyển đổi" },
  { code: "R14", criterion: "Yêu cầu hiện tại luôn ghi đè ghi nhớ cá nhân cũ của người dùng.", tier: "Tầng 2", severity: "HARD", evidence: "Day 2 P4: ghi nhớ cũ tự ý đổi bố cục sản phẩm" },
  { code: "R15", criterion: "Giám đốc Sáng tạo duyệt đăng ngay không cần chỉnh sửa lại.", tier: "Tầng 3", severity: "HARD", evidence: "Nhãn gốc dùng để hiệu chuẩn toàn hệ thống" },
];

export const SUBMISSION_ONE_LINER =
  "Thiết kế hệ thống đánh giá 4 tầng chặn lỗi sớm + giám khảo AI hiệu chuẩn (Cohen's κ = 0,87, hiệu chỉnh Rogan-Gladen, Paired Bootstrap & cổng theo lát cắt) neo trên số liệu thực nghiệm Vita Dream Day 2; trên 120 mẫu chuẩn, phễu lọc giảm 35,8% chi phí đánh giá và cơ chế quy lỗi theo từng tầng giúp giảm 74,7% chi phí trên mỗi video đạt chuẩn xuất bản.";

export function formatVnNumber(val: number, digits = 0): string {
  return val.toLocaleString("vi-VN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}
