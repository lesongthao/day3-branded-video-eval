import { useMemo, useState } from "react";
import { Terminal, FileText, FlaskConical } from "lucide-react";
import { JsonInspector } from "@/components/ui/knowns/json-inspector/json-inspector";
import { CopyTile } from "@/components/ui/knowns/copy-tile";
import { RUBRIC_CRITERIA, UI_COPY, type EvalReport, type Lang } from "@/data/evalContent";

interface RubricAndLoopProps {
  report: EvalReport;
  lang: Lang;
}

export function RubricAndLoop({ report, lang }: RubricAndLoopProps) {
  const copy = UI_COPY[lang];
  const [filter, setFilter] = useState<"ALL" | "HARD" | "SOFT">("ALL");

  const visibleCriteria = useMemo(
    () => RUBRIC_CRITERIA.filter((r) => filter === "ALL" || r.severity === filter),
    [filter]
  );

  return (
    <div className="space-y-16">
      {/* 03: Rubric */}
      <section id="rubric" className="scroll-mt-20 space-y-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">{copy.rubricEyebrow}</p>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">{copy.rubricTitle}</h2>
            <p className="max-w-3xl text-sm text-muted-foreground">{copy.rubricDesc}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(["ALL", "HARD", "SOFT"] as const).map((key) => {
              const label = key === "ALL" ? copy.filterAll : key === "HARD" ? copy.filterHard : copy.filterSoft;
              const active = filter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground">
                <th className="px-4 py-3 font-semibold">Code</th>
                <th className="px-3 py-3 font-semibold">Axis</th>
                <th className="px-3 py-3 font-semibold">{lang === "vi" ? "Kiểm tra nhị phân" : "Atomic binary check"}</th>
                <th className="px-3 py-3 font-semibold">Tier</th>
                <th className="px-3 py-3 font-semibold">Severity</th>
                <th className="px-4 py-3 font-semibold">{lang === "vi" ? "Neo thực nghiệm Day 2" : "Day 2 grounding"}</th>
              </tr>
            </thead>
            <tbody>
              {visibleCriteria.map((r) => (
                <tr key={r.code} className="border-b border-border/60 align-top last:border-b-0">
                  <td className="px-4 py-3 font-mono text-[11.5px] text-foreground whitespace-nowrap">{r.code}</td>
                  <td className="px-3 py-3 text-muted-foreground whitespace-nowrap">{r.axis}</td>
                  <td className="px-3 py-3 text-foreground">{r.check[lang]}</td>
                  <td className="px-3 py-3 text-muted-foreground whitespace-nowrap">{r.tier}</td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        r.severity === "HARD"
                          ? "bg-red-500/15 text-red-700 dark:text-red-300"
                          : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                      }`}
                    >
                      {r.severity === "HARD" ? "Hard" : "Soft"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{r.evidence[lang]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 04: Improvement Loop + Attribution + Knowns UI JsonInspector & CopyTile */}
      <section id="loop" className="scroll-mt-20 space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">{copy.loopEyebrow}</p>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">{copy.loopTitle}</h2>
          <p className="max-w-3xl text-sm text-muted-foreground">{copy.loopDesc}</p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="tabular-open-zero w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground">
                <th className="px-4 py-3 font-semibold">{lang === "vi" ? "Mã lỗi" : "Failure code"}</th>
                <th className="px-3 py-3 text-right font-semibold">{lang === "vi" ? "Số ca" : "Hits"}</th>
                <th className="px-3 py-3 font-semibold">{lang === "vi" ? "Tầng Harness phụ trách" : "Owner harness layer"}</th>
                <th className="px-4 py-3 font-semibold">{lang === "vi" ? "Bản vá kỹ thuật" : "Concrete engineering fix"}</th>
              </tr>
            </thead>
            <tbody>
              {report.attribution.map((row) => (
                <tr key={row.code} className="border-b border-border/60 align-top last:border-b-0">
                  <td className="px-4 py-3 font-mono text-[11.5px] text-foreground whitespace-nowrap">{row.code}</td>
                  <td className="px-3 py-3 text-right font-semibold text-foreground">{row.count}</td>
                  <td className="px-3 py-3 font-medium text-foreground whitespace-nowrap">{row.layer}</td>
                  <td className="px-4 py-3 text-muted-foreground">{row.fix}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground">
              {lang === "vi" ? "1. Chốt giữ tập ẩn hàng tháng" : "1. Monthly holdout ratchet"}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {lang === "vi"
                ? "Kỹ sư gỡ lỗi trên tập công khai (N=80), nhưng quyết định phát hành chạy trên tập ẩn (N=40) xoay vòng 30% mỗi tháng để chống học vẹt."
                : "Engineers debug on the public Dev Set (N=80), while release promotion runs on a blind Private Holdout (N=40) rotated 30% monthly."}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground">
              {lang === "vi" ? "2. Sàn nhiễu A/A và pass^k" : "2. A/A noise floor and pass^k"}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {lang === "vi"
                ? "Đo độ dao động tự nhiên giữa hai lần chạy giống hệt nhau trước, sau đó theo dõi song song pass@3 (khám phá) và pass^3 (ổn định sản xuất)."
                : "Measure natural run-to-run variance first, then track pass@3 (exploration) alongside pass^3 (production consistency)."}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground">
              {lang === "vi" ? "3. Kiểm toán bất đồng hàng tuần" : "3. Weekly disagreement audit"}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {lang === "vi"
                ? "Trích 10 mẫu người chấm và giám khảo lệch nhau (FP + FN) mỗi tuần để phân loại lỗi tiêu chí, thiên lệch VLM hay lỗi gán nhãn."
                : "Sample 10 human-vs-judge disagreements (FP + FN) weekly to separate rubric ambiguity, VLM bias, and annotator errors."}
            </p>
          </div>
        </div>

        {/* Knowns UI JsonInspector + CopyTile */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-7">
            <div>
              <h3 className="text-base font-semibold text-foreground">{copy.inspectTitle}</h3>
              <p className="text-xs text-muted-foreground">{copy.inspectDesc}</p>
            </div>
            <JsonInspector
              value={report}
              label="eval_results.json"
              meta={
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  N={report.metadata.n_items}
                </span>
              }
              defaultExpandDepth={2}
              height={340}
            />
          </div>

          <div className="flex flex-col justify-start gap-3 lg:col-span-5 lg:pt-11">
            <CopyTile
              icon={<FileText className="size-4" />}
              label={copy.copyOneLinerLabel}
              value={copy.oneLiner}
              copyValue={copy.oneLiner}
              copyable
              truncate
              copiedLabel={lang === "vi" ? "Đã sao chép" : "Copied"}
            />
            <CopyTile
              icon={<Terminal className="size-4" />}
              label={copy.copyRunLabel}
              value="python -X utf8 -B -m eval_harness.run_eval"
              mono
              copyable
              truncate
              copiedLabel={lang === "vi" ? "Đã sao chép" : "Copied"}
            />
            <CopyTile
              icon={<FlaskConical className="size-4" />}
              label={copy.copyTestLabel}
              value="python -X utf8 -B -m pytest -q"
              mono
              copyable
              truncate
              copiedLabel={lang === "vi" ? "Đã sao chép" : "Copied"}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
