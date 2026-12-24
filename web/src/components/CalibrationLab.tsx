import { useMemo, useState } from "react";
import { FunnelChart } from "@/components/ui/knowns/blocks/analytics/funnel-chart";
import { Slider } from "@/components/ui/knowns/slider";
import { UI_COPY, type EvalReport, type Lang } from "@/data/evalContent";

interface CalibrationLabProps {
  report: EvalReport;
  lang: Lang;
}

export function CalibrationLab({ report, lang }: CalibrationLabProps) {
  const copy = UI_COPY[lang];
  const [sensitivity, setSensitivity] = useState(0.91);
  const [specificity, setSpecificity] = useState(0.95);
  const [prevalence, setPrevalence] = useState(0.49);
  const [retryCap, setRetryCap] = useState(2);

  const stops = report.funnel_economics.tier_stops;
  const nTotal = report.metadata.n_items;
  const afterT0 = nTotal - (stops["Tier 0 (Deterministic)"] ?? 0);
  const afterT1 = afterT0 - (stops["Tier 1 (Multimodal Probes)"] ?? 0);
  const afterT2 = stops["PASS (Publish-Ready)"] ?? 0;

  const funnelSteps = useMemo(
    () => [
      { label: lang === "vi" ? "Ứng viên đầu vào" : "All generated candidates", n: nTotal },
      { label: lang === "vi" ? "Qua Tầng 0 (Tất định, 0 cr)" : "Cleared Tier 0 (0 cr)", n: afterT0 },
      { label: lang === "vi" ? "Qua Tầng 1 (STT + SigLIP)" : "Cleared Tier 1 (10 cr)", n: afterT1 },
      { label: lang === "vi" ? "Đạt xuất bản (VLM Tầng 2)" : "Publish-ready (Tier 2 pass)", n: afterT2 },
    ],
    [lang, nTotal, afterT0, afterT1, afterT2]
  );

  const sim = useMemo(() => {
    const tp = prevalence * sensitivity;
    const tn = (1 - prevalence) * specificity;
    const fp = (1 - prevalence) * (1 - specificity);
    const pObs = tp + fp;
    const po = tp + tn;
    const pe = prevalence * pObs + (1 - prevalence) * (1 - pObs);
    const kappa = pe >= 0.9999 ? 0 : (po - pe) / (1 - pe);
    const precision = pObs > 0 ? tp / pObs : 0;
    const rg =
      sensitivity + specificity > 1
        ? Math.min(1, Math.max(0, (pObs + specificity - 1) / (sensitivity + specificity - 1)))
        : 0;
    const publishRate = Math.max(0.1, 1 - prevalence);
    const avgCostPerRun = 1050 + retryCap * 140 * prevalence;
    const cppa = avgCostPerRun / publishRate;
    const gatePass = kappa >= 0.6 && precision >= 0.8 && sensitivity >= 0.7;
    return { pObs, kappa, precision, rg, cppa, gatePass };
  }, [sensitivity, specificity, prevalence, retryCap]);

  const cal = report.calibration;
  const cm = cal.confusion_matrix;
  const ab = report.ab_release_gate;

  return (
    <section id="lab" className="scroll-mt-20 space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">{copy.labEyebrow}</p>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">{copy.labTitle}</h2>
        <p className="max-w-3xl text-sm text-muted-foreground">{copy.labDesc}</p>
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
          {copy.synthNotice}
        </div>
      </div>

      {/* Funnel Chart + Confusion Matrix */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-foreground">{copy.funnelTitle}</h3>
              <p className="text-xs text-muted-foreground">{copy.funnelDesc}</p>
            </div>
            <span className="tabular-open-zero shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              -{report.funnel_economics.eval_cost_savings_pct.toFixed(1)}% cost
            </span>
          </div>
          <FunnelChart
            steps={funnelSteps}
            unit="clips"
            dropLabel={lang === "vi" ? "Chặn nhiều nhất" : "Largest drop"}
          />
          <p className="tabular-open-zero mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
            {report.funnel_economics.funnel_eval_credits.toLocaleString()} cr vs{" "}
            {report.funnel_economics.naive_full_vlm_credits.toLocaleString()} cr naive full-VLM pass.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-foreground">
                {lang === "vi" ? "Ma trận nhầm lẫn Gold Set (N = 120)" : "Gold-set confusion matrix (N = 120)"}
              </h3>
              <p className="text-xs text-muted-foreground">
                {lang === "vi" ? "FAIL là lớp dương tính (nhiệm vụ giám khảo là bắt lỗi)." : "FAIL is the positive class (defect detection)."}
              </p>
            </div>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {cal.calibration_gate_passed ? "Gate pass" : "Blocked"}
            </span>
          </div>

          <div className="tabular-open-zero grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-muted/40 p-3.5">
              <div className="text-2xl font-bold text-foreground">{cm.tp}</div>
              <div className="text-xs text-muted-foreground">TP (Human FAIL, Judge FAIL)</div>
            </div>
            <div className="rounded-xl border border-border bg-muted/40 p-3.5">
              <div className="text-2xl font-bold text-foreground">{cm.fp}</div>
              <div className="text-xs text-muted-foreground">FP (Human PASS, Judge FAIL)</div>
            </div>
            <div className="rounded-xl border border-border bg-muted/40 p-3.5">
              <div className="text-2xl font-bold text-foreground">{cm.fn}</div>
              <div className="text-xs text-muted-foreground">FN (Human FAIL, Judge PASS)</div>
            </div>
            <div className="rounded-xl border border-border bg-muted/40 p-3.5">
              <div className="text-2xl font-bold text-foreground">{cm.tn}</div>
              <div className="text-xs text-muted-foreground">TN (Human PASS, Judge PASS)</div>
            </div>
          </div>

          <div className="tabular-open-zero mt-4 space-y-1.5 border-t border-border pt-3 text-xs text-muted-foreground">
            <div>
              Cohen&apos;s k = <strong className="text-foreground">{cal.cohen_kappa.toFixed(4)}</strong> | Precision ={" "}
              <strong className="text-foreground">{(cal.precision * 100).toFixed(1)}%</strong> | Recall ={" "}
              <strong className="text-foreground">{(cal.recall * 100).toFixed(1)}%</strong> | Specificity ={" "}
              <strong className="text-foreground">{(cal.specificity * 100).toFixed(1)}%</strong>
            </div>
            <div>
              Observed defect rate: <strong className="text-foreground">{(cal.observed_defect_rate * 100).toFixed(2)}%</strong>{" "}
              to Rogan-Gladen corrected:{" "}
              <strong className="text-primary">{(cal.rogan_gladen_corrected_defect_rate * 100).toFixed(2)}%</strong>{" "}
              (true: {(cal.true_defect_rate * 100).toFixed(2)}%)
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Knowns UI Slider Simulator */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="mb-5">
          <h3 className="text-base font-semibold text-foreground">{copy.simTitle}</h3>
          <p className="text-xs text-muted-foreground">{copy.simDesc}</p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-5">
            <Slider
              label={lang === "vi" ? "Độ nhạy giám khảo (Recall trên FAIL)" : "Judge sensitivity (Recall on FAIL)"}
              value={sensitivity}
              onValueChange={setSensitivity}
              min={0.55}
              max={0.99}
              step={0.01}
              formatValue={(v) => v.toFixed(2)}
              tooltip
            />
            <Slider
              label={lang === "vi" ? "Độ đặc hiệu giám khảo (Specificity)" : "Judge specificity (True PASS rate)"}
              value={specificity}
              onValueChange={setSpecificity}
              min={0.55}
              max={0.99}
              step={0.01}
              formatValue={(v) => v.toFixed(2)}
              tooltip
            />
            <Slider
              label={lang === "vi" ? "Tỷ lệ lỗi nền thực tế (p_true)" : "True defect prevalence (p_true)"}
              value={prevalence}
              onValueChange={setPrevalence}
              min={0.1}
              max={0.8}
              step={0.01}
              formatValue={(v) => `${Math.round(v * 100)}%`}
              tooltip
            />
            <Slider
              label={lang === "vi" ? "Trần vòng lặp tự hậu kiểm" : "Self-QC retry cap"}
              value={retryCap}
              onValueChange={setRetryCap}
              min={1}
              max={6}
              step={1}
              marks={[1, 2, 3, 4, 5, 6]}
              formatValue={(v) => `${v}x`}
            />
          </div>

          <div className="tabular-open-zero grid grid-cols-2 gap-3 content-start">
            <div className="rounded-xl border border-border bg-muted/35 p-4">
              <div className="text-xs font-medium text-muted-foreground">Simulated Cohen&apos;s k</div>
              <div className={`mt-1 text-2xl font-bold ${sim.gatePass ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
                {sim.kappa.toFixed(3)}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                {sim.gatePass ? "Calibration gate: pass" : "Blocked: re-tune rubric"}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-muted/35 p-4">
              <div className="text-xs font-medium text-muted-foreground">Rogan-Gladen recovery</div>
              <div className="mt-1 text-2xl font-bold text-foreground">
                {(sim.pObs * 100).toFixed(1)}% to {(sim.rg * 100).toFixed(1)}%
              </div>
              <div className="mt-1 text-xs text-muted-foreground">True prevalence: {(prevalence * 100).toFixed(1)}%</div>
            </div>
            <div className="rounded-xl border border-border bg-muted/35 p-4">
              <div className="text-xs font-medium text-muted-foreground">Simulated precision</div>
              <div className="mt-1 text-2xl font-bold text-foreground">{(sim.precision * 100).toFixed(1)}%</div>
              <div className="mt-1 text-xs text-muted-foreground">Target &gt;= 80.0%</div>
            </div>
            <div className="rounded-xl border border-border bg-muted/35 p-4">
              <div className="text-xs font-medium text-muted-foreground">Projected CPPA</div>
              <div className="mt-1 text-2xl font-bold text-primary">{Math.round(sim.cppa).toLocaleString()} cr</div>
              <div className="mt-1 text-xs text-muted-foreground">Max {retryCap} retries / video</div>
            </div>
          </div>
        </div>
      </div>

      {/* Slice Gates & A/B Release Gate */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="text-base font-semibold text-foreground">{copy.sliceTitle}</h3>
          <p className="mb-4 text-xs text-muted-foreground">{copy.sliceDesc}</p>
          <div className="overflow-x-auto">
            <table className="tabular-open-zero w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-2 pr-3 font-semibold">Slice</th>
                  <th className="py-2 px-2 text-right font-semibold">N</th>
                  <th className="py-2 px-2 text-right font-semibold">k</th>
                  <th className="py-2 px-2 text-right font-semibold">P</th>
                  <th className="py-2 px-2 text-right font-semibold">R</th>
                  <th className="py-2 pl-2 font-semibold">Gate</th>
                </tr>
              </thead>
              <tbody>
                {report.slice_gates.map((s) => (
                  <tr key={s.slice} className="border-b border-border/60 last:border-b-0">
                    <td className="py-2.5 pr-3 font-medium text-foreground">{s.slice}</td>
                    <td className="py-2.5 px-2 text-right text-muted-foreground">{s.n}</td>
                    <td className="py-2.5 px-2 text-right font-semibold text-foreground">{s.kappa.toFixed(3)}</td>
                    <td className="py-2.5 px-2 text-right text-foreground">{(s.precision * 100).toFixed(1)}%</td>
                    <td className="py-2.5 px-2 text-right text-foreground">{(s.recall * 100).toFixed(1)}%</td>
                    <td className="py-2.5 pl-2">
                      <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        {s.gate_pass ? "Pass" : "Fail"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="text-base font-semibold text-foreground">{copy.abTitle}</h3>
          <p className="mb-4 text-xs text-muted-foreground">{copy.abDesc}</p>
          <div className="tabular-open-zero grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-muted/35 p-3.5">
              <div className="text-xs text-muted-foreground">Agent v1 publish rate</div>
              <div className="mt-1 text-xl font-bold text-foreground">{(ab.v1_publish_rate * 100).toFixed(1)}%</div>
              <div className="mt-1 text-[11px] text-muted-foreground">
                Wilson 95%: [{(ab.v1_wilson_95[0] * 100).toFixed(1)}%, {(ab.v1_wilson_95[1] * 100).toFixed(1)}%]
              </div>
            </div>
            <div className="rounded-xl border border-border bg-muted/35 p-3.5">
              <div className="text-xs text-muted-foreground">Agent v2 publish rate</div>
              <div className="mt-1 text-xl font-bold text-emerald-600 dark:text-emerald-400">
                {(ab.v2_publish_rate * 100).toFixed(1)}%
              </div>
              <div className="mt-1 text-[11px] text-muted-foreground">
                Wilson 95%: [{(ab.v2_wilson_95[0] * 100).toFixed(1)}%, {(ab.v2_wilson_95[1] * 100).toFixed(1)}%]
              </div>
            </div>
            <div className="rounded-xl border border-border bg-muted/35 p-3.5">
              <div className="text-xs text-muted-foreground">v1 pass@3 / pass^3</div>
              <div className="mt-1 text-xl font-bold text-foreground">
                {(ab.reliability_k3.v1_pass_at_3 * 100).toFixed(1)}% / {(ab.reliability_k3.v1_pass_hat_3 * 100).toFixed(1)}%
              </div>
              <div className="mt-1 text-[11px] text-muted-foreground">Explore vs production</div>
            </div>
            <div className="rounded-xl border border-border bg-muted/35 p-3.5">
              <div className="text-xs text-muted-foreground">v2 pass@3 / pass^3</div>
              <div className="mt-1 text-xl font-bold text-primary">
                {(ab.reliability_k3.v2_pass_at_3 * 100).toFixed(1)}% / {(ab.reliability_k3.v2_pass_hat_3 * 100).toFixed(1)}%
              </div>
              <div className="mt-1 text-[11px] text-muted-foreground">pass^3 increases 2.8x</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
