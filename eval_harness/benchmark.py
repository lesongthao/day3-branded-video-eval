"""Sinh tập chuẩn hiệu chuẩn tổng hợp (N = 120 clip) neo trên số liệu Day 2 của Vita Dream.

Lưu ý minh bạch: Đây là tập dữ liệu mô phỏng có hạt giống cố định (synthetic benchmark)
dùng để chứng minh toán học của hệ thống hiệu chuẩn, cổng thống kê và quy nguyên nhân lỗi;
không giả mạo dữ liệu sản xuất thực tế.
"""

from __future__ import annotations

import random

from eval_harness.gates import VideoCandidate

SLICES: tuple[str, ...] = (
    "skincare_9x16_hook",
    "luxury_dark_bg_logo",
    "promo_compliance_copy",
    "tts_vietnamese_voiceover",
)


def _sample_publish_ready(idx: int, slice_tag: str, rng: random.Random) -> VideoCandidate:
    """Tạo mẫu đạt chuẩn xuất bản (có nhiễu nhỏ để phản ánh tỷ lệ báo động giả thực tế)."""
    # ~6% false positive tự nhiên ở Tier 1/2 để kiểm tra độ đặc hiệu thực tế của giám khảo
    fp_noise = rng.random() < 0.06
    return VideoCandidate(
        item_id=f"VID-{idx:03d}",
        slice_tag=slice_tag,
        target_aspect="9:16",
        first_frame_aspect="9:16",
        logo_variant_tagged=True,
        logo_contrast_ratio=round(rng.uniform(5.2, 11.4), 2),
        script_text="Dưỡng ẩm dịu nhẹ chuẩn da liễu cho làn da rạng rỡ mỗi sáng.",
        lufs_integrated=round(rng.uniform(-14.8, -13.3), 2),
        safe_zone_violation_pct=round(rng.uniform(0.0, 1.2), 2),
        stt_wer=round(rng.uniform(0.01, 0.08), 3),
        tts_stage_leak=False,
        product_siglip_sim=round(rng.uniform(0.86, 0.96), 3),
        ocr_brand_match=True,
        vlm_brand_fidelity=not (fp_noise and rng.random() < 0.5),
        vlm_hook_0_3s=not (fp_noise and rng.random() >= 0.5),
        vlm_temporal_continuity=True,
        vlm_av_sync=True,
        human_publish_ready=True,
        credits_spent_v1=round(rng.uniform(1480.0, 1890.0), 1),
        credits_spent_v2=round(rng.uniform(1120.0, 1340.0), 1),
    )


def _apply_defect_mode(
    cand_kwargs: dict[str, object],
    mode: str,
    fn_slip: bool,
    rng: random.Random,
) -> None:
    """Áp dụng chế độ lỗi cụ thể lên bản ghi ứng viên theo nhóm lỗi Day 2."""
    if mode == "aspect":
        cand_kwargs["first_frame_aspect"] = "1:1"
        cand_kwargs["credits_spent_v2"] = 12.0
    elif mode == "logo":
        cand_kwargs["logo_variant_tagged"] = False
        cand_kwargs["logo_contrast_ratio"] = round(rng.uniform(1.4, 3.1), 2)
        cand_kwargs["credits_spent_v2"] = 15.0
    elif mode == "claim":
        cand_kwargs["script_text"] = "Tinh chất trị dứt điểm nám chỉ sau 3 ngày, chữa khỏi 100%."
        cand_kwargs["credits_spent_v2"] = 10.0
    elif mode == "tts_leak":
        cand_kwargs["tts_stage_leak"] = not fn_slip
        cand_kwargs["stt_wer"] = 0.09 if fn_slip else round(rng.uniform(0.16, 0.34), 3)
        cand_kwargs["credits_spent_v1"] = round(rng.uniform(1950.0, 2680.0), 1)
        cand_kwargs["credits_spent_v2"] = round(rng.uniform(180.0, 320.0), 1)
    elif mode == "product_drift":
        cand_kwargs["product_siglip_sim"] = 0.84 if fn_slip else round(rng.uniform(0.58, 0.78), 3)
        cand_kwargs["ocr_brand_match"] = fn_slip
    elif mode == "hook":
        cand_kwargs["vlm_hook_0_3s"] = fn_slip
    elif mode == "temporal":
        cand_kwargs["vlm_temporal_continuity"] = fn_slip


def _sample_defective(idx: int, slice_tag: str, rng: random.Random) -> VideoCandidate:
    """Tạo mẫu lỗi thực sự gắn với các nhóm lỗi quan sát được ở Vita Dream Day 2."""
    fn_slip = rng.random() < 0.10
    mode = rng.choices(
        ["aspect", "logo", "claim", "tts_leak", "product_drift", "hook", "temporal"],
        weights=[15, 16, 12, 18, 15, 13, 11],
        k=1,
    )[0]
    if slice_tag == "luxury_dark_bg_logo" and rng.random() < 0.55:
        mode = "logo"
    elif slice_tag == "promo_compliance_copy" and rng.random() < 0.55:
        mode = "claim"
    elif slice_tag == "tts_vietnamese_voiceover" and rng.random() < 0.55:
        mode = "tts_leak"

    cand_kwargs: dict[str, object] = {
        "item_id": f"VID-{idx:03d}",
        "slice_tag": slice_tag,
        "target_aspect": "9:16",
        "first_frame_aspect": "9:16",
        "logo_variant_tagged": True,
        "logo_contrast_ratio": round(rng.uniform(5.0, 9.5), 2),
        "script_text": "Làn da mịn màng tươi tắn suốt cả ngày dài năng động.",
        "lufs_integrated": round(rng.uniform(-14.6, -13.4), 2),
        "safe_zone_violation_pct": round(rng.uniform(0.1, 1.3), 2),
        "stt_wer": round(rng.uniform(0.02, 0.09), 3),
        "tts_stage_leak": False,
        "product_siglip_sim": round(rng.uniform(0.85, 0.94), 3),
        "ocr_brand_match": True,
        "vlm_brand_fidelity": True,
        "vlm_hook_0_3s": True,
        "vlm_temporal_continuity": True,
        "vlm_av_sync": True,
        "human_publish_ready": False,
        "credits_spent_v1": round(rng.uniform(1650.0, 2450.0), 1),
        "credits_spent_v2": round(rng.uniform(50.0, 1280.0), 1),
    }
    _apply_defect_mode(cand_kwargs, mode, fn_slip, rng)
    return VideoCandidate(**cand_kwargs)  # type: ignore[arg-type]


def build_calibration_dataset(n_items: int = 120, seed: int = 20261223) -> list[VideoCandidate]:
    """Tạo bộ dữ liệu đối chứng N mẫu phân tầng đều theo 4 lát cắt thương hiệu."""
    rng = random.Random(seed)
    items: list[VideoCandidate] = []
    for idx in range(1, n_items + 1):
        slice_tag = SLICES[(idx - 1) % len(SLICES)]
        # Tỷ lệ nền ~55% đạt chuẩn xuất bản, ~45% có lỗi thật cần chặn
        is_ready = rng.random() < 0.55
        if is_ready:
            items.append(_sample_publish_ready(idx, slice_tag, rng))
        else:
            items.append(_sample_defective(idx, slice_tag, rng))
    return items
