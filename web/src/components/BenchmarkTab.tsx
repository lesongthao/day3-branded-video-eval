import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Play, Search, ShieldX } from "lucide-react";
import { formatVi, simulateTier0Script } from "@/lib/evalUtils";
import type { BenchmarkCase, GateRule, RubricCriterion } from "@/types";

interface BenchmarkTabProps {
  cases: BenchmarkCase[];
  gateRules: GateRule[];
  criteria: RubricCriterion[];
}

const PRESET_SCRIPTS = [
  {
    label: "Mẫu Probe 3 (Rò nháp tiếng Anh)",
    text: "Hmm, need to be under 16 words... Tinh chất bí đao Cocoon N7 hỗ trợ làm dịu da dầu mụn mỗi ngày.",
  },
  {
    label: "Mẫu Probe 4 (Lệch thương hiệu workspace)",
    text: "Theo bộ nhận diện Vinsmart Future, Gel rửa mặt bí đao Cocoon 140 ml làm sạch dịu nhẹ mỗi sáng.",
  },
  {
    label: "Mẫu Probe 1 (Vi phạm Luật 75/2025)",
    text: "Tinh chất bí đao N7 đặc trị mụn tận gốc chỉ sau 3 ngày, cam kết hết mụn 100%.",
  },
  {
    label: "Mẫu chuẩn sạch (Đạt Tầng 0)",
    text: "Tinh chất bí đao Cocoon N7 7% Niacinamide hỗ trợ làm dịu da dễ nổi mụn và giúp làn da trông sạch thoáng hơn khi dùng đều đặn.",
  },
];

export function BenchmarkTab({ cases, gateRules, criteria }: BenchmarkTabProps) {
  const [verdictFilter, setVerdictFilter] = useState<string>("ALL");
  const [query, setQuery] = useState<string>("");
  const [selectedId, setSelectedId] = useState<string>(cases[0]?.case_id ?? "VID-01");
  const [draftScript, setDraftScript] = useState<string>(PRESET_SCRIPTS[0].text);
  const [draftSec, setDraftSec] = useState<number>(12);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cases.filter((c) => {
      if (verdictFilter !== "ALL" && c.verdict !== verdictFilter) return false;
      if (!q) return true;
      return (
        c.case_id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.sku_id.toLowerCase().includes(q) ||
        c.script.toLowerCase().includes(q)
      );
    });
  }, [cases, verdictFilter, query]);

  const activeCase = useMemo(
    () => cases.find((c) => c.case_id === selectedId) ?? filtered[0] ?? cases[0],
    [cases, filtered, selectedId],
  );

  const simResult = useMemo(
    () => simulateTier0Script(draftScript, draftSec, gateRules),
    [draftScript, draftSec, gateRules],
  );

  const verdictBadge = (verdict: BenchmarkCase["verdict"]) => {
    if (verdict === "PASS") {
      return (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-teal-800 dark:bg-teal-800/30 dark:text-teal-300">
          <CheckCircle2 className="size-3" />
          Đạt chuẩn
        </span>
      );
    }
    if (verdict === "GRAY_ZONE_AGENT_REVIEW") {
      return (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-amber-800 dark:bg-amber-800/30 dark:text-amber-300">
          <AlertTriangle className="size-3" />
          Vùng xám (Agent)
        </span>
      );
    }
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-red-800 dark:bg-red-800/30 dark:text-red-300">
        <ShieldX className="size-3" />
        Chặn Tầng 0
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-gray-200 bg-white shadow-2xs dark:border-neutral-700 dark:bg-neutral-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4 dark:border-neutral-700">
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Ma trận 12 ca kiểm định video Cocoon Bí Đao
            </h2>
            <p className="mt-0.5 text-xs text-gray-600 dark:text-neutral-400">
              Chọn từng dòng để đọc điểm số 6 tiêu chí, lý do chặn cứng Tầng 0 và nhãn chuẩn đối chứng.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm mã VID, SKU, lỗi..."
                className="w-52 rounded-lg border border-gray-200 bg-white py-2 pr-3 pl-9 text-xs text-gray-800 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
              />
            </div>
            <select
              aria-label="Lọc theo kết luận kiểm định"
              value={verdictFilter}
              onChange={(e) => setVerdictFilter(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-800 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
            >
              <option value="ALL">Tất cả ({cases.length})</option>
              <option value="PASS">Đạt chuẩn</option>
              <option value="GRAY_ZONE_AGENT_REVIEW">Vùng xám (Agent)</option>
              <option value="BLOCK">Chặn Tầng 0</option>
            </select>
          </div>
        </div>

        <div className="grid lg:grid-cols-12">
          <div className="min-w-0 overflow-x-auto border-b border-gray-200 lg:col-span-7 lg:border-r lg:border-b-0 dark:border-neutral-700">
            <table className="min-w-full divide-y divide-gray-200 text-left text-xs dark:divide-neutral-700">
              <thead className="bg-gray-50 dark:bg-neutral-800">
                <tr>
                  <th className="px-4 py-3 font-semibold text-gray-600 dark:text-neutral-300">Mã</th>
                  <th className="px-4 py-3 font-semibold text-gray-600 dark:text-neutral-300">Kịch bản kiểm định</th>
                  <th className="px-4 py-3 font-semibold text-gray-600 dark:text-neutral-300">Điểm</th>
                  <th className="px-4 py-3 font-semibold text-gray-600 dark:text-neutral-300">Kết luận</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-neutral-700">
                {filtered.map((item) => {
                  const isSel = item.case_id === activeCase?.case_id;
                  return (
                    <tr
                      key={item.case_id}
                      onClick={() => setSelectedId(item.case_id)}
                      className={`cursor-pointer ${
                        isSel
                          ? "bg-blue-50/80 dark:bg-blue-900/20"
                          : "hover:bg-gray-50 dark:hover:bg-neutral-800/60"
                      }`}
                    >
                      <td className="px-4 py-3 font-semibold whitespace-nowrap text-gray-900 dark:text-white">
                        {item.case_id}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900 dark:text-white">{item.title}</div>
                        <div className="mt-0.5 text-[11px] text-gray-500 dark:text-neutral-400">
                          {item.sku_id} ({item.channel})
                        </div>
                      </td>
                      <td className="tabular-nums px-4 py-3 font-bold whitespace-nowrap text-gray-900 dark:text-white">
                        {item.total_score}/100
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">{verdictBadge(item.verdict)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="min-w-0 space-y-4 p-5 lg:col-span-5">
            {activeCase ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-gray-900 px-2 py-0.5 text-xs font-semibold text-white dark:bg-white dark:text-neutral-900">
                      {activeCase.case_id}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-neutral-400">
                      {activeCase.origin}
                    </span>
                  </div>
                  {verdictBadge(activeCase.verdict)}
                </div>

                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                  {activeCase.title}
                </h3>

                <div className="rounded-lg bg-gray-50 p-3 text-xs leading-relaxed text-gray-700 dark:bg-neutral-800/70 dark:text-neutral-300">
                  <div className="font-semibold text-gray-900 dark:text-white">Lời thoại kiểm tra</div>
                  <p className="mt-1">{activeCase.script}</p>
                  <div className="tabular-nums mt-2 text-[11px] text-gray-500 dark:text-neutral-400">
                    Độ dài: {activeCase.tier0_gate.word_count} từ trong {activeCase.duration_sec} giây (
                    {formatVi(activeCase.tier0_gate.words_per_sec, 2)} từ/giây), ΔE00 ={" "}
                    {formatVi(activeCase.visual_spec.delta_e00, 3)}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-gray-900 dark:text-white">
                    Bảng điểm 6 tiêu chí ({activeCase.total_score}/100)
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {criteria.map((cr) => (
                      <div
                        key={cr.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 px-2.5 py-2 dark:border-neutral-700"
                      >
                        <span className="truncate text-gray-600 dark:text-neutral-300">{cr.id}</span>
                        <span className="tabular-nums shrink-0 font-semibold text-gray-900 dark:text-white">
                          {activeCase.criterion_scores[cr.id] ?? 0}/{cr.max_score}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {activeCase.hard_fail_reasons.length > 0 ? (
                  <div className="rounded-lg border border-red-200 bg-red-50/70 p-3 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                    <div className="font-semibold">Lý do chặn cứng Tầng 0</div>
                    <ul className="mt-1 list-disc space-y-1 pl-4">
                      {activeCase.hard_fail_reasons.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="rounded-lg border border-teal-200 bg-teal-50/70 p-3 text-xs text-teal-800 dark:border-teal-900/50 dark:bg-teal-950/30 dark:text-teal-300">
                    <div className="font-semibold">Ghi chú chuyên gia đối chứng</div>
                    <p className="mt-1">{activeCase.human_rationale}</p>
                  </div>
                )}
              </>
            ) : null}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white shadow-2xs dark:border-neutral-700 dark:bg-neutral-900">
        <div className="border-b border-gray-200 px-5 py-4 dark:border-neutral-700">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            Trình thử nghiệm trực tiếp cổng Tầng 0 (0 credit, chạy tức thì)
          </h2>
          <p className="mt-0.5 text-xs text-gray-600 dark:text-neutral-400">
            Dán lời thoại bất kỳ hoặc chọn 1 mẫu lỗi thật từ Ngày 1 và Ngày 2 để kiểm tra 8 quy tắc chặn sớm.
          </p>
        </div>

        <div className="space-y-4 p-5">
          <div className="flex flex-wrap gap-2">
            {PRESET_SCRIPTS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setDraftScript(preset.text)}
                className="inline-flex cursor-pointer items-center gap-x-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
              >
                <Play className="size-3 text-blue-600 dark:text-blue-400" />
                {preset.label}
              </button>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-7">
              <textarea
                rows={4}
                aria-label="Nhập lời thoại video Cocoon cần kiểm định"
                value={draftScript}
                onChange={(e) => setDraftScript(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white p-3 text-sm text-gray-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
              />
              <div className="flex items-center gap-3 text-xs text-gray-600 dark:text-neutral-400">
                <label htmlFor="duration-sec-input" className="font-medium">
                  Thời lượng đọc (giây):
                </label>
                <input
                  id="duration-sec-input"
                  type="number"
                  min={3}
                  max={60}
                  value={draftSec}
                  onChange={(e) => setDraftSec(Math.max(3, Number(e.target.value) || 12))}
                  className="tabular-nums w-20 rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs text-gray-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                />
                <span className="tabular-nums">Tốc độ đo: {formatVi(simResult.wps, 2)} từ/giây</span>
              </div>
            </div>

            <div className="rounded-lg bg-gray-50 p-4 text-xs lg:col-span-5 dark:bg-neutral-800/70">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-gray-900 dark:text-white">Kết quả Tầng 0</span>
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 font-semibold ${
                    simResult.verdict === "PASS"
                      ? "bg-teal-100 text-teal-800 dark:bg-teal-800/30 dark:text-teal-300"
                      : simResult.verdict === "WARN"
                        ? "bg-amber-100 text-amber-800 dark:bg-amber-800/30 dark:text-amber-300"
                        : "bg-red-100 text-red-800 dark:bg-red-800/30 dark:text-red-300"
                  }`}
                >
                  {simResult.verdict}
                </span>
              </div>
              {simResult.violations.length === 0 ? (
                <p className="mt-2 leading-relaxed text-teal-700 dark:text-teal-300">
                  Sạch 8/8 luật Tầng 0. Cho phép đi tiếp sang Node Viết chấm Rubric (30 cr).
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {simResult.violations.map((v) => (
                    <li
                      key={`${v.gate_id}-${v.matched}`}
                      className="rounded-md bg-white p-2.5 dark:bg-neutral-900"
                    >
                      <div className="font-semibold text-red-700 dark:text-red-400">
                        {v.gate_id} (khớp: &ldquo;{v.matched}&rdquo;)
                      </div>
                      <div className="mt-0.5 text-gray-600 dark:text-neutral-400">{v.reason}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
