"""Cầu nối đọc trực tiếp hợp đồng Ngày 1 (Cocoon Bí Đao) và Ngày 2 (4 Probe sống)."""

from __future__ import annotations

import copy
import json
import shutil
from pathlib import Path
from typing import Any

FALLBACK_UPSTREAM_SNAPSHOT: dict[str, Any] = {
    "day1": {
        "schema": "vita-pipeline-contract/v1",
        "brand_name": "Cocoon Vietnam",
        "line_name": "Bộ Chăm Sóc Da Dầu Mụn Bí Đao (Winter Melon Line)",
        "palette": {
            "amber_bottle": "#5C3A21",
            "kraft_cream": "#F4EFE6",
            "winter_melon_green": "#3E6B48",
            "charcoal_ink": "#1E1B18",
        },
        "sku_codes": ["CCN-WM-MW500", "CCN-WM-CL140", "CCN-WM-SR70N7"],
        "compliance_rule_count": 12,
        "live_run_date": "30/12/2026",
        "net_credit_spent": 314,
        "live_image_delta_e00": 11.621,
        "live_image_dimensions": "720x1280",
        "live_audio_duration_sec": 7,
    },
    "day2": {
        "schema": "day2-harness-contract/v1",
        "confirmed_count": 10,
        "total_hypotheses": 10,
        "probes_executed": 4,
        "probe_credits_spent": 167.0,
        "probe_03_cot_leak": "Hmm, need to be under 16 words...",
        "probe_04_tool_trace": "Đã đọc /resources/brand/guidelines.md",
        "agent_vs_text_cost_ratio": 2.93,
        "agent_vs_text_latency_ratio": 3.6,
        "text_credits": 30.0,
        "agent_credits": 88.0,
    },
}


def _read_json_if_exists(path: Path) -> dict[str, Any] | None:
    """Đọc tệp JSON UTF-8 nếu tồn tại, trả về None nếu thiếu hoặc lỗi định dạng."""
    if not path.exists():
        return None
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return None


def _sync_day1_live_media(day1_root: Path, target_media_dir: Path) -> dict[str, Any]:
    """Sao chép 2 tệp media chạy sống từ Ngày 1 (ảnh Seedream 5.5 và audio Eleven v4)."""
    target_media_dir.mkdir(parents=True, exist_ok=True)
    src_dir = day1_root / "assets" / "cocoon" / "live_proof"
    media_files = {
        "image": "cocoon_smoke_9x16_seedream55.png",
        "audio": "cocoon_smoke_vo_elev4.mp3",
    }
    status: dict[str, Any] = {}
    for key, filename in media_files.items():
        src = src_dir / filename
        dst = target_media_dir / filename
        if src.exists():
            shutil.copy2(src, dst)
            status[key] = {
                "filename": filename,
                "relative_path": f"assets/day3/media/{filename}",
                "available": True,
                "source": "LIVE_DAY1_COPY",
            }
        elif dst.exists():
            status[key] = {
                "filename": filename,
                "relative_path": f"assets/day3/media/{filename}",
                "available": True,
                "source": "LOCAL_CACHED",
            }
        else:
            status[key] = {
                "filename": filename,
                "relative_path": f"assets/day3/media/{filename}",
                "available": False,
                "source": "MISSING",
            }
    return status


def load_upstream_context(project_root: Path) -> dict[str, Any]:
    """Tải hợp đồng trực tiếp từ Ngày 1 và Ngày 2 liền kề, kèm cơ chế dự phòng độc lập."""
    workspace_root = project_root.parent
    day1_root = workspace_root / "day1-skincare-playbook"
    day2_root = workspace_root / "day2-inside-the-agent"

    day1_raw = _read_json_if_exists(day1_root / "data" / "cocoon" / "pipeline_contract.json")
    day2_raw = _read_json_if_exists(day2_root / "data" / "day2" / "day2_handoff_contract.json")

    snapshot = copy.deepcopy(FALLBACK_UPSTREAM_SNAPSHOT)
    source_mode = "EMBEDDED_SNAPSHOT"

    if day1_raw and day2_raw:
        source_mode = "LIVE_DAY1_AND_DAY2_CONTRACTS"
        live_d1 = day1_raw.get("vita_live_status", {})
        snapshot["day1"] = {
            "schema": day1_raw.get("schema", "vita-pipeline-contract/v1"),
            "brand_name": day1_raw.get("brand_profile", {}).get("brand_name", "Cocoon Vietnam"),
            "line_name": day1_raw.get("brand_profile", {}).get("line_name", ""),
            "palette": day1_raw.get("brand_profile", {}).get("palette", snapshot["day1"]["palette"]),
            "sku_codes": [sku["sku_id"] for sku in day1_raw.get("skus", [])],
            "compliance_rule_count": len(day1_raw.get("compliance_rules", [])),
            "live_run_date": live_d1.get("live_run_date", "30/12/2026"),
            "net_credit_spent": live_d1.get("net_credit_spent", 314),
            "live_image_delta_e00": 11.621,
            "live_image_dimensions": "720x1280",
            "live_audio_duration_sec": 7,
        }
        probe_exec = day2_raw.get("probe_execution", {})
        disc = day2_raw.get("live_discoveries", {})
        p3 = disc.get("probe_03_cot_leak", {})
        p4 = disc.get("probe_04_workspace_brand_conflict", {})
        snapshot["day2"] = {
            "schema": day2_raw.get("schema", "day2-harness-contract/v1"),
            "confirmed_count": len(day2_raw.get("confirmed_hypotheses", [])),
            "total_hypotheses": 10,
            "probes_executed": probe_exec.get("probes_executed", 4),
            "probe_credits_spent": probe_exec.get("probe_credits_spent", 167.0),
            "probe_03_cot_leak": p3.get("leaked_snippet", "Hmm, need to be under 16 words..."),
            "probe_04_tool_trace": p4.get("tool_trace", "Đã đọc /resources/brand/guidelines.md"),
            "agent_vs_text_cost_ratio": p4.get("cost_ratio_agent_vs_text", 2.93),
            "agent_vs_text_latency_ratio": p4.get("latency_ratio_agent_vs_text", 3.6),
            "text_credits": p4.get("text_credits", 30.0),
            "agent_credits": p4.get("agent_credits", 88.0),
        }

    media_status = _sync_day1_live_media(day1_root, project_root / "assets" / "day3" / "media")
    return {
        "source_mode": source_mode,
        "day1": snapshot["day1"],
        "day2": snapshot["day2"],
        "live_media": media_status,
    }
