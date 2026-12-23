"""Các hàm thống kê cốt lõi cho hiệu chuẩn giám khảo và cổng phát hành.

Bao gồm: Ma trận nhầm lẫn (FAIL là lớp dương tính), Cohen's Kappa,
hiệu chỉnh tỷ lệ Rogan-Gladen (1978), khoảng tin cậy Wilson 95%,
Paired Bootstrap 95% CI và ước lượng pass@k / pass^k (không phụ thuộc thư viện ngoài).
"""

from __future__ import annotations

from collections.abc import Sequence
import math
import random

POS_LABEL = "FAIL"


def confusion_matrix(human: Sequence[str], judge: Sequence[str]) -> dict[str, int]:
    """Tính tp, fp, fn, tn với FAIL là lớp dương tính (nhiệm vụ giám khảo là bắt lỗi)."""
    if len(human) != len(judge) or not human:
        raise ValueError("Hai chuỗi nhãn human và judge phải cùng độ dài và không rỗng.")
    tp = fp = fn = tn = 0
    for h_raw, j_raw in zip(human, judge):
        h_pos = h_raw.strip().upper() == POS_LABEL
        j_pos = j_raw.strip().upper() == POS_LABEL
        if h_pos and j_pos:
            tp += 1
        elif not h_pos and j_pos:
            fp += 1
        elif h_pos and not j_pos:
            fn += 1
        else:
            tn += 1
    return {"tp": tp, "fp": fp, "fn": fn, "tn": tn}


def classification_metrics(cm: dict[str, int]) -> dict[str, float]:
    """Tính Precision, Recall (Sensitivity), Specificity, F1 và Accuracy từ ma trận nhầm lẫn."""
    tp, fp, fn, tn = cm["tp"], cm["fp"], cm["fn"], cm["tn"]
    n = tp + fp + fn + tn
    if n <= 0:
        raise ValueError("Ma trận nhầm lẫn rỗng.")
    precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
    sensitivity = tp / (tp + fn) if (tp + fn) > 0 else 0.0
    specificity = tn / (tn + fp) if (tn + fp) > 0 else 0.0
    f1 = (
        (2.0 * precision * sensitivity) / (precision + sensitivity)
        if (precision + sensitivity) > 0
        else 0.0
    )
    accuracy = (tp + tn) / n
    return {
        "precision": precision,
        "recall": sensitivity,
        "sensitivity": sensitivity,
        "specificity": specificity,
        "f1": f1,
        "accuracy": accuracy,
    }


def cohen_kappa(human: Sequence[str], judge: Sequence[str]) -> float:
    """Tính hệ số đồng thuận Cohen's Kappa; từ chối giám khảo hằng số khi p_e == 1."""
    cm = confusion_matrix(human, judge)
    n = cm["tp"] + cm["fp"] + cm["fn"] + cm["tn"]
    p_o = (cm["tp"] + cm["tn"]) / n
    p_h = (cm["tp"] + cm["fn"]) / n
    p_j = (cm["tp"] + cm["fp"]) / n
    p_e = p_h * p_j + (1.0 - p_h) * (1.0 - p_j)
    if math.isclose(p_e, 1.0, abs_tol=1e-12):
        raise ValueError("Cohen's kappa không xác định khi giám khảo/nhãn hằng số (p_e == 1).")
    return (p_o - p_e) / (1.0 - p_e)


def rogan_gladen(observed_rate: float, sensitivity: float, specificity: float) -> float:
    """Hiệu chỉnh tỷ lệ lỗi thực theo Rogan-Gladen (1978) dựa trên độ nhạy và độ đặc hiệu."""
    denom = sensitivity + specificity - 1.0
    if math.isclose(denom, 0.0, abs_tol=1e-12) or denom < 0.0:
        raise ValueError("Rogan-Gladen không hợp lệ khi sensitivity + specificity <= 1.")
    raw = (observed_rate + specificity - 1.0) / denom
    return float(min(1.0, max(0.0, raw)))


def wilson_ci(successes: int, total: int, z: float = 1.959963984540054) -> tuple[float, float]:
    """Tính khoảng tin cậy Wilson 95% cho tỷ lệ nhị phân (ổn định hơn Wald khi n nhỏ)."""
    if total <= 0 or successes < 0 or successes > total:
        raise ValueError(f"Tham số Wilson không hợp lệ: successes={successes}, total={total}.")
    p = successes / total
    z2 = z * z
    denom = 1.0 + z2 / total
    center = (p + z2 / (2.0 * total)) / denom
    half = (z * math.sqrt((p * (1.0 - p) + z2 / (4.0 * total)) / total)) / denom
    return (max(0.0, center - half), min(1.0, center + half))


def paired_bootstrap_ci(
    pr_scores: Sequence[float],
    base_scores: Sequence[float],
    *,
    n_resamples: int = 2000,
    seed: int = 20261223,
    alpha: float = 0.05,
) -> tuple[float, float, float]:
    """Tính (mean_diff, ci_low, ci_high) cho hiệu ghép cặp PR - Baseline bằng Bootstrap."""
    if len(pr_scores) != len(base_scores) or not pr_scores:
        raise ValueError("Hai dãy điểm ghép cặp phải cùng độ dài và không rỗng.")
    n = len(pr_scores)
    diffs = [float(a) - float(b) for a, b in zip(pr_scores, base_scores)]
    mean_diff = sum(diffs) / n
    if all(math.isclose(d, diffs[0], abs_tol=1e-12) for d in diffs):
        return (mean_diff, mean_diff, mean_diff)

    rng = random.Random(seed)
    boot_means: list[float] = []
    for _ in range(n_resamples):
        total_d = 0.0
        for _ in range(n):
            total_d += diffs[rng.randrange(n)]
        boot_means.append(total_d / n)
    boot_means.sort()
    low_idx = max(0, int((alpha / 2.0) * n_resamples))
    high_idx = min(n_resamples - 1, int((1.0 - alpha / 2.0) * n_resamples))
    return (mean_diff, boot_means[low_idx], boot_means[high_idx])


def _validate_nck(n: int, c: int, k: int) -> None:
    """Kiểm tra tính hợp lệ của bộ tham số nguyên (n, c, k)."""
    for val in (n, c, k):
        if isinstance(val, bool) or not isinstance(val, int):
            raise ValueError("n, c, k phải là kiểu int nguyên thủy.")
    if n < 1 or c < 0 or c > n or k < 1 or k > n:
        raise ValueError(f"Tham số tổ hợp không hợp lệ: n={n}, c={c}, k={k}.")


def pass_at_k(n: int, c: int, k: int) -> float:
    """Ước lượng không chệch xác suất ít nhất 1 trong k lần chạy đạt chuẩn xuất bản."""
    _validate_nck(n, c, k)
    return 1.0 - (math.comb(n - c, k) / math.comb(n, k))


def pass_hat_k(n: int, c: int, k: int) -> float:
    """Ước lượng không chệch xác suất cả k lần chạy đều đạt chuẩn (độ tin cậy sản xuất)."""
    _validate_nck(n, c, k)
    return math.comb(c, k) / math.comb(n, k)


def spearman_rank_corr(xs: Sequence[float], ys: Sequence[float]) -> float:
    """Tính hệ số tương quan hạng Spearman giữa điểm đánh giá và tỷ lệ duyệt xuất bản."""
    if len(xs) != len(ys) or len(xs) < 2:
        raise ValueError("Cần ít nhất 2 cặp giá trị cùng độ dài để tính Spearman.")

    def _ranks(vals: Sequence[float]) -> list[float]:
        indexed = sorted(enumerate(vals), key=lambda pair: pair[1])
        ranks = [0.0] * len(vals)
        i = 0
        while i < len(indexed):
            j = i
            while j + 1 < len(indexed) and math.isclose(indexed[j + 1][1], indexed[i][1]):
                j += 1
            avg_rank = (i + j) / 2.0 + 1.0
            for t in range(i, j + 1):
                ranks[indexed[t][0]] = avg_rank
            i = j + 1
        return ranks

    rx = _ranks(xs)
    ry = _ranks(ys)
    mx = sum(rx) / len(rx)
    my = sum(ry) / len(ry)
    num = sum((a - mx) * (b - my) for a, b in zip(rx, ry))
    den_x = math.sqrt(sum((a - mx) ** 2 for a in rx))
    den_y = math.sqrt(sum((b - my) ** 2 for b in ry))
    if math.isclose(den_x * den_y, 0.0, abs_tol=1e-12):
        return 0.0
    return num / (den_x * den_y)
