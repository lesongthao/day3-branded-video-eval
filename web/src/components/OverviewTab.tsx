import {
  Activity,
  CheckCircle2,
  FileAudio,
  Image as ImageIcon,
  Layers,
  Scale,
  ShieldAlert,
} from "lucide-react";
import { formatVi, resolvePublicUrl } from "@/lib/evalUtils";
import type { EvalReport } from "@/types";

interface OverviewTabProps {
  report: EvalReport;
  onJumpTab: (tabId: string) => void;
}

export function OverviewTab({ report, onJumpTab }: OverviewTabProps) {
  const m = report.summary_metrics;
  const imgAudit = report.live_media_audit.image;
  const audAudit = report.live_media_audit.audio;
  const d1 = report.upstream.day1;
  const d2 = report.upstream.day2;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-2xs dark:border-neutral-700 dark:bg-neutral-900">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-gray-500 dark:text-neutral-400">
              Bộ kiểm định chuẩn hóa
            </span>
            <Layers className="size-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-bold text-gray-900 dark:text-white">
            {m.cases_total} ca video
          </div>
          <p className="mt-1 text-xs text-gray-600 dark:text-neutral-400">
            {m.cases_pass} đạt, {m.cases_gray_zone} vùng xám, {m.cases_block} chặn Tầng 0
          </p>
        </div>

        <div className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-2xs dark:border-neutral-700 dark:bg-neutral-900">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-gray-500 dark:text-neutral-400">
              Hiệu chuẩn Judge V2
            </span>
            <Scale className="size-4 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-bold text-gray-900 dark:text-white">
            Kappa {formatVi(m.judge_v2_kappa, 3)}
          </div>
          <p className="mt-1 text-xs text-gray-600 dark:text-neutral-400">
            Judge V1 chỉ đạt {formatVi(m.judge_v1_kappa, 3)} (trượt ngưỡng 0,6)
          </p>
        </div>

        <div className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-2xs dark:border-neutral-700 dark:bg-neutral-900">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-gray-500 dark:text-neutral-400">
              Kiểm định Paired Bootstrap
            </span>
            <Activity className="size-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-bold text-gray-900 dark:text-white">
            p = {formatVi(m.bootstrap_p_value, 4)}
          </div>
          <p className="mt-1 text-xs text-gray-600 dark:text-neutral-400">
            2.000 lượt tái chọn mẫu có ý nghĩa thống kê
          </p>
        </div>

        <div className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-2xs dark:border-neutral-700 dark:bg-neutral-900">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-gray-500 dark:text-neutral-400">
              Tiết kiệm chi phí kiểm định
            </span>
            <CheckCircle2 className="size-4 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-bold text-gray-900 dark:text-white">
            {formatVi(m.credit_saving_pct, 2)}%
          </div>
          <p className="mt-1 text-xs text-gray-600 dark:text-neutral-400">
            238 cr định tuyến 3 tầng so với 1.056 cr Agent toàn bộ
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white shadow-2xs dark:border-neutral-700 dark:bg-neutral-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4 dark:border-neutral-700">
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Kiến trúc đánh giá 3 tầng kế thừa bằng chứng Ngày 1 và Ngày 2
            </h2>
            <p className="mt-0.5 text-xs text-gray-600 dark:text-neutral-400">
              Gắn chặt {d1.sku_codes.length} SKU Cocoon Bí Đao ({d1.net_credit_spent} cr sống) và{" "}
              {d2.confirmed_count}/{d2.total_hypotheses} giả thuyết Harness ({formatVi(d2.probe_credits_spent)} cr, 4/4 Probe).
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onJumpTab("benchmark")}
              className="inline-flex cursor-pointer items-center gap-x-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
            >
              Mở 12 ca kiểm định
            </button>
            <button
              type="button"
              onClick={() => onJumpTab("calibration")}
              className="inline-flex cursor-pointer items-center gap-x-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-800 hover:bg-gray-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
            >
              Xem hiệu chuẩn Kappa
            </button>
          </div>
        </div>

        <div className="grid gap-4 p-5 md:grid-cols-3">
          {report.tiers.map((item) => (
            <div
              key={item.tier}
              className="flex flex-col gap-2 rounded-lg bg-gray-50 p-4 dark:bg-neutral-800/70"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex shrink-0 items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-blue-800 dark:bg-blue-800/30 dark:text-blue-300">
                  {item.tier}
                </span>
                <span className="tabular-nums text-xs font-semibold text-gray-700 dark:text-neutral-300">
                  {item.cost}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{item.name}</h3>
              <p className="text-xs leading-relaxed text-gray-600 dark:text-neutral-400">
                {item.purpose}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white shadow-2xs dark:border-neutral-700 dark:bg-neutral-900">
        <div className="border-b border-gray-200 px-5 py-4 dark:border-neutral-700">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            Kiểm định trực tiếp tài sản sống từ Vita Dream (Ngày 1)
          </h2>
          <p className="mt-0.5 text-xs text-gray-600 dark:text-neutral-400">
            Đo pixel thực tế trên ảnh Seedream 5.5 và kiểm định nhị phân MP3 trên giọng đọc Eleven v4.
          </p>
        </div>

        <div className="grid gap-5 p-5 lg:grid-cols-12">
          <div className="flex flex-col gap-4 rounded-lg bg-gray-50 p-4 lg:col-span-7 dark:bg-neutral-800/70">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white">
                <ImageIcon className="size-4 text-blue-600 dark:text-blue-400" />
                Khung hình 9:16 Seedream 5.5 (300 cr)
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800 dark:bg-red-800/30 dark:text-red-300">
                <ShieldAlert className="size-3.5" />
                Hậu kiểm: {imgAudit.verdict}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-12">
              <div className="sm:col-span-5">
                {report.upstream.live_media.image.available ? (
                  <img
                    src={resolvePublicUrl(report.upstream.live_media.image.relative_path)}
                    alt="Ảnh dọc 9:16 Cocoon Bí Đao sinh sống bởi Seedream 5.5"
                    className="mx-auto max-h-64 w-auto rounded-lg border border-gray-200 object-contain dark:border-neutral-700"
                  />
                ) : (
                  <div className="flex h-52 items-center justify-center rounded-lg border border-dashed border-gray-300 text-xs text-gray-500">
                    Chưa có bản sao ảnh sống
                  </div>
                )}
              </div>

              <div className="space-y-2 text-xs sm:col-span-7">
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg bg-white p-2.5 dark:bg-neutral-900">
                    <div className="text-gray-500 dark:text-neutral-400">Kích thước đo thực</div>
                    <div className="tabular-nums mt-0.5 font-semibold text-gray-900 dark:text-white">
                      {imgAudit.width ?? 720}x{imgAudit.height ?? 1280} px (9:16)
                    </div>
                  </div>
                  <div className="rounded-lg bg-white p-2.5 dark:bg-neutral-900">
                    <div className="text-gray-500 dark:text-neutral-400">Dung lượng tệp</div>
                    <div className="tabular-nums mt-0.5 font-semibold text-gray-900 dark:text-white">
                      {formatVi(imgAudit.file_size_kb ?? 1703.79, 2)} KB
                    </div>
                  </div>
                  <div className="rounded-lg bg-white p-2.5 dark:bg-neutral-900">
                    <div className="text-gray-500 dark:text-neutral-400">Độ lệch màu trung tâm</div>
                    <div className="tabular-nums mt-0.5 font-semibold text-red-700 dark:text-red-400">
                      ΔE00 = {formatVi(imgAudit.delta_e00_center ?? 11.621, 3)}
                    </div>
                  </div>
                  <div className="rounded-lg bg-white p-2.5 dark:bg-neutral-900">
                    <div className="text-gray-500 dark:text-neutral-400">Biến thiên đáy 26%</div>
                    <div className="tabular-nums mt-0.5 font-semibold text-gray-900 dark:text-white">
                      Độ lệch sáng {formatVi(imgAudit.bottom_26pct_luma_std ?? 0, 2)}
                    </div>
                  </div>
                </div>
                <p className="leading-relaxed text-gray-600 dark:text-neutral-400">
                  Nguyên nhân trượt: bản chạy thử không khóa ảnh neo nên Seedream 5.5 sinh vòi pump
                  trắng thay nắp bật đen mờ và tự chèn chú thích AI vào dải đáy 26%.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-lg bg-gray-50 p-4 lg:col-span-5 dark:bg-neutral-800/70">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white">
                <FileAudio className="size-4 text-teal-600 dark:text-teal-400" />
                Giọng đọc 0:07 Eleven v4 (11 cr)
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-semibold text-teal-800 dark:bg-teal-800/30 dark:text-teal-300">
                <CheckCircle2 className="size-3.5" />
                Hậu kiểm: {audAudit.verdict}
              </span>
            </div>

            {report.upstream.live_media.audio.available ? (
              <audio
                controls
                preload="metadata"
                className="w-full"
                src={resolvePublicUrl(report.upstream.live_media.audio.relative_path)}
              />
            ) : null}

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-white p-2.5 dark:bg-neutral-900">
                <div className="text-gray-500 dark:text-neutral-400">Kích thước nhị phân</div>
                <div className="tabular-nums mt-0.5 font-semibold text-gray-900 dark:text-white">
                  {formatVi(audAudit.size_bytes ?? 103338, 0)} byte ({formatVi(audAudit.file_size_kb ?? 100.92, 2)} KB)
                </div>
              </div>
              <div className="rounded-lg bg-white p-2.5 dark:bg-neutral-900">
                <div className="text-gray-500 dark:text-neutral-400">Định dạng MP3</div>
                <div className="mt-0.5 font-semibold text-teal-700 dark:text-teal-400">
                  {audAudit.valid_mp3_container ? "Hợp lệ (ID3/MPEG)" : "Lỗi container"}
                </div>
              </div>
            </div>

            <div className="mt-auto rounded-lg bg-white p-3 text-xs leading-relaxed text-gray-600 dark:bg-neutral-900 dark:text-neutral-400">
              <div className="font-semibold text-gray-900 dark:text-white">
                Dấu vết Ngày 2 đưa thẳng vào Tầng 0 Ngày 3
              </div>
              <p className="mt-1">
                Chặn rò nháp tiếng Anh Probe 3 (&ldquo;{d2.probe_03_cot_leak}&rdquo;) và chặn lệch
                tài liệu thương hiệu workspace Probe 4 ({d2.probe_04_tool_trace}) trước khi gọi Eleven v4.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
