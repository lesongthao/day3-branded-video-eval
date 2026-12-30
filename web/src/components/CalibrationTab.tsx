import { CheckCircle2, ShieldAlert, TrendingUp } from "lucide-react";
import { formatPctVi, formatVi } from "@/lib/evalUtils";
import type { CalibrationAudit, JudgeMetrics } from "@/types";

interface CalibrationTabProps {
  calibration: CalibrationAudit;
}

function JudgeCard({ judge }: { judge: JudgeMetrics }) {
  const cm = judge.confusion_matrix;
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-2xs dark:border-neutral-700 dark:bg-neutral-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{judge.judge_name}</h3>
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
            judge.deployable_gate_passed
              ? "bg-teal-100 text-teal-800 dark:bg-teal-800/30 dark:text-teal-300"
              : "bg-red-100 text-red-800 dark:bg-red-800/30 dark:text-red-300"
          }`}
        >
          {judge.deployable_gate_passed ? (
            <>
              <CheckCircle2 className="size-3.5" />
              Đạt chuẩn triển khai
            </>
          ) : (
            <>
              <ShieldAlert className="size-3.5" />
              Cấm triển khai
            </>
          )}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
        <div className="rounded-lg bg-gray-50 p-3 dark:bg-neutral-800/70">
          <div className="text-gray-500 dark:text-neutral-400">Cohen&apos;s Kappa</div>
          <div className="tabular-nums mt-1 text-lg font-bold text-gray-900 dark:text-white">
            {formatVi(judge.cohen_kappa, 3)}
          </div>
        </div>
        <div className="rounded-lg bg-gray-50 p-3 dark:bg-neutral-800/70">
          <div className="text-gray-500 dark:text-neutral-400">Precision</div>
          <div className="tabular-nums mt-1 text-lg font-bold text-gray-900 dark:text-white">
            {formatPctVi(judge.precision)}
          </div>
        </div>
        <div className="rounded-lg bg-gray-50 p-3 dark:bg-neutral-800/70">
          <div className="text-gray-500 dark:text-neutral-400">Recall</div>
          <div className="tabular-nums mt-1 text-lg font-bold text-gray-900 dark:text-white">
            {formatPctVi(judge.recall)}
          </div>
        </div>
        <div className="rounded-lg bg-gray-50 p-3 dark:bg-neutral-800/70">
          <div className="text-gray-500 dark:text-neutral-400">F1 Score</div>
          <div className="tabular-nums mt-1 text-lg font-bold text-gray-900 dark:text-white">
            {formatPctVi(judge.f1)}
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg bg-gray-50 p-3 text-xs dark:bg-neutral-800/70">
          <div className="font-semibold text-gray-900 dark:text-white">Ma trận nhầm lẫn (12 ca)</div>
          <div className="tabular-nums mt-2 grid grid-cols-2 gap-2">
            <div className="rounded bg-white p-2 dark:bg-neutral-900">TP (Đúng Đạt): {cm.tp}</div>
            <div className="rounded bg-white p-2 dark:bg-neutral-900">FP (Lọt Lỗi): {cm.fp}</div>
            <div className="rounded bg-white p-2 dark:bg-neutral-900">FN (Chặn Nhầm): {cm.fn}</div>
            <div className="rounded bg-white p-2 dark:bg-neutral-900">TN (Đúng Chặn): {cm.tn}</div>
          </div>
        </div>

        <div className="space-y-2 rounded-lg bg-gray-50 p-3 text-xs dark:bg-neutral-800/70">
          <div className="font-semibold text-gray-900 dark:text-white">Khoảng tin cậy và hiệu chỉnh</div>
          <div className="tabular-nums flex justify-between">
            <span className="text-gray-600 dark:text-neutral-400">Wilson 95% CI (Accuracy):</span>
            <span className="font-semibold text-gray-900 dark:text-white">
              [{formatPctVi(judge.accuracy_wilson_95ci[0])}, {formatPctVi(judge.accuracy_wilson_95ci[1])}]
            </span>
          </div>
          <div className="tabular-nums flex justify-between">
            <span className="text-gray-600 dark:text-neutral-400">Tỷ lệ đạt quan sát:</span>
            <span className="font-semibold text-gray-900 dark:text-white">
              {formatPctVi(judge.observed_pass_rate)}
            </span>
          </div>
          <div className="tabular-nums flex justify-between">
            <span className="text-gray-600 dark:text-neutral-400">Rogan-Gladen hiệu chỉnh:</span>
            <span className="font-semibold text-blue-700 dark:text-blue-400">
              {formatPctVi(judge.rogan_gladen_true_pass_rate)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CalibrationTab({ calibration }: CalibrationTabProps) {
  const boot = calibration.paired_bootstrap_pipeline_lift;
  const econ = calibration.cost_economics_from_day2;

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-2xs dark:border-neutral-700 dark:bg-neutral-900">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">
          Cổng hiệu chuẩn bộ chấm (ngưỡng triển khai: Kappa &gt;= 0,60, Precision &gt;= 80%, Recall &gt;= 70%)
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-gray-600 dark:text-neutral-400">
          Judge V1 bỏ lọt 3 lỗi thật từ Ngày 1 và Ngày 2 (vòi pump trắng Seedream 5.5, rò nháp tiếng
          Anh Probe 3, lệch thương hiệu Vinsmart Future Probe 4) khiến hệ số Kappa rơi xuống mức cấm
          triển khai. Sau khi gắn Tầng 0 tất định và Rubric khóa SKU, Judge V2 đạt đồng thuận tuyệt đối.
        </p>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <JudgeCard judge={calibration.judge_v1} />
        <JudgeCard judge={calibration.judge_v2} />
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-2xs lg:col-span-6 dark:border-neutral-700 dark:bg-neutral-900">
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white">
            <TrendingUp className="size-4 text-blue-600 dark:text-blue-400" />
            Kiểm định Paired Bootstrap (Pipeline Baseline so với Calibrated)
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
            <div className="rounded-lg bg-gray-50 p-3 dark:bg-neutral-800/70">
              <div className="text-gray-500 dark:text-neutral-400">Tỷ lệ đạt Baseline</div>
              <div className="tabular-nums mt-1 text-lg font-bold text-gray-900 dark:text-white">
                {formatPctVi(boot.baseline_rate)}
              </div>
            </div>
            <div className="rounded-lg bg-gray-50 p-3 dark:bg-neutral-800/70">
              <div className="text-gray-500 dark:text-neutral-400">Tỷ lệ đạt Calibrated</div>
              <div className="tabular-nums mt-1 text-lg font-bold text-teal-700 dark:text-teal-400">
                {formatPctVi(boot.candidate_rate)}
              </div>
            </div>
            <div className="rounded-lg bg-gray-50 p-3 dark:bg-neutral-800/70">
              <div className="text-gray-500 dark:text-neutral-400">Mức tăng (p-value)</div>
              <div className="tabular-nums mt-1 text-lg font-bold text-blue-700 dark:text-blue-400">
                +{formatPctVi(boot.delta)} (p={formatVi(boot.p_value, 4)})
              </div>
            </div>
          </div>
          <p className="tabular-nums mt-3 text-xs text-gray-600 dark:text-neutral-400">
            Khoảng tin cậy 95% độ chênh lệch sau {formatVi(boot.iterations, 0)} lượt tái mẫu (seed{" "}
            {boot.seed}): [{formatPctVi(boot.ci95_low)}, {formatPctVi(boot.ci95_high)}]. Kết luận:{" "}
            {boot.statistically_significant ? "có ý nghĩa thống kê (p < 0,05)." : "chưa đủ ý nghĩa."}
          </p>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-2xs lg:col-span-6 dark:border-neutral-700 dark:bg-neutral-900">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
            Kinh tế học chi phí kiểm định từ số đo Ngày 2 Probe 4
          </h3>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left text-xs dark:divide-neutral-700">
              <thead className="bg-gray-50 dark:bg-neutral-800">
                <tr>
                  <th className="px-3 py-2 font-semibold text-gray-600 dark:text-neutral-300">Chiến lược</th>
                  <th className="px-3 py-2 font-semibold text-gray-600 dark:text-neutral-300">Đơn giá đo</th>
                  <th className="px-3 py-2 font-semibold text-gray-600 dark:text-neutral-300">Tổng 12 ca</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-neutral-700">
                <tr>
                  <td className="px-3 py-2 text-gray-700 dark:text-neutral-300">Gọi Node Agent toàn bộ</td>
                  <td className="tabular-nums px-3 py-2 text-gray-700 dark:text-neutral-300">
                    {formatVi(econ.agent_judge_credits)} cr / ca
                  </td>
                  <td className="tabular-nums px-3 py-2 font-semibold text-red-700 dark:text-red-400">
                    {formatVi(econ.all_agent_12_cases_credits)} cr
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-semibold text-gray-900 dark:text-white">
                    Định tuyến 3 tầng (Tầng 0 + Viết + Agent vùng xám)
                  </td>
                  <td className="tabular-nums px-3 py-2 text-gray-700 dark:text-neutral-300">
                    0 / {formatVi(econ.text_judge_credits)} / {formatVi(econ.agent_judge_credits)} cr
                  </td>
                  <td className="tabular-nums px-3 py-2 font-bold text-teal-700 dark:text-teal-400">
                    {formatVi(econ.tiered_routing_12_cases_credits)} cr (-{formatVi(econ.credit_saving_pct, 2)}%)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-gray-600 dark:text-neutral-400">
            {econ.explanation}
          </p>
        </section>
      </div>
    </div>
  );
}
