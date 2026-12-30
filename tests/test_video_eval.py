"""Bộ kiểm thử toàn diện cho hệ thống đánh giá video thương hiệu Cocoon Bí Đao (Ngày 3)."""

from __future__ import annotations

import copy
import json
from pathlib import Path

import pytest

from video_eval.build_artifacts import build_all
from video_eval.calibration import (
    cohen_kappa,
    paired_bootstrap_test,
    rogan_gladen_true_rate,
    wilson_ci,
)
from video_eval.tier0_gates import ciede2000, evaluate_script_gates
from video_eval.workflow_builder import build_day3_eval_workflow
from video_eval.workflow_validator import validate_pam_workflow


def test_ciede2000_matches_sharma_2005_reference() -> None:
    """Kiểm chứng hàm CIEDE2000 khớp cặp tham chiếu chuẩn Sharma et al. (2005) dưới 1e-4."""
    # Cặp số 1 bảng chuẩn Sharma: (50, 2.6772, -79.7751) và (50, 0, -82.7485) -> 2.0425
    de = ciede2000((50.0, 2.6772, -79.7751), (50.0, 0.0, -82.7485))
    assert abs(de - 2.0425) < 1e-4
    assert ciede2000((60.0, 10.0, -10.0), (60.0, 10.0, -10.0)) == 0.0


def test_tier0_gates_catch_all_day1_and_day2_failure_modes() -> None:
    """Cổng Tầng 0 phải chặn sạch lỗi pháp lý, trộn N7/N15, thẻ [...], CoT Probe 3 và Brand Probe 4."""
    bad_legal = evaluate_script_gates("Tinh chất N7 đặc trị mụn tận gốc chỉ sau 3 ngày, hết mụn 100%.")
    assert not bad_legal["passed"]
    ids_legal = {v["gate_id"] for v in bad_legal["violations"]}
    assert {"G0-LEGAL-MED", "G0-LEGAL-TIME", "G0-LEGAL-ABS"} <= ids_legal

    bad_cot = evaluate_script_gates("Hmm, need to be under 16 words... Tinh chất bí đao Cocoon N7 dịu nhẹ.")
    assert not bad_cot["passed"]
    assert any(v["gate_id"] == "G0-COT-LEAK" for v in bad_cot["violations"])

    # Biến thể rò nháp có khoảng trắng sau dấu phẩy hoặc hai chấm (chống lỗi biên từ \b)
    assert not evaluate_script_gates("Hmm, tôi cần rút gọn câu. Cocoon N7 dịu nhẹ.")["passed"]
    assert not evaluate_script_gates("Thinking: keep it short. Cocoon N7 dịu nhẹ.")["passed"]

    # Biến thể trộn N7/N15 qua dấu chấm, viết tắt k và chiều ngược N15/295.000
    assert not evaluate_script_gates("Tinh chất bí đao N7. Giá 486.000đ cho da dầu.")["passed"]
    assert not evaluate_script_gates("Tinh chất bí đao N7 70ml giá 486k dịu nhẹ.")["passed"]
    assert not evaluate_script_gates("Tinh chất bí đao N15 giá 295.000 đ dịu nhẹ.")["passed"]
    assert not evaluate_script_gates("Tinh chất N7 trị dứt điểm mụn cho da dầu.")["passed"]

    bad_brand = evaluate_script_gates("Theo chuẩn Vinsmart Future, Gel rửa mặt Cocoon dịu nhẹ.")
    assert not bad_brand["passed"]
    assert any(v["gate_id"] == "G0-BRAND-LOCK" for v in bad_brand["violations"])

    bad_tts = evaluate_script_gates("[giọng nhẹ nhàng] Nước tẩy trang bí đao 500 ml không cồn.")
    assert not bad_tts["passed"]
    assert any(v["gate_id"] == "G0-TTS-TAG" for v in bad_tts["violations"])

    clean = evaluate_script_gates(
        "Tinh chất bí đao Cocoon N7 không chứa cồn, không paraben, hỗ trợ làm dịu da dễ nổi mụn mỗi ngày.",
        duration_sec=12.0,
    )
    assert clean["passed"]
    assert clean["verdict"] == "PASS"


def test_calibration_statistics_and_edge_cases() -> None:
    """Kiểm chứng Cohen's Kappa, Wilson CI, Rogan-Gladen, Paired Bootstrap hai phía và đầu vào rỗng."""
    assert cohen_kappa(["PASS", "FAIL", "PASS", "FAIL"], ["PASS", "FAIL", "PASS", "FAIL"]) == 1.0
    low, high = wilson_ci(10, 12)
    assert 0.5 < low < high < 1.0
    assert 0.0 <= rogan_gladen_true_rate(0.5, 0.9, 0.9) <= 1.0

    boot_pos = paired_bootstrap_test([0, 0, 0, 0, 0, 0, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], iterations=1000, seed=42)
    assert boot_pos["delta"] > 0.5
    assert boot_pos["p_value"] < 0.05
    assert boot_pos["statistically_significant"] is True

    # Kiểm chứng kiểm định hai phía phát hiện cả suy giảm nghiêm trọng (delta < 0)
    boot_neg = paired_bootstrap_test([1, 1, 1, 1, 1, 1, 1, 1], [0, 0, 0, 0, 0, 0, 1, 1], iterations=1000, seed=42)
    assert boot_neg["delta"] < -0.5
    assert boot_neg["p_value"] < 0.05
    assert boot_neg["statistically_significant"] is True

    with pytest.raises(ValueError):
        cohen_kappa([], [])
    with pytest.raises(ValueError):
        paired_bootstrap_test([1, 0], [1])


def test_day3_workflow_passes_validation_and_validator_rejects_defects() -> None:
    """Đồ thị Day 3 chuẩn pam.workflow v1 đạt 0 lỗi; bộ kiểm định bắt đúng mọi vi phạm Vita Dream."""
    wf = build_day3_eval_workflow()
    assert validate_pam_workflow(wf) == []

    cycled = copy.deepcopy(wf)
    cycled["workflow"]["graph"]["edges"].append(
        {"id": "e-cycle", "source": "text-d3-final-release", "target": "ask-d3-video-input"}
    )
    assert any("chu trình" in err for err in validate_pam_workflow(cycled))

    bad_ref = copy.deepcopy(wf)
    bad_ref["workflow"]["graph"]["nodes"][4]["config"]["refs"].append(
        {"ref": "step:if-d3-tier0-route", "role": "Reference", "caption": "Lỗi trỏ vào if"}
    )
    assert any("node if" in err for err in validate_pam_workflow(bad_ref))

    # Sai định dạng refs (chuỗi trần thay vì đối tượng Vita Dream)
    string_ref = copy.deepcopy(wf)
    string_ref["workflow"]["graph"]["nodes"][1]["config"]["refs"] = ["ask-d3-video-input"]
    assert any("đối tượng" in err for err in validate_pam_workflow(string_ref))

    # Node if thiếu config.ref dạng @step:
    bad_if = copy.deepcopy(wf)
    bad_if["workflow"]["graph"]["nodes"][2]["config"] = {"sourceStepId": "text-d3-tier0-gate", "op": "equals", "value": "PASS"}
    assert any("@step:" in err for err in validate_pam_workflow(bad_if))


def test_workspace_artifacts_and_live_media_are_verified() -> None:
    """Kiểm chứng tài sản đã biên dịch và đo trực tiếp ảnh 9:16 + audio MP3 sống (an toàn trên CI độc lập)."""
    repo_root = Path(__file__).resolve().parent.parent
    report = json.loads((repo_root / "data" / "day3" / "eval_report.json").read_text(encoding="utf-8"))
    has_siblings = (
        (repo_root.parent / "day1-skincare-playbook" / "data" / "cocoon" / "pipeline_contract.json").exists()
        and (repo_root.parent / "day2-inside-the-agent" / "data" / "day2" / "day2_handoff_contract.json").exists()
    )
    if has_siblings:
        assert report["upstream"]["source_mode"] == "LIVE_DAY1_AND_DAY2_CONTRACTS"
    assert report["upstream"]["day2"]["confirmed_count"] == 10
    assert report["live_media_audit"]["image"]["available"] is True
    assert report["live_media_audit"]["image"]["width"] == 720
    assert report["live_media_audit"]["image"]["height"] == 1280
    assert report["live_media_audit"]["audio"]["available"] is True
    assert report["live_media_audit"]["audio"]["valid_mp3_container"] is True
    assert report["summary_metrics"]["judge_v1_kappa"] < 0.6
    assert report["summary_metrics"]["judge_v2_kappa"] >= 0.85

    handoff = json.loads((repo_root / "data" / "day3" / "day3_eval_contract.json").read_text(encoding="utf-8"))
    assert handoff["schema"] == "day3-video-eval-contract/v1"
    assert len(handoff["failure_backlog_for_day4"]) == 8


def test_standalone_build_uses_snapshot_without_workspace(tmp_path: Path) -> None:
    """Chạy build_all ở thư mục tách rời vẫn biên dịch thành công bằng snapshot dự phòng."""
    report = build_all(root=tmp_path)
    assert report["upstream"]["source_mode"] == "EMBEDDED_SNAPSHOT"
    assert (tmp_path / "assets" / "day3" / "cocoon-day3-video-eval-workflow.json").exists()
    assert (tmp_path / "data" / "day3" / "day3_eval_contract.json").exists()
