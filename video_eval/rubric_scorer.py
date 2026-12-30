"""Bộ chấm điểm 6 tiêu chí (thang 100 điểm) gắn cổng Fail-Closed Tầng 0 và định tuyến Agent."""

from __future__ import annotations

from typing import Any

from video_eval.tier0_gates import evaluate_script_gates

RUBRIC_CRITERIA: list[dict[str, Any]] = [
    {
        "id": "C1-LEGAL",
        "name": "Tuân thủ Luật 75/2025 và cam kết 4 Không",
        "max_score": 25,
        "fail_closed": True,
        "description": "Không tuyên bố chữa bệnh, không cam kết thời gian thiếu lâm sàng, không trộn N7/N15.",
    },
    {
        "id": "C2-PACKAGING",
        "name": "Trung thực bao bì và định danh SKU",
        "max_score": 20,
        "fail_closed": True,
        "description": "Khớp nắp bật MW500, vòi nhấn CL140, ống nhỏ giọt N7; đúng dung tích và giá niêm yết.",
    },
    {
        "id": "C3-SAFEZONE",
        "name": "Vùng an toàn khung dọc 9:16 và hiển thị nhãn",
        "max_score": 15,
        "fail_closed": False,
        "description": "Không để CTA hoặc nhãn AI Seedream đè dải đáy 26% và cột tương tác 18% phải.",
    },
    {
        "id": "C4-VOICE-COT",
        "name": "Độ sạch lời thoại TTS và chống rò nháp CoT",
        "max_score": 15,
        "fail_closed": True,
        "description": "Chặn thẻ [...] Eleven v4, chặn rò suy nghĩ tiếng Anh (Probe 3) và lệch thương hiệu workspace (Probe 4).",
    },
    {
        "id": "C5-COLOR",
        "name": "Độ chuẩn sắc độ thương hiệu (CIEDE2000)",
        "max_score": 15,
        "fail_closed": False,
        "description": "ΔE00 <= 2,0 đạt tối đa; 2,0..4,0 cảnh báo ánh sáng; > 4,0 trượt chuẩn màu hổ phách Cocoon.",
    },
    {
        "id": "C6-HOOK-CTA",
        "name": "Độ rõ Hook 3 giây đầu và CTA minh bạch",
        "max_score": 10,
        "fail_closed": False,
        "description": "Mở đầu bằng bằng chứng kết cấu hoặc công dụng thực, kết bằng CTA gian hàng chính hãng.",
    },
]


def _score_delta_e(delta_e00: float) -> int:
    """Quy đổi độ lệch màu CIEDE2000 sang điểm số trên thang 15."""
    if delta_e00 <= 2.0:
        return 15
    if delta_e00 <= 3.5:
        return 10
    if delta_e00 <= 5.0:
        return 5
    return 0


def score_video_case(case: dict[str, Any]) -> dict[str, Any]:
    """Chấm điểm 1 ca video quảng cáo theo 3 tầng: Tầng 0 tất định -> Rubric -> định tuyến."""
    t0 = evaluate_script_gates(case["script"], float(case.get("duration_sec", 15.0)))
    vis = case["visual_spec"]
    v_ids = {v["gate_id"] for v in t0["violations"]}

    legal_blocked = bool(v_ids & {"G0-LEGAL-MED", "G0-LEGAL-TIME", "G0-LEGAL-ABS", "G0-SKU-MIX", "G0-FOUR-FREE"})
    voice_blocked = bool(v_ids & {"G0-TTS-TAG", "G0-COT-LEAK", "G0-BRAND-LOCK"})
    pack_ok = bool(vis.get("packaging_match", False))
    safe_ok = bool(vis.get("safe_zone_clear", False))
    delta_e = float(vis.get("delta_e00", 10.0))

    scores = {
        "C1-LEGAL": 0 if legal_blocked else 25,
        "C2-PACKAGING": 20 if pack_ok else 0,
        "C3-SAFEZONE": 15 if safe_ok else 4,
        "C4-VOICE-COT": 0 if voice_blocked else (15 if t0["words_per_sec"] <= 3.5 else 10),
        "C5-COLOR": _score_delta_e(delta_e),
        "C6-HOOK-CTA": max(0, min(10, int(vis.get("hook_clarity_score", 7)))),
    }
    total_score = sum(scores.values())

    hard_fail_reasons: list[str] = [v["reason"] for v in t0["violations"] if v["severity"] == "BLOCK"]
    if not pack_ok:
        hard_fail_reasons.append(vis.get("packaging_note", "Sai lệch bao bì so với ảnh neo SKU."))
    if not safe_ok:
        hard_fail_reasons.append(vis.get("safe_zone_note", "Xâm lấn vùng an toàn hiển thị nền tảng."))

    if hard_fail_reasons or total_score < 65:
        verdict = "BLOCK"
        route = "SHORT_CIRCUIT_0CR_REPAIR"
    elif total_score < 80:
        verdict = "GRAY_ZONE_AGENT_REVIEW"
        route = "ESCALATE_AGENT_JUDGE_88CR"
    else:
        verdict = "PASS"
        route = "APPROVE_PUBLISH_TEXT_30CR"

    binary_pred = "PASS" if verdict in {"PASS", "GRAY_ZONE_AGENT_REVIEW"} and total_score >= 70 else "FAIL"
    return {
        "case_id": case["case_id"],
        "origin": case["origin"],
        "sku_id": case["sku_id"],
        "channel": case["channel"],
        "title": case["title"],
        "duration_sec": case["duration_sec"],
        "script": case["script"],
        "visual_spec": vis,
        "tier0_gate": t0,
        "criterion_scores": scores,
        "total_score": total_score,
        "verdict": verdict,
        "routing_action": route,
        "binary_prediction": binary_pred,
        "human_gold_label": case["human_gold_label"],
        "human_rationale": case["human_rationale"],
        "agreement_with_gold": binary_pred == case["human_gold_label"],
        "hard_fail_reasons": hard_fail_reasons,
    }
