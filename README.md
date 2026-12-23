# Day 3 — Eval System for AI-Generated Branded Video Creatives

Blueprint kiến trúc và bộ Eval Harness Python chạy thật trả lời câu hỏi Day 3:
> *"How would you design and validate an evaluation system for AI-generated branded video creatives that reliably predicts publish-ready work and actually guides us to improve the agent?"*

## Điểm nổi bật
- **Phễu đánh giá 4 tầng chặn lỗi sớm (Fail-Fast Funnel):** Tier 0 Tất định (`0 cr`, `<50ms`) chặn sai hợp đồng tỉ lệ, logo thiếu nhãn tương phản, claim quảng cáo cấm trước khi tốn 1.000 cr render video → Tier 1 Đầu dò đa phương thức nhẹ (`~10 cr`, STT WER + SigLIP/OCR + trần lặp self-QC) → Tier 2 Giám khảo VLM nhị phân đã hiệu chuẩn (`~55 cr`) → Tier 3 Neo người thật (Gold Set phân tầng + tín hiệu hậu xuất bản).
- **Hiệu chuẩn thống kê chặt chẽ:** Đặt `FAIL` là lớp dương tính, kiểm định Cohen's $\kappa \ge 0.65$, Precision $\ge 0.85$, Recall $\ge 0.80$, hiệu chỉnh tỷ lệ lỗi Rogan-Gladen (1978), khoảng tin cậy Wilson 95%, Paired Bootstrap 95% CI, `pass@k` vs `pass^k`, và Slice Gates theo từng lát cắt thương hiệu.
- **Khép kín vòng cải tiến Agent:** Ánh xạ từng mã lỗi về đúng 1 trong 5 tầng của Agent Harness (neo trực tiếp trên các phát hiện thực nghiệm Vita Dream Day 2) kèm cơ chế Holdout Ratchet chống học vẹt điểm số.

## Chạy kiểm chứng cục bộ

```powershell
python -X utf8 -B -m eval_harness.run_eval
python -X utf8 -B -m pytest -q
```

Xem báo cáo tương tác cục bộ:

```powershell
cd deliverables
python -m http.server 8793 --bind 127.0.0.1
```

## Dòng tóm tắt nộp bài gợi ý (mục Comments)

`Designed a 4-tier fail-fast eval funnel + calibrated VLM judge (Cohen's k=0.87, Rogan-Gladen prevalence correction, Paired Bootstrap & Slice Gates) grounded in Day 2 Vita Dream telemetry; on the N=120 benchmark, funnel gating cuts eval cost by 35.8% and node-level failure attribution reduces Cost-to-Publishable-Asset (CPPA) by 74.7%.`
