# Day 3: Hệ thống Kiểm định Định lượng Video Quảng cáo Cocoon Bí Đao

Bộ đánh giá video quảng cáo thương hiệu 3 tầng (0-Credit-First) được xây dựng mới hoàn toàn từ đầu và nối mạch trực tiếp từ tài sản sống Ngày 1 (`cocoon_smoke_9x16_seedream55.png`, `cocoon_smoke_vo_elev4.mp3`) cùng 4 Probe sống Ngày 2 (`167 credit`, 10/10 giả thuyết xác thực).

## Thành phần chính

1. **Cầu nối thượng nguồn (`video_eval/upstream_bridge.py`):** Đọc trực tiếp hợp đồng `vita-pipeline-contract/v1` (Ngày 1) và `day2-harness-contract/v1` (Ngày 2), sao chép 2 tài sản sống vào `assets/day3/media/` để đo pixel và kiểm định nhị phân MP3 thực tế.
2. **Tầng 0 tất định 0 credit (`video_eval/tier0_gates.py`):** 8 quy tắc chặn sớm gồm Luật 75/2025/QH15, chống trộn `N7 (7%)` với `N15 (15%)`, cam kết 4 Không, thẻ `[...]` Eleven v4, rò nháp suy nghĩ tiếng Anh từ Probe 3 (`Hmm, need to be under 16 words...`) và lệch thương hiệu workspace từ Probe 4 (`Vinsmart Future`), kèm đo thật `CIEDE2000 (ΔE00)` khớp bảng chuẩn Sharma et al. (2005) và kiểm định container MP3.
3. **Tầng 1 Rubric 6 tiêu chí và 12 ca kiểm định (`video_eval/rubric_scorer.py`, `video_eval/benchmark_cases.py`):** 12 ca gồm 4 ca xuất phát trực tiếp từ chạy sống Ngày 1 và Ngày 2 (`4 Đạt`, `1 Vùng xám 79/100`, `7 Chặn Tầng 0`).
4. **Tầng 2 Hiệu chuẩn thống kê (`video_eval/calibration.py`):** Tính thuần Python **Cohen's Kappa**, **Wilson 95% CI**, **Rogan-Gladen** và **Paired Bootstrap (2.000 lượt, seed 2026)**:
   - Judge V1 (chưa gắn luật Ngày 2): trượt ngưỡng triển khai (`κ < 0,60`).
   - Judge V2 (gắn Tầng 0 + Rubric Cocoon): đạt `κ = 1,000`, `Precision = 100%`, `Recall = 100%`.
   - Paired Bootstrap hai phía (Baseline 4/12 đạt so với Calibrated 11/12 đạt): `p = 0,001`; định tuyến 3 tầng tiết kiệm `77,46%` credit (`238 cr` so với `1.056 cr` gọi Agent toàn bộ theo đơn giá thực đo `30 cr` so với `88 cr` của Probe 4).
5. **Workflow kiểm định sống (`assets/day3/cocoon-day3-video-eval-workflow.json`):** 8 bước / 7 cạnh chuẩn `pam.workflow` v1 (0 lỗi kiểm định tĩnh), dùng cổng `if` 0 credit để chỉ gọi Node Agent khi điểm rơi vùng xám.
6. **Hợp đồng bàn giao Ngày 4 (`data/day3/day3_eval_contract.json`):** Chuyển danh sách 8 ca lỗi và vùng xám trực tiếp sang đường ống tự sửa Ngày 4.

## Kiểm thử và đóng gói cục bộ

```powershell
python -X utf8 -B -m video_eval.build_artifacts
python -X utf8 -B -m pytest -v
cd web
npm ci
npm run build
```
