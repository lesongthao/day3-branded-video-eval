"""Cổng đánh giá phân tầng 4 lớp (Tier 0 -> Tier 2) cho video thương hiệu AI.

Thiết kế gắn trực tiếp với cấu trúc 11-node DAG và /workspace Sandbox của Vita Dream:
- Tier 0 (0 cr, <50ms): Chặn lỗi hợp đồng trước khi tốn 1.000 cr render Veo 3.1 Lite.
- Tier 1 (~10 cr, <5s): Kiểm tra đa phương thức nhẹ (OCR, STT WER, độ nhất quán sản phẩm).
- Tier 2 (~55 cr): Giám khảo VLM chấm theo bảng kiểm nhị phân phân rã + gán nguyên nhân gốc.
"""

from __future__ import annotations

from dataclasses import dataclass, field
import re

FORBIDDEN_CLAIM_PATTERNS: tuple[re.Pattern[str], ...] = (
    re.compile(r"\btrị\s+dứt\s+điểm\b", re.IGNORECASE),
    re.compile(r"\bchữa\s+khỏi\s+100%\b", re.IGNORECASE),
    re.compile(r"\bcure\s+guaranteed\b", re.IGNORECASE),
    re.compile(r"\b100%\s+acne\s+free\s+overnight\b", re.IGNORECASE),
    re.compile(r"\bmedical\s+grade\s+cure\b", re.IGNORECASE),
)

# Bản đồ ánh xạ mã lỗi -> tầng kiến trúc Agent Harness chịu trách nhiệm sửa
FAILURE_ATTRIBUTION_MAP: dict[str, dict[str, str]] = {
    "T0_ASPECT_CONTRACT": {
        "layer": "Orchestrator / DAG Compiler",
        "owner_fix": "Enforce strict schema assertion: VideoNode.aspect_ratio == FirstFrameNode.aspect_ratio before dispatch.",
    },
    "T0_BRAND_ASSET_META": {
        "layer": "Context / Brand Kit",
        "owner_fix": "Require typed logo variant metadata (light_bg / dark_bg / monochrome) and reject untagged UUID assets.",
    },
    "T0_COMPLIANCE_CLAIM": {
        "layer": "Guardrails & Prompt Brief",
        "owner_fix": "Run deterministic legal/advertising claim linter on script + CTA before TTS/video synthesis.",
    },
    "T0_SAFE_ZONE_AUDIO": {
        "layer": "Sandbox Post-Processing",
        "owner_fix": "Apply FFmpeg loudnorm (-14 LUFS) and TikTok/Reels safe-area overlay validator in render.mjs.",
    },
    "T1_TTS_PROMPT_LEAK": {
        "layer": "Model Routing & Self-QC Cap",
        "owner_fix": "Strip stage-direction brackets before TTS, cap self-QC retries at 2, and flag WER > 0.12 for prompt rewrite.",
    },
    "T1_PRODUCT_DRIFT": {
        "layer": "Model Routing / Keyframe Lock",
        "owner_fix": "Increase reference image weight or switch I2V backend when SigLIP product similarity drops below 0.82.",
    },
    "T2_BRAND_FIDELITY": {
        "layer": "Context / Playbook Injection",
        "owner_fix": "Split monolithic 13k-char guidelines.md into scoped brand constraints injected per node role.",
    },
    "T2_HOOK_RETENTION": {
        "layer": "Prompt / Creative Brief",
        "owner_fix": "Require 0-3s visual pattern-interrupt + clear product reveal in storyboard node before rendering.",
    },
    "T2_TEMPORAL_ARTIFACT": {
        "layer": "Model Routing / Motion Budget",
        "owner_fix": "Lower camera motion amplitude or route hand/bottle close-ups to higher-consistency I2V tier.",
    },
}


@dataclass(frozen=True)
class VideoCandidate:
    """Đại diện đầy đủ siêu dữ liệu và tín hiệu đa phương thức của một video ứng viên."""

    item_id: str
    slice_tag: str
    target_aspect: str
    first_frame_aspect: str
    logo_variant_tagged: bool
    logo_contrast_ratio: float
    script_text: str
    lufs_integrated: float
    safe_zone_violation_pct: float
    # Tín hiệu Tier 1
    stt_wer: float
    tts_stage_leak: bool
    product_siglip_sim: float
    ocr_brand_match: bool
    # Tín hiệu Tier 2 (VLM binary checks: True = Đạt, False = Lỗi)
    vlm_brand_fidelity: bool
    vlm_hook_0_3s: bool
    vlm_temporal_continuity: bool
    vlm_av_sync: bool
    # Nhãn đối chứng từ Hội đồng Giám đốc Sáng tạo (Ground Truth)
    human_publish_ready: bool
    credits_spent_v1: float
    credits_spent_v2: float


@dataclass
class GateDecision:
    """Kết quả phán quyết từng tầng kèm danh sách lỗi và tầng kiến trúc chịu trách nhiệm."""

    item_id: str
    passed: bool
    stopped_at_tier: str
    eval_credits: float
    failures: list[str] = field(default_factory=list)
    attributed_layers: list[str] = field(default_factory=list)


def run_tier0_gate(cand: VideoCandidate) -> list[str]:
    """Cổng Tier 0 tất định (0 credit): chặn sai hợp đồng trước khi tốn chi phí render video."""
    failures: list[str] = []
    if cand.target_aspect != cand.first_frame_aspect:
        failures.append("T0_ASPECT_CONTRACT")
    if (not cand.logo_variant_tagged) or cand.logo_contrast_ratio < 4.5:
        failures.append("T0_BRAND_ASSET_META")
    if any(pat.search(cand.script_text) for pat in FORBIDDEN_CLAIM_PATTERNS):
        failures.append("T0_COMPLIANCE_CLAIM")
    if abs(cand.lufs_integrated - (-14.0)) > 1.5 or cand.safe_zone_violation_pct > 2.0:
        failures.append("T0_SAFE_ZONE_AUDIO")
    return failures


def run_tier1_probes(cand: VideoCandidate) -> list[str]:
    """Cổng Tier 1 đa phương thức nhẹ (~10 cr): STT WER, rò rỉ chỉ dẫn giọng, độ khớp sản phẩm."""
    failures: list[str] = []
    if cand.tts_stage_leak or cand.stt_wer > 0.12:
        failures.append("T1_TTS_PROMPT_LEAK")
    if cand.product_siglip_sim < 0.82 or not cand.ocr_brand_match:
        failures.append("T1_PRODUCT_DRIFT")
    return failures


def run_tier2_vlm_judge(cand: VideoCandidate) -> list[str]:
    """Cổng Tier 2 giám khảo VLM (~55 cr): bảng kiểm nhị phân phân rã trên 4 trục chất lượng."""
    failures: list[str] = []
    if not cand.vlm_brand_fidelity:
        failures.append("T2_BRAND_FIDELITY")
    if not cand.vlm_hook_0_3s:
        failures.append("T2_HOOK_RETENTION")
    if not cand.vlm_temporal_continuity or not cand.vlm_av_sync:
        failures.append("T2_TEMPORAL_ARTIFACT")
    return failures


def evaluate_funnel(cand: VideoCandidate) -> GateDecision:
    """Chạy phễu đánh giá 3 tầng tự động (fail-fast) và quy nguyên nhân về tầng Harness."""
    t0_fails = run_tier0_gate(cand)
    if t0_fails:
        return GateDecision(
            item_id=cand.item_id,
            passed=False,
            stopped_at_tier="Tier 0 (Deterministic)",
            eval_credits=0.0,
            failures=t0_fails,
            attributed_layers=_map_layers(t0_fails),
        )

    t1_fails = run_tier1_probes(cand)
    if t1_fails:
        return GateDecision(
            item_id=cand.item_id,
            passed=False,
            stopped_at_tier="Tier 1 (Multimodal Probes)",
            eval_credits=10.0,
            failures=t1_fails,
            attributed_layers=_map_layers(t1_fails),
        )

    t2_fails = run_tier2_vlm_judge(cand)
    if t2_fails:
        return GateDecision(
            item_id=cand.item_id,
            passed=False,
            stopped_at_tier="Tier 2 (Calibrated VLM)",
            eval_credits=65.0,
            failures=t2_fails,
            attributed_layers=_map_layers(t2_fails),
        )

    return GateDecision(
        item_id=cand.item_id,
        passed=True,
        stopped_at_tier="PASS (Publish-Ready)",
        eval_credits=65.0,
        failures=[],
        attributed_layers=[],
    )


def _map_layers(failure_codes: list[str]) -> list[str]:
    """Ánh xạ danh sách mã lỗi sang tập tầng kiến trúc duy nhất theo đúng thứ tự."""
    seen: list[str] = []
    for code in failure_codes:
        meta = FAILURE_ATTRIBUTION_MAP.get(code)
        if meta and meta["layer"] not in seen:
            seen.append(meta["layer"])
    return seen
