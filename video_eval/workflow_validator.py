"""Bộ kiểm định tĩnh lược đồ pam.workflow v1 cho đồ thị đánh giá video Ngày 3."""

from __future__ import annotations

import re
from collections import defaultdict, deque
from typing import Any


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
        if node.get("type") == "if":
            missing = {"then", "else"} - if_ports[nid]
            if missing:
                errors.append(f"Node if '{nid}' thiếu cổng rẽ nhánh: {sorted(missing)}.")
        cfg = node.get("config", {})
        for ref_id in cfg.get("refs", []):
            if ref_id not in node_map:
                errors.append(f"Node '{nid}' tham chiếu refs không tồn tại: '{ref_id}'.")
            elif node_map[ref_id].get("type") == "if":
                errors.append(f"Node '{nid}' không được tham chiếu refs trực tiếp vào node if '{ref_id}'.")
        prompt_text = str(cfg.get("prompt", ""))
        for step_ref in re.findall(r"step:([a-zA-Z0-9_-]+)", prompt_text):
            if step_ref != "item" and step_ref not in node_map:
                errors.append(f"Node '{nid}' chứa @step:{step_ref} trỏ tới node không tồn tại.")

    if _detect_cycle(set(node_map.keys()), edges):
        errors.append("Đồ thị chứa chu trình (không phải DAG hợp lệ).")
    return errors
