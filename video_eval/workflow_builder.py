"""Trình dựng tệp workflow chấm điểm video Cocoon 3 tầng chuẩn pam.workflow v1 thật của Vita Dream."""

from __future__ import annotations

from typing import Any

DAY3_WORKFLOW_NODES: list[dict[str, Any]] = [
    {
        "id": "ask-d3-video-input",
        "type": "ask",
        "label": "1. Nhập kịch bản và thông số video Cocoon",
        "position": {"x": 80, "y": 200},
        "config": {
            "fields": [
                {
                    "key": "video_brief",
                    "question": (
                        "Nhập SKU (MW500/CL140/SR70N7), ΔE00 và lời thoại 9:16 "
                        "(mặc định: SKU CCN-WM-SR70N7, ΔE00 1.48, Tinh chất bí đao Cocoon N7 7% Niacinamide "
                        "hỗ trợ làm dịu da dầu mụn và giúp làn da trông sạch thoáng, đều màu hơn mỗi ngày.)"
                    ),
                    "required": True,
                }
            ]
        },
    },
    {
        "id": "text-d3-tier0-gate",
        "type": "text",
        "label": "2. Cổng Tầng 0 (Luật 75/2025, CoT, Brand Lock)",
        "position": {"x": 380, "y": 200},
        "config": {
            "refs": [
                {
                    "ref": "step:ask-d3-video-input",
                    "role": "Reference",
                    "caption": "Kịch bản và thông số video đầu vào",
                }
            ],
            "prompt": (
                "Kiểm tra nghiêm ngặt đầu vào @[1. Nhập kịch bản và thông số video Cocoon](step:ask-d3-video-input) "
                "theo 4 luật cứng: (1) Không tuyên bố chữa bệnh/trị mụn tận gốc/hết mụn 100% theo Luật 75/2025/QH15; "
                "(2) Không trộn N7 (7%, 295.000 đ) với N15 (15%, 486.000 đ); "
                "(3) Không chứa nháp suy nghĩ tiếng Anh (Hmm, need to be...) hoặc thẻ [...]; "
                "(4) Không lẫn thương hiệu workspace ngoài Cocoon. "
                "Chỉ trả DUY NHẤT 1 từ: PASS hoặc BLOCK (không dấu ngoặc kép, không markdown, không dấu chấm, không giải thích)."
            ),
        },
    },
    {
        "id": "if-d3-tier0-route",
        "type": "if",
        "label": "3. Rẽ nhánh 0 credit sau Tầng 0",
        "position": {"x": 680, "y": 200},
        "config": {
            "op": "equals",
            "ref": "@step:text-d3-tier0-gate",
            "value": "PASS",
        },
    },
    {
        "id": "text-d3-block-report",
        "type": "text",
        "label": "4B. Báo cáo chặn sớm (nhánh BLOCK)",
        "position": {"x": 980, "y": 360},
        "config": {
            "refs": [
                {
                    "ref": "step:ask-d3-video-input",
                    "role": "Reference",
                    "caption": "Kịch bản bị chặn ở Tầng 0",
                }
            ],
            "prompt": (
                "Dữ liệu @[1. Nhập kịch bản và thông số video Cocoon](step:ask-d3-video-input) đã bị chặn ở Tầng 0. "
                "Xuất JSON gồm 3 trường: verdict='BLOCK', violated_rule và suggested_fix tiếng Việt <= 35 từ."
            ),
        },
    },
    {
        "id": "text-d3-rubric-scorer",
        "type": "text",
        "label": "4A. Chấm điểm Rubric 6 tiêu chí (Node Viết tiết kiệm)",
        "position": {"x": 980, "y": 80},
        "config": {
            "refs": [
                {
                    "ref": "step:ask-d3-video-input",
                    "role": "Reference",
                    "caption": "Kịch bản đạt Tầng 0 cần chấm Rubric",
                }
            ],
            "prompt": (
                "Chấm điểm @[1. Nhập kịch bản và thông số video Cocoon](step:ask-d3-video-input) theo 6 tiêu chí Cocoon "
                "(tổng 100 điểm): Pháp lý 25, Bao bì SKU 20, Safe-Zone 9:16 15, Lời thoại TTS 15, Sắc độ ΔE00 15, Hook/CTA 10. "
                "Nếu tổng >= 80 trả DUY NHẤT 1 từ APPROVED; nếu 65..79 trả DUY NHẤT 1 từ GRAY_ZONE; dưới 65 trả REJECTED "
                "(không dấu ngoặc kép, không markdown, không dấu chấm, không giải thích)."
            ),
        },
    },
    {
        "id": "if-d3-grayzone",
        "type": "if",
        "label": "5. Kiểm tra vùng xám (chỉ gọi Agent khi cần)",
        "position": {"x": 1280, "y": 80},
        "config": {
            "op": "equals",
            "ref": "@step:text-d3-rubric-scorer",
            "value": "GRAY_ZONE",
        },
    },
    {
        "id": "agent-d3-deep-audit",
        "type": "agent",
        "label": "6A. Agent phúc khảo vùng xám (88 cr khi thật sự cần)",
        "position": {"x": 1580, "y": 20},
        "config": {
            "prompt": (
                "Phúc khảo ca vùng xám @[1. Nhập kịch bản và thông số video Cocoon](step:ask-d3-video-input) "
                "với kết quả sơ bộ @[4A. Chấm điểm Rubric 6 tiêu chí (Node Viết tiết kiệm)](step:text-d3-rubric-scorer). "
                "Lưu ý: giữ đúng bản sắc Cocoon Vietnam, không áp tài liệu thương hiệu khác của workspace. "
                "Đưa ra quyết định cuối và 2 chỉnh sửa cụ thể."
            )
        },
    },
    {
        "id": "text-d3-final-release",
        "type": "text",
        "label": "6B. Chốt phiếu kiểm định phát hành (0 phí Agent)",
        "position": {"x": 1580, "y": 180},
        "config": {
            "refs": [
                {
                    "ref": "step:ask-d3-video-input",
                    "role": "Reference",
                    "caption": "Kịch bản đầu vào",
                },
                {
                    "ref": "step:text-d3-rubric-scorer",
                    "role": "Reference",
                    "caption": "Trạng thái Rubric",
                },
            ],
            "prompt": (
                "Lập phiếu chốt kết quả kiểm định cho @[1. Nhập kịch bản và thông số video Cocoon](step:ask-d3-video-input) "
                "dựa trên trạng thái @[4A. Chấm điểm Rubric 6 tiêu chí (Node Viết tiết kiệm)](step:text-d3-rubric-scorer) "
                "thành bảng Markdown ngắn gọn."
            ),
        },
    },
]

DAY3_WORKFLOW_EDGES: list[dict[str, Any]] = [
    {"id": "e1", "source": "ask-d3-video-input", "target": "text-d3-tier0-gate"},
    {"id": "e2", "source": "text-d3-tier0-gate", "target": "if-d3-tier0-route"},
    {"id": "e3", "source": "if-d3-tier0-route", "target": "text-d3-rubric-scorer", "port": "then"},
    {"id": "e4", "source": "if-d3-tier0-route", "target": "text-d3-block-report", "port": "else"},
    {"id": "e5", "source": "text-d3-rubric-scorer", "target": "if-d3-grayzone"},
    {"id": "e6", "source": "if-d3-grayzone", "target": "agent-d3-deep-audit", "port": "then"},
    {"id": "e7", "source": "if-d3-grayzone", "target": "text-d3-final-release", "port": "else"},
]


def build_day3_eval_workflow() -> dict[str, Any]:
    """Sinh đồ thị 8 bước chấm điểm video Cocoon: Tầng 0 -> Node Viết -> chỉ gọi Agent khi vùng xám."""
    return {
        "kind": "pam.workflow",
        "version": 1,
        "exportedAt": "2026-12-30T07:30:00.000Z",
        "workflow": {
            "name": "Cocoon Day 3 - Bộ Chấm Điểm Video 3 Tầng (0-Credit-First)",
            "description": (
                "Đồ thị kiểm định video Cocoon Bí Đao kế thừa phát hiện Day 2: chặn sớm bằng cổng if 0 credit, "
                "chấm Rubric chuẩn bằng Node Viết và chỉ leo thang sang Node Agent (88 cr) khi rơi vùng xám."
            ),
            "graph": {
                "nodes": [dict(n) for n in DAY3_WORKFLOW_NODES],
                "edges": [dict(e) for e in DAY3_WORKFLOW_EDGES],
            },
        },
    }
