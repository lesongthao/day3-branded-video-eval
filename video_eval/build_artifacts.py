"""Trình biên dịch toàn bộ tài sản Ngày 3: kiểm định media thật, 12 ca chuẩn, hiệu chuẩn Judge và hợp đồng Day 4."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from video_eval.benchmark_cases import BENCHMARK_CASES
from video_eval.calibration import run_calibration_audit
from video_eval.rubric_scorer import RUBRIC_CRITERIA, score_video_case
from video_eval.tier0_gates import GATE_RULES, audit_audio_file, audit_image_frame
from video_eval.upstream_bridge import load_upstream_context
from video_eval.workflow_builder import build_day3_eval_workflow
from video_eval.workflow_validator import validate_pam_workflow

PROJECT_ROOT = Path(__file__).resolve().parent.parent

EVAL_TIERS: list[dict[str, str]] = [
    {
        "tier": "Tầng 0",
        "name": "Cổng tất định 0 credit (Fail-Closed)",
        "cost": "0 credit",
        "purpose": "Chặn tức thì vi phạm Luật 75/2025, trộn N7/N15, thẻ [...], rò nháp CoT (Probe 3), lệch thương hiệu workspace (Probe 4) và sai định dạng ảnh/MP3.",
    },
    {
        "tier": "Tầng 1",
        "name": "Rubric 6 tiêu chí bằng Node Viết",
        "cost": "30 credit / ca đạt Tầng 0",
        "purpose": "Chấm điểm định lượng thang 100 cho 6 tiêu chí bao bì, Safe-Zone 9:16, sắc độ ΔE00 và Hook/CTA theo chuẩn chi phí đo thực ở Day 2 Probe 4.",
    },
    {
        "tier": "Tầng 2",
        "name": "Hiệu chuẩn thống kê và phúc khảo Agent vùng xám",
        "cost": "88 credit chỉ cho ca 65..79 điểm",
        "purpose": "Đo Cohen's Kappa, Wilson 95% CI, Rogan-Gladen và Paired Bootstrap; chỉ gọi Agent phúc khảo khi điểm rơi vùng xám giúp giảm 77,46% chi phí.",
    },
]


def _assemble_report(
    upstream: dict[str, Any],
    media_audit: dict[str, Any],
    scored_cases: list[dict[str, Any]],
    calibration: dict[str, Any],
    wf_doc: dict[str, Any],
    wf_filename: str,
) -> dict[str, Any]:
    """Lắp ráp báo cáo tổng hợp day3-video-eval-report/v1."""
    pass_n = sum(1 for c in scored_cases if c["verdict"] == "PASS")
    gray_n = sum(1 for c in scored_cases if c["verdict"] == "GRAY_ZONE_AGENT_REVIEW")
    block_n = sum(1 for c in scored_cases if c["verdict"] == "BLOCK")
    return {
        "schema": "day3-video-eval-report/v1",
        "day": 3,
        "ui_style_code": "kit-04-preline-enterprise",
        "title": "Hệ thống kiểm định định lượng video quảng cáo Cocoon Bí Đao (3 tầng)",
        "upstream": upstream,
        "live_media_audit": media_audit,
        "summary_metrics": {
            "cases_total": len(scored_cases),
            "cases_pass": pass_n,
            "cases_gray_zone": gray_n,
            "cases_block": block_n,
            "tier0_gate_rules": len(GATE_RULES),
            "rubric_criteria_count": len(RUBRIC_CRITERIA),
            "judge_v1_kappa": calibration["judge_v1"]["cohen_kappa"],
            "judge_v2_kappa": calibration["judge_v2"]["cohen_kappa"],
            "bootstrap_p_value": calibration["paired_bootstrap_pipeline_lift"]["p_value"],
            "credit_saving_pct": calibration["cost_economics_from_day2"]["credit_saving_pct"],
        },
        "tiers": EVAL_TIERS,
        "gate_rules": GATE_RULES,
        "rubric_criteria": RUBRIC_CRITERIA,
        "workflow_meta": {
            "filename": wf_filename,
            "relative_path": f"assets/day3/{wf_filename}",
            "node_count": len(wf_doc["workflow"]["graph"]["nodes"]),
            "edge_count": len(wf_doc["workflow"]["graph"]["edges"]),
            "validation_errors": [],
            "estimated_live_credits": "20 đến 35 cr (nhánh chuẩn) hoặc 105 đến 125 cr (nếu vào nhánh Agent vùng xám)",
        },
    }


def _assemble_handoff(
    upstream: dict[str, Any],
    media_audit: dict[str, Any],
    scored_cases: list[dict[str, Any]],
    calibration: dict[str, Any],
) -> dict[str, Any]:
    """Đóng gói hợp đồng day3-video-eval-contract/v1 truyền trực tiếp sang Ngày 4."""
    return {
        "schema": "day3-video-eval-contract/v1",
        "day": 3,
        "ui_style_code": "kit-04-preline-enterprise",
        "upstream_source_mode": upstream["source_mode"],
        "tier0_gate_ids": [g["gate_id"] for g in GATE_RULES],
        "rubric_criteria_ids": [r["id"] for r in RUBRIC_CRITERIA],
        "calibration_gate": {
            "judge_v1_kappa": calibration["judge_v1"]["cohen_kappa"],
            "judge_v1_deployable": calibration["judge_v1"]["deployable_gate_passed"],
            "judge_v2_kappa": calibration["judge_v2"]["cohen_kappa"],
            "judge_v2_deployable": calibration["judge_v2"]["deployable_gate_passed"],
            "paired_bootstrap_p_value": calibration["paired_bootstrap_pipeline_lift"]["p_value"],
        },
        "failure_backlog_for_day4": [
            {
                "case_id": c["case_id"],
                "origin": c["origin"],
                "sku_id": c["sku_id"],
                "verdict": c["verdict"],
                "total_score": c["total_score"],
                "hard_fail_reasons": c["hard_fail_reasons"],
            }
            for c in scored_cases
            if c["verdict"] != "PASS"
        ],
        "live_media_baseline": media_audit,
        "downstream_handoff_day4": (
            "Đường ống tự sửa Ngày 4 nhận trực tiếp 8 ca lỗi và vùng xám từ backlog Ngày 3 "
            "(gồm ảnh sống ΔE00/vòi pump, vi phạm pháp lý Probe 1, rò nháp CoT Probe 3, lệch thương hiệu Probe 4) "
            "để định tuyến sửa 0-credit-first và chạy lại cục bộ 1 node."
        ),
    }


def build_all(root: Path = PROJECT_ROOT) -> dict[str, Any]:
    """Sinh toàn bộ báo cáo định lượng Ngày 3, tệp workflow JSON và hợp đồng bàn giao Ngày 4."""
    assets_dir = root / "assets" / "day3"
    data_dir = root / "data" / "day3"
    assets_dir.mkdir(parents=True, exist_ok=True)
    data_dir.mkdir(parents=True, exist_ok=True)

    upstream = load_upstream_context(root)
    media_dir = assets_dir / "media"
    media_audit = {
        "image": audit_image_frame(
            media_dir / "cocoon_smoke_9x16_seedream55.png",
            ref_hex=upstream["day1"]["palette"].get("amber_bottle", "#5C3A21"),
        ),
        "audio": audit_audio_file(media_dir / "cocoon_smoke_vo_elev4.mp3"),
    }

    scored_cases = [score_video_case(case) for case in BENCHMARK_CASES]
    calibration = run_calibration_audit(scored_cases)

    wf_doc = build_day3_eval_workflow()
    wf_errors = validate_pam_workflow(wf_doc)
    if wf_errors:
        raise ValueError(f"Workflow Ngày 3 không hợp lệ: {wf_errors}")
    wf_filename = "cocoon-day3-video-eval-workflow.json"
    (assets_dir / wf_filename).write_text(json.dumps(wf_doc, ensure_ascii=False, indent=2), encoding="utf-8")

    report = _assemble_report(upstream, media_audit, scored_cases, calibration, wf_doc, wf_filename)
    handoff = _assemble_handoff(upstream, media_audit, scored_cases, calibration)

    (data_dir / "eval_report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    (data_dir / "benchmark_cases.json").write_text(
        json.dumps({"schema": "day3-benchmark-cases/v1", "cases": scored_cases}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    (data_dir / "calibration_audit.json").write_text(
        json.dumps(calibration, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (data_dir / "day3_eval_contract.json").write_text(
        json.dumps(handoff, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    return report


if __name__ == "__main__":
    rep = build_all()
    m = rep["summary_metrics"]
    print(
        f"Built Day 3 Eval artifacts: {m['cases_total']} cases "
        f"({m['cases_pass']} PASS, {m['cases_gray_zone']} GRAY, {m['cases_block']} BLOCK), "
        f"Judge V2 kappa={m['judge_v2_kappa']}, p={m['bootstrap_p_value']}."
    )
