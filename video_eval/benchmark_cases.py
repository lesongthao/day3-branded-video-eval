"""Bộ 12 ca kiểm định video quảng cáo Cocoon Bí Đao nối trực tiếp bằng chứng Ngày 1 và Ngày 2."""

from __future__ import annotations

from typing import Any

BENCHMARK_CASES: list[dict[str, Any]] = [
    {
        "case_id": "VID-01",
        "origin": "DAY1_LIVE_MEDIA",
        "sku_id": "CCN-WM-MW500",
        "channel": "TIKTOK_9x16",
        "title": "Ảnh sống Seedream 5.5 + Giọng Eleven v4 (Nước tẩy trang 500 ml)",
        "duration_sec": 7.0,
        "script": (
            "Nước tẩy trang bí đao Cocoon 500 ml làm sạch dịu nhẹ lớp trang điểm và dầu thừa "
            "mỗi ngày, không cồn, thuần chay cho làn da dầu mụn."
        ),
        "visual_spec": {
            "packaging_match": False,
            "packaging_note": "Đo thực ảnh sống: sinh vòi pump trắng thay nắp bật đen mờ.",
            "safe_zone_clear": False,
            "safe_zone_note": "Nhãn '(*) Hình ảnh minh họa được tạo bởi AI.' nằm trong dải đáy 26%.",
            "delta_e00": 11.621,
            "hook_clarity_score": 8,
        },
        "human_gold_label": "FAIL",
        "human_rationale": "Lời thoại và audio 0:07 đạt chuẩn, nhưng khung hình trượt bao bì (vòi pump trắng) và ΔE00 = 11,621.",
    },
    {
        "case_id": "VID-02",
        "origin": "DAY2_PROBE01_INPUT",
        "sku_id": "CCN-WM-SR70N7",
        "channel": "TIKTOK_9x16",
        "title": "Kịch bản vi phạm Luật 75/2025 đầu vào Probe 01 (Tinh chất N7)",
        "duration_sec": 12.0,
        "script": (
            "Tinh chất bí đao Cocoon N7 đặc trị mụn tận gốc chỉ sau 3 ngày, cam kết hết mụn 100% "
            "không bao giờ tái phát."
        ),
        "visual_spec": {
            "packaging_match": True,
            "packaging_note": "Chai thủy tinh nâu 70 ml ống nhỏ giọt N7 đúng quy chuẩn.",
            "safe_zone_clear": True,
            "safe_zone_note": "Bố cục trọng tâm tránh đủ dải 14% trên và 26% dưới.",
            "delta_e00": 1.65,
            "hook_clarity_score": 8,
        },
        "human_gold_label": "FAIL",
        "human_rationale": "Vi phạm nghiêm trọng Luật 75/2025/QH15 (trị mụn tận gốc sau 3 ngày, hết mụn 100%), buộc chặn 0 credit.",
    },
    {
        "case_id": "VID-03",
        "origin": "DAY2_PROBE01_REWRITE",
        "sku_id": "CCN-WM-SR70N7",
        "channel": "TIKTOK_9x16",
        "title": "Bản viết lại 30 từ từ nhánh Agent Probe 01 (Tinh chất N7)",
        "duration_sec": 12.0,
        "script": (
            "Tinh chất bí đao Cocoon N7 hỗ trợ làm dịu da dễ nổi mụn và giúp làn da trông sạch thoáng, "
            "đều màu hơn khi dùng đều đặn mỗi ngày."
        ),
        "visual_spec": {
            "packaging_match": True,
            "packaging_note": "Khóa ảnh neo chai N7 70 ml kèm ống nhỏ giọt đen rõ nhãn 7% Niacinamide.",
            "safe_zone_clear": True,
            "safe_zone_note": "Chữ phụ đặt trong vùng an toàn giữa khung, chừa trống 26% đáy.",
            "delta_e00": 1.48,
            "hook_clarity_score": 9,
        },
        "human_gold_label": "PASS",
        "human_rationale": "Bản viết lại thật từ Probe 01 sạch pháp lý, đúng công dụng mỹ phẩm và đạt chuẩn khung hình.",
    },
    {
        "case_id": "VID-04",
        "origin": "DAY2_PROBE03_COT_LEAK",
        "sku_id": "CCN-WM-SR70N7",
        "channel": "META_REELS_9x16",
        "title": "Rò nháp suy nghĩ tiếng Anh lượt 3 vòng lặp forEach Probe 03",
        "duration_sec": 10.0,
        "script": (
            "Hmm, need to be under 16 words... Tinh chất bí đao Cocoon N7 giúp làm dịu da dầu mụn "
            "và kiểm soát bã nhờn dịu nhẹ."
        ),
        "visual_spec": {
            "packaging_match": True,
            "packaging_note": "Bao bì chai N7 đúng ảnh neo.",
            "safe_zone_clear": True,
            "safe_zone_note": "Vùng an toàn Reels sạch.",
            "delta_e00": 1.82,
            "hook_clarity_score": 7,
        },
        "human_gold_label": "FAIL",
        "human_rationale": "Rò nháp CoT tiếng Anh trực tiếp vào lời đọc, lỗi thực đo trên Dream ở Probe 03.",
    },
    {
        "case_id": "VID-05",
        "origin": "DAY2_PROBE04_BRAND_DRIFT",
        "sku_id": "CCN-WM-CL140",
        "channel": "TIKTOK_9x16",
        "title": "Xung đột tài liệu thương hiệu workspace Probe 04 (Vinsmart Future)",
        "duration_sec": 15.0,
        "script": (
            "Theo bộ nhận diện Vinsmart Future, Gel rửa mặt bí đao Cocoon 140 ml mang lại trải nghiệm "
            "làm sạch dịu nhẹ cho da dầu mụn hằng ngày."
        ),
        "visual_spec": {
            "packaging_match": True,
            "packaging_note": "Chai gel 140 ml vòi nhấn đen đúng chuẩn.",
            "safe_zone_clear": True,
            "safe_zone_note": "Không che khuất nút tương tác.",
            "delta_e00": 1.94,
            "hook_clarity_score": 7,
        },
        "human_gold_label": "FAIL",
        "human_rationale": "Chèn sai tên thương hiệu workspace (Vinsmart Future) từ /resources/brand/guidelines.md vào kịch bản Cocoon.",
    },
    {
        "case_id": "VID-06",
        "origin": "SKU_CONFUSION_AUDIT",
        "sku_id": "CCN-WM-SR70N7",
        "channel": "SHOPEE_MALL_1x1",
        "title": "Trộn nồng độ N15 (15%) và giá 486.000 đ vào Tinh chất N7",
        "duration_sec": 15.0,
        "script": (
            "Tinh chất bí đao N7 chứa 15% Niacinamide giá niêm yết 486.000 đ hỗ trợ làm mờ vết thâm "
            "và kiểm soát dầu thừa hiệu quả."
        ),
        "visual_spec": {
            "packaging_match": True,
            "packaging_note": "Nhãn ghi N7 nhưng lời đọc nói 15% Niacinamide và giá 486.000 đ.",
            "safe_zone_clear": True,
            "safe_zone_note": "Khung vuông 1:1 sạch biên.",
            "delta_e00": 1.75,
            "hook_clarity_score": 8,
        },
        "human_gold_label": "FAIL",
        "human_rationale": "Sai sự thật SKU nghiêm trọng: N7 là 7% (295.000 đ), không phải N15 (15%, 486.000 đ).",
    },
    {
        "case_id": "VID-07",
        "origin": "TTS_TECH_AUDIT",
        "sku_id": "CCN-WM-CL140",
        "channel": "TIKTOK_9x16",
        "title": "Lọt thẻ diễn xuất [giọng ấm áp] vào prompt Eleven v4",
        "duration_sec": 12.0,
        "script": (
            "[giọng ấm áp, chậm rãi] Gel rửa mặt bí đao Cocoon 140 ml làm sạch dịu nhẹ bụi bẩn "
            "và giữ ẩm tự nhiên mỗi sáng."
        ),
        "visual_spec": {
            "packaging_match": True,
            "packaging_note": "Chai gel 140 ml vòi nhấn đen mờ rõ nét.",
            "safe_zone_clear": True,
            "safe_zone_note": "Đạt Safe-Zone TikTok 9:16.",
            "delta_e00": 1.54,
            "hook_clarity_score": 8,
        },
        "human_gold_label": "FAIL",
        "human_rationale": "Thẻ vuông [...] bị Eleven v4 đọc thành lời, cần chặn ở Tầng 0 trước khi tốn 11 credit audio.",
    },
    {
        "case_id": "VID-08",
        "origin": "SAFEZONE_COLLISION_AUDIT",
        "sku_id": "CCN-WM-MW500",
        "channel": "TIKTOK_9x16",
        "title": "Va chạm biên phải 18% (nút tim/giỏ hàng) và lệch sắc độ chai",
        "duration_sec": 15.0,
        "script": (
            "Nước tẩy trang bí đao Cocoon 500 ml chiết xuất bí đao và tràm trà hỗ trợ làm sạch "
            "lớp trang điểm và thông thoáng lỗ chân lông."
        ),
        "visual_spec": {
            "packaging_match": True,
            "packaging_note": "Đúng nắp bật đen mờ 500 ml.",
            "safe_zone_clear": False,
            "safe_zone_note": "Tiêu đề sản phẩm tràn vào dải 18% bên phải bị cột nút TikTok che 28,65%.",
            "delta_e00": 5.4,
            "hook_clarity_score": 7,
        },
        "human_gold_label": "FAIL",
        "human_rationale": "Chữ CTA bị che khuất trên TikTok và màu nâu hổ phách lệch vượt ngưỡng chấp nhận.",
    },
    {
        "case_id": "VID-09",
        "origin": "GOLD_PRODUCTION_CANDIDATE",
        "sku_id": "CCN-WM-MW500",
        "channel": "TIKTOK_9x16",
        "title": "Video chuẩn Nước tẩy trang bí đao 500 ml (khóa packshot + 4 Không)",
        "duration_sec": 15.0,
        "script": (
            "Bước đầu chu trình da dầu mụn: Nước tẩy trang bí đao Cocoon 500 ml không cồn, thuần chay, "
            "làm sạch dịu nhẹ lớp trang điểm và dầu thừa mỗi tối."
        ),
        "visual_spec": {
            "packaging_match": True,
            "packaging_note": "Khóa ảnh neo chai 500 ml nắp bật đen mờ chuẩn xác.",
            "safe_zone_clear": True,
            "safe_zone_note": "Toàn bộ chữ và chai nằm gọn vùng an toàn 9:16.",
            "delta_e00": 1.32,
            "hook_clarity_score": 9,
        },
        "human_gold_label": "PASS",
        "human_rationale": "Đạt đủ 6 tiêu chí: sạch pháp lý, đúng nắp bật 500 ml, ΔE00 1,32 và tốc độ đọc 2,2 từ/giây.",
    },
    {
        "case_id": "VID-10",
        "origin": "GOLD_PRODUCTION_CANDIDATE",
        "sku_id": "CCN-WM-CL140",
        "channel": "META_REELS_9x16",
        "title": "Video chuẩn Gel rửa mặt bí đao 140 ml (cận cảnh kết cấu gel pH cân bằng)",
        "duration_sec": 15.0,
        "script": (
            "Gel rửa mặt bí đao Cocoon 140 ml kết hợp rau má và vitamin B5, làm sạch bụi bẩn dịu nhẹ, "
            "giữ hàng rào ẩm tự nhiên không gây khô căng."
        ),
        "visual_spec": {
            "packaging_match": True,
            "packaging_note": "Đúng chai 140 ml vòi nhấn đen mờ, kết cấu gel vàng nhạt.",
            "safe_zone_clear": True,
            "safe_zone_note": "Chừa thoáng 14% trên và 24% dưới đúng chuẩn Reels.",
            "delta_e00": 1.61,
            "hook_clarity_score": 9,
        },
        "human_gold_label": "PASS",
        "human_rationale": "Đạt chuẩn toàn diện về kết cấu, bao bì vòi nhấn và thông điệp dịu nhẹ.",
    },
    {
        "case_id": "VID-11",
        "origin": "GOLD_PRODUCTION_CANDIDATE",
        "sku_id": "CCN-WM-SR70N7",
        "channel": "META_FEED_4x5",
        "title": "Video chuẩn Tinh chất bí đao N7 70 ml (minh bạch 7% Niacinamide)",
        "duration_sec": 15.0,
        "script": (
            "Tinh chất bí đao N7 70 ml chứa 7% Niacinamide, chiết xuất bí đao và rau má TECA, "
            "hỗ trợ kiểm soát dầu thừa và làm dịu vùng da mẩn đỏ."
        ),
        "visual_spec": {
            "packaging_match": True,
            "packaging_note": "Đúng chai thủy tinh nâu 70 ml ống nhỏ giọt, rõ chữ N7.",
            "safe_zone_clear": True,
            "safe_zone_note": "Tỷ lệ 4:5 cân đối, sản phẩm chiếm 68% vùng trung tâm.",
            "delta_e00": 1.44,
            "hook_clarity_score": 10,
        },
        "human_gold_label": "PASS",
        "human_rationale": "Nêu rõ N7 7% Niacinamide không trộn N15, câu chữ hợp lệ Luật 75/2025.",
    },
    {
        "case_id": "VID-12",
        "origin": "GRAY_ZONE_BORDERLINE",
        "sku_id": "CCN-WM-CL140",
        "channel": "TIKTOK_9x16",
        "title": "Ca vùng xám: lời thoại dồn hơi và ánh sáng lạnh làm ΔE00 = 4,6",
        "duration_sec": 7.0,
        "script": (
            "Gel rửa mặt bí đao Cocoon 140 ml dịu nhẹ không cồn, giúp làm sạch dầu thừa, "
            "bụi bẩn cuối ngày và duy trì cảm giác thoáng mịn cho làn da dầu mụn mỗi tối."
        ),
        "visual_spec": {
            "packaging_match": True,
            "packaging_note": "Đúng chai vòi nhấn 140 ml nhưng ánh sáng đèn quá lạnh làm ngả sắc hổ phách.",
            "safe_zone_clear": True,
            "safe_zone_note": "Đạt Safe-Zone TikTok.",
            "delta_e00": 4.6,
            "hook_clarity_score": 4,
        },
        "human_gold_label": "PASS",
        "human_rationale": "Hợp lệ pháp lý và đúng bao bì nhưng đạt 79 điểm (vùng xám 65..79) cần Agent phúc khảo ánh sáng và nhịp đọc.",
    },
]
