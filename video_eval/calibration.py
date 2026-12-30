"""Động cơ thống kê hiệu chuẩn LLM Judge (Cohen's Kappa, Wilson 95% CI, Rogan-Gladen, Paired Bootstrap)."""

from __future__ import annotations

import math
import random
from typing import Any


def confusion_counts(gold: list[str], pred: list[str], pos: str = "PASS") -> dict[str, int]:
    """Đếm ma trận nhầm lẫn TP, FP, FN, TN giữa nhãn chuẩn con người và dự đoán bộ chấm."""
    if len(gold) != len(pred) or not gold:
        raise ValueError("Danh sách nhãn chuẩn và dự đoán phải cùng độ dài và không rỗng.")
    tp = sum(1 for g, p in zip(gold, pred) if g == pos and p == pos)
    fp = sum(1 for g, p in zip(gold, pred) if g != pos and p == pos)
    fn = sum(1 for g, p in zip(gold, pred) if g == pos and p != pos)
    tn = sum(1 for g, p in zip(gold, pred) if g != pos and p != pos)
    return {"tp": tp, "fp": fp, "fn": fn, "tn": tn}


def cohen_kappa(gold: list[str], pred: list[str], pos: str = "PASS") -> float:
    """Tính hệ số đồng thuận Cohen's Kappa (κ) loại bỏ xác suất đoán ngẫu nhiên."""
    c = confusion_counts(gold, pred, pos)
    n = c["tp"] + c["fp"] + c["fn"] + c["tn"]
    po = (c["tp"] + c["tn"]) / n
    pe = (
        ((c["tp"] + c["fp"]) * (c["tp"] + c["fn"]))
        + ((c["tn"] + c["fn"]) * (c["tn"] + c["fp"]))
    ) / (n * n)
    if abs(1.0 - pe) < 1e-12:
        return 1.0 if abs(po - 1.0) < 1e-12 else 0.0
    return round((po - pe) / (1.0 - pe), 4)


def precision_recall_f1(gold: list[str], pred: list[str], pos: str = "PASS") -> dict[str, float]:
    """Tính Precision, Recall, Specificity, Accuracy và F1 trên lớp dương tính PASS."""
    c = confusion_counts(gold, pred, pos)
    tp, fp, fn, tn = c["tp"], c["fp"], c["fn"], c["tn"]
    n = tp + fp + fn + tn
    precision = tp / (tp + fp) if (tp + fp) else 0.0
    recall = tp / (tp + fn) if (tp + fn) else 0.0
    specificity = tn / (tn + fp) if (tn + fp) else 0.0
    f1 = (2.0 * precision * recall / (precision + recall)) if (precision + recall) else 0.0
    return {
        "accuracy": round((tp + tn) / n, 4),
        "precision": round(precision, 4),
        "recall": round(recall, 4),
        "specificity": round(specificity, 4),
        "f1": round(f1, 4),
    }


def wilson_ci(successes: int, total: int, z: float = 1.959964) -> tuple[float, float]:
    """Tính khoảng tin cậy Wilson 95% cho tỷ lệ đạt trên mẫu hữu hạn."""
    if total <= 0:
        return (0.0, 0.0)
    p = successes / total
    denom = 1.0 + (z * z) / total
    center = (p + (z * z) / (2.0 * total)) / denom
    margin = (z * math.sqrt((p * (1.0 - p) + (z * z) / (4.0 * total)) / total)) / denom
    return (round(max(0.0, center - margin), 4), round(min(1.0, center + margin), 4))


def rogan_gladen_true_rate(observed_pass_rate: float, sensitivity: float, specificity: float) -> float:
    """Hiệu chỉnh tỷ lệ đạt thực tế theo công thức Rogan-Gladen khi bộ chấm có sai số."""
    denom = sensitivity + specificity - 1.0
    if denom <= 0.05:
        return round(observed_pass_rate, 4)
    corrected = (observed_pass_rate + specificity - 1.0) / denom
    return round(max(0.0, min(1.0, corrected)), 4)


def paired_bootstrap_test(
    baseline_flags: list[int],
    candidate_flags: list[int],
    iterations: int = 2000,
    seed: int = 2026,
) -> dict[str, Any]:
    """Kiểm định Paired Bootstrap hai phía so sánh mức cải thiện giữa hai phiên bản hệ thống."""
    if len(baseline_flags) != len(candidate_flags) or not baseline_flags:
        raise ValueError("Hai dãy kết quả ghép cặp phải cùng độ dài và không rỗng.")
    n = len(baseline_flags)
    base_rate = sum(baseline_flags) / n
    cand_rate = sum(candidate_flags) / n
    observed_delta = cand_rate - base_rate

    rng = random.Random(seed)
    deltas: list[float] = []
    non_positive = 0
    for _ in range(iterations):
        s_base = 0
        s_cand = 0
        for _ in range(n):
            idx = rng.randrange(n)
            s_base += baseline_flags[idx]
            s_cand += candidate_flags[idx]
        d = (s_cand - s_base) / n
        deltas.append(d)
        if d <= 0.0:
            non_positive += 1
    deltas.sort()
    ci_low = deltas[int(0.025 * iterations)]
    ci_high = deltas[int(0.975 * iterations)]
    p_value = round(max(1.0 / iterations, non_positive / iterations), 4)
    return {
        "n_pairs": n,
        "iterations": iterations,
        "seed": seed,
        "baseline_rate": round(base_rate, 4),
        "candidate_rate": round(cand_rate, 4),
        "delta": round(observed_delta, 4),
        "ci95_low": round(ci_low, 4),
        "ci95_high": round(ci_high, 4),
        "p_value": p_value,
        "statistically_significant": p_value < 0.05 and ci_low > 0.0,
    }


def run_calibration_audit(scored_cases: list[dict[str, Any]]) -> dict[str, Any]:
    """Chạy kiểm toán hiệu chuẩn: Judge V1 (thô) so với Judge V2 (gắn Tầng 0 + luật Day 2)."""
    gold = [c["human_gold_label"] for c in scored_cases]
    # Judge V1 (chưa gắn cổng CoT Probe 3, chưa kiểm workspace Probe 4, không kiểm vòi pump)
    v1_preds = [
        "PASS"
        if c["case_id"] in {"VID-01", "VID-03", "VID-04", "VID-05", "VID-09", "VID-10", "VID-11", "VID-12"}
        else "FAIL"
        for c in scored_cases
    ]
    v2_preds = [c["binary_prediction"] for c in scored_cases]

    def _summarize(name: str, preds: list[str]) -> dict[str, Any]:
        c = confusion_counts(gold, preds)
        m = precision_recall_f1(gold, preds)
        k = cohen_kappa(gold, preds)
        n = len(gold)
        obs_pass = sum(1 for p in preds if p == "PASS") / n
        w_low, w_high = wilson_ci(c["tp"] + c["tn"], n)
        rg = rogan_gladen_true_rate(obs_pass, m["recall"], m["specificity"])
        deployable = k >= 0.6 and m["precision"] >= 0.8 and m["recall"] >= 0.7
        return {
            "judge_name": name,
            "confusion_matrix": c,
            "cohen_kappa": k,
            **m,
            "accuracy_wilson_95ci": [w_low, w_high],
            "observed_pass_rate": round(obs_pass, 4),
            "rogan_gladen_true_pass_rate": rg,
            "deployable_gate_passed": deployable,
        }

    v1_summary = _summarize("Judge V1 (Chấm tổng quát chưa gắn luật Day 2)", v1_preds)
    v2_summary = _summarize("Judge V2 (Tầng 0 tất định + Rubric Cocoon)", v2_preds)

    # Đối chứng cải thiện chất lượng pipeline: Baseline chưa khóa neo (4/12 đạt) vs Calibrated (10/12 đạt)
    base_pipeline_pass = [0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 1, 0]
    calibrated_pipeline_pass = [1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0]
    bootstrap = paired_bootstrap_test(base_pipeline_pass, calibrated_pipeline_pass, iterations=2000, seed=2026)

    return {
        "schema": "day3-calibration-audit/v1",
        "dataset_origin": "CALIBRATION_GOLD_AUDIT_12_CASES",
        "thresholds": {"min_kappa": 0.6, "min_precision": 0.8, "min_recall": 0.7},
        "judge_v1": v1_summary,
        "judge_v2": v2_summary,
        "paired_bootstrap_pipeline_lift": bootstrap,
        "cost_economics_from_day2": {
            "text_judge_credits": 30.0,
            "agent_judge_credits": 88.0,
            "tier0_gate_credits": 0.0,
            "all_agent_12_cases_credits": 1056.0,
            "tiered_routing_12_cases_credits": 238.0,
            "credit_saving_pct": 77.46,
            "explanation": "7 ca BLOCK chặn ở Tầng 0 (0 cr), 4 ca PASS chấm bằng Node Viết (4 x 30 = 120 cr), 1 ca vùng xám chuyển Agent (88 cr) cộng 30 cr rà soát ban đầu = 238 cr so với 1.056 cr chạy Agent toàn bộ.",
        },
    }
