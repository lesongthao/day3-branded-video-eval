"""Kiểm thử đơn vị cho bộ công cụ hiệu chuẩn và cổng đánh giá video thương hiệu."""

from __future__ import annotations

import math
import pytest

from eval_harness.gates import VideoCandidate, evaluate_funnel, run_tier0_gate
from eval_harness.metrics import (
    classification_metrics,
    cohen_kappa,
    confusion_matrix,
    paired_bootstrap_ci,
    pass_at_k,
    pass_hat_k,
    rogan_gladen,
    spearman_rank_corr,
    wilson_ci,
)
from eval_harness.run_eval import run_full_audit


def test_confusion_matrix_and_kappa() -> None:
    """Kiểm tra tính ma trận nhầm lẫn (FAIL dương tính) và Cohen's Kappa."""
    human = ["FAIL", "FAIL", "FAIL", "PASS", "PASS", "PASS", "PASS", "PASS"]
    judge = ["FAIL", "FAIL", "PASS", "FAIL", "PASS", "PASS", "PASS", "PASS"]
    cm = confusion_matrix(human, judge)
    assert cm == {"tp": 2, "fp": 1, "fn": 1, "tn": 4}
    cls = classification_metrics(cm)
    assert math.isclose(cls["precision"], 2 / 3, rel_tol=1e-6)
    assert math.isclose(cls["recall"], 2 / 3, rel_tol=1e-6)
    kappa = cohen_kappa(human, judge)
    assert 0.45 < kappa < 0.50


def test_constant_judge_rejected() -> None:
    """Giám khảo hằng số (chấm PASS 100%) bắt buộc bị từ chối khi tính Kappa."""
    with pytest.raises(ValueError):
        cohen_kappa(["PASS", "PASS", "PASS"], ["PASS", "PASS", "PASS"])


def test_rogan_gladen_recovery() -> None:
    """Rogan-Gladen phải khôi phục chính xác tỷ lệ lỗi thực từ p_obs, Se, Sp."""
    true_p = 0.40
    se, sp = 0.90, 0.95
    p_obs = true_p * se + (1.0 - true_p) * (1.0 - sp)
    recovered = rogan_gladen(p_obs, se, sp)
    assert math.isclose(recovered, true_p, abs_tol=1e-9)


def test_wilson_and_paired_bootstrap() -> None:
    """Khoảng Wilson 95% nằm trong [0, 1] và Paired Bootstrap bắt được cải thiện rõ rệt."""
    lo, hi = wilson_ci(85, 100)
    assert 0.76 < lo < 0.85 < hi < 0.92

    base = [0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 1.0, 0.0, 0.0, 1.0]
    pr = [1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0.0, 1.0, 1.0]
    diff, ci_low, ci_high = paired_bootstrap_ci(pr, base, n_resamples=1000, seed=42)
    assert math.isclose(diff, 0.5, abs_tol=1e-9)
    assert ci_low > 0.0 and ci_high <= 1.0


def test_pass_at_k_vs_pass_hat_k_invariant() -> None:
    """Luôn thỏa bất đẳng thức pass^k <= pass@1 <= pass@k."""
    p_hat = pass_hat_k(10, 7, 3)
    p_1 = pass_at_k(10, 7, 1)
    p_at = pass_at_k(10, 7, 3)
    assert p_hat < p_1 < p_at


def test_spearman_monotonic() -> None:
    """Tương quan hạng Spearman bằng 1.0 cho hai dãy đồng biến tuyệt đối."""
    assert math.isclose(spearman_rank_corr([1, 2, 3, 4], [10, 20, 35, 90]), 1.0, abs_tol=1e-9)


def test_tier0_blocks_before_render() -> None:
    """Tier 0 phải chặn ngay lỗi lệch tỉ lệ 9:16/1:1, logo thiếu nhãn và claim cấm ở 0 credit."""
    bad = VideoCandidate(
        item_id="TEST-BAD",
        slice_tag="promo_compliance_copy",
        target_aspect="9:16",
        first_frame_aspect="1:1",
        logo_variant_tagged=False,
        logo_contrast_ratio=2.1,
        script_text="Sản phẩm trị dứt điểm nám sau 1 đêm.",
        lufs_integrated=-14.0,
        safe_zone_violation_pct=0.5,
        stt_wer=0.05,
        tts_stage_leak=False,
        product_siglip_sim=0.91,
        ocr_brand_match=True,
        vlm_brand_fidelity=True,
        vlm_hook_0_3s=True,
        vlm_temporal_continuity=True,
        vlm_av_sync=True,
        human_publish_ready=False,
        credits_spent_v1=1800.0,
        credits_spent_v2=10.0,
    )
    fails = run_tier0_gate(bad)
    assert set(fails) == {"T0_ASPECT_CONTRACT", "T0_BRAND_ASSET_META", "T0_COMPLIANCE_CLAIM"}
    dec = evaluate_funnel(bad)
    assert not dec.passed
    assert dec.eval_credits == 0.0
    assert dec.stopped_at_tier == "Tier 0 (Deterministic)"


def test_full_audit_passes_calibration_gate() -> None:
    """Kiểm toán toàn phần trên N=120 mẫu phải đạt ngưỡng hiệu chuẩn và giảm CPPA."""
    report = run_full_audit()
    cal = report["calibration"]
    ab = report["ab_release_gate"]
    assert cal["calibration_gate_passed"] is True
    assert cal["cohen_kappa"] >= 0.65
    assert ab["statistically_significant"] is True
    assert ab["cppa_reduction_pct"] > 30.0
