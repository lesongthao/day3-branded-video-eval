"""Bộ kiểm định tĩnh lược đồ pam.workflow v1 xác thực cho đồ thị đánh giá video Ngày 3."""

from __future__ import annotations

import re
from collections import defaultdict, deque
from typing import Any

VALID_NODE_TYPES: frozenset[str] = frozenset(
    {"ask", "media", "text", "image", "video", "speech", "music", "transcribe", "agent", "if", "foreach"}
)
STEP_REF_RE = re.compile(r"(?:@step:|\(step:)([A-Za-z0-9_-]+)")


def _detect_cycle(node_ids: set[str], edges: list[dict[str, Any]]) -> bool:
    """Kiểm tra chu trình trên đồ thị có hướng bằng thuật toán Kahn."""
    indegree: dict[str, int] = {nid: 0 for nid in node_ids}
    adj: dict[str, list[str]] = defaultdict(list)
    for edge in edges:
        src, dst = edge.get("source"), edge.get("target")
        if src in node_ids and dst in node_ids:
            adj[src].append(dst)
            indegree[dst] += 1
    queue = deque([nid for nid, deg in indegree.items() if deg == 0])
    visited = 0
    while queue:
        curr = queue.popleft()
        visited += 1
        for nxt in adj[curr]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                queue.append(nxt)
    return visited != len(node_ids)


def _validate_node_config(
    nid: str,
    node: dict[str, Any],
    node_map: dict[str, dict[str, Any]],
    if_ports: dict[str, set[str]],
) -> list[str]:
    """Kiểm tra ràng buộc chuẩn Vita Dream trên từng node: ask.fields, if.ref, text.refs và @step."""
    errors: list[str] = []
    ntype = node.get("type")
    cfg = node.get("config", {})
    if ntype not in VALID_NODE_TYPES:
        errors.append(f"Node '{nid}' có loại không hợp lệ: {ntype!r}.")
    if ntype == "ask":
        fields = cfg.get("fields")
        if not isinstance(fields, list) or not fields or not all(
            isinstance(f, dict) and f.get("key") and f.get("question") for f in fields
        ):
            errors.append(f"Node ask '{nid}' phải khai báo config.fields gồm key và question.")
    if ntype == "if":
        cond_ref = str(cfg.get("ref", ""))
        target_id = cond_ref.replace("@step:", "").replace("step:", "")
        if not cond_ref.startswith("@step:") or target_id not in node_map:
            errors.append(f"Node if '{nid}' phải có config.ref dạng '@step:<id>' trỏ tới node hợp lệ.")
        missing = {"then", "else"} - if_ports[nid]
        if missing:
            errors.append(f"Node if '{nid}' thiếu cổng rẽ nhánh: {sorted(missing)}.")
    declared_refs: set[str] = set()
    for ref_item in cfg.get("refs", []):
        if not isinstance(ref_item, dict) or not str(ref_item.get("ref", "")).startswith("step:"):
            errors.append(f"Node '{nid}' có phần tử refs sai định dạng đối tượng {{ref:'step:...'}}.")
            continue
        ref_id = str(ref_item["ref"]).replace("step:", "")
        declared_refs.add(ref_id)
        if ref_id not in node_map:
            errors.append(f"Node '{nid}' tham chiếu refs không tồn tại: '{ref_id}'.")
        elif node_map[ref_id].get("type") == "if":
            errors.append(f"Node '{nid}' không được tham chiếu refs trực tiếp vào node if '{ref_id}'.")
    for step_ref in STEP_REF_RE.findall(str(cfg.get("prompt", ""))):
        if step_ref == "item":
            continue
        if step_ref not in node_map:
            errors.append(f"Node '{nid}' chứa @step:{step_ref} trỏ tới node không tồn tại.")
        elif ntype == "text" and step_ref not in declared_refs:
            errors.append(f"Node text '{nid}' dùng step:{step_ref} trong prompt nhưng thiếu trong config.refs.")
    return errors


def validate_pam_workflow(doc: dict[str, Any]) -> list[str]:
    """Kiểm tra tính hợp lệ tĩnh của tệp pam.workflow v1 trước khi nạp vào Vita Dream."""
    errors: list[str] = []
    if doc.get("kind") != "pam.workflow" or doc.get("version") != 1:
        errors.append("Sai trường kind='pam.workflow' hoặc version=1.")
    graph = doc.get("workflow", {}).get("graph", {})
    nodes: list[dict[str, Any]] = graph.get("nodes", [])
    edges: list[dict[str, Any]] = graph.get("edges", [])
    if not nodes:
        return errors + ["Đồ thị không có node nào."]

    node_map = {n["id"]: n for n in nodes if "id" in n}
    if len(node_map) != len(nodes):
        errors.append("Tồn tại node trùng hoặc thiếu id.")

    if_ports: dict[str, set[str]] = defaultdict(set)
    for edge in edges:
        src, dst = edge.get("source"), edge.get("target")
        if src not in node_map or dst not in node_map:
            errors.append(f"Cạnh {edge.get('id')} trỏ tới node không tồn tại.")
            continue
        if node_map[src].get("type") == "if" and edge.get("port") in {"then", "else"}:
            if_ports[src].add(edge["port"])

    for nid, node in node_map.items():
        errors.extend(_validate_node_config(nid, node, node_map, if_ports))

    if _detect_cycle(set(node_map.keys()), edges):
        errors.append("Đồ thị chứa chu trình (không phải DAG hợp lệ).")
    return errors
