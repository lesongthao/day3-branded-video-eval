import { useEffect, useState } from "react";
import { Download, Layers } from "lucide-react";
import { ResolveEntrance } from "@/components/ui/knowns/resolve-entrance";
import { ThemeMorphToggle } from "@/components/ui/knowns/theme-morph-toggle/theme-morph-toggle";
import { EvalRunWorkbench } from "@/components/EvalRunWorkbench";
import { CalibrationLab } from "@/components/CalibrationLab";
import { RubricAndLoop } from "@/components/RubricAndLoop";
import { FALLBACK_REPORT, UI_COPY, type EvalReport, type Lang } from "@/data/evalContent";

export default function App() {
  const [lang, setLang] = useState<Lang>("en");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [report, setReport] = useState<EvalReport>(FALLBACK_REPORT);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const url = `${import.meta.env.BASE_URL}eval_results.json`;
    fetch(url)
      .then((res) => (res.ok ? res.json() : FALLBACK_REPORT))
      .then((data: EvalReport) => {
        if (data?.calibration && data?.funnel_economics) {
          setReport(data);
        }
      })
      .catch(() => {
        setReport(FALLBACK_REPORT);
      });
  }, []);

  const copy = UI_COPY[lang];
  const cal = report.calibration;
  const econ = report.funnel_economics;
  const ab = report.ab_release_gate;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.download = "day3_branded_video_eval_results.json";
    link.click();
    URL.revokeObjectURL(href);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sticky Topbar */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href="#top" className="flex items-center gap-2.5 text-sm font-bold tracking-tight text-foreground">
            <span className="grid size-7 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Layers className="size-4" />
            </span>
            <span>{copy.brand}</span>
          </a>

          <nav className="hidden items-center gap-5 text-xs font-medium text-muted-foreground md:flex">
            <a href="#workbench" className="transition-colors hover:text-foreground">
              {copy.navWorkbench}
            </a>
            <a href="#lab" className="transition-colors hover:text-foreground">
              {copy.navLab}
            </a>
            <a href="#rubric" className="transition-colors hover:text-foreground">
              {copy.navRubric}
            </a>
            <a href="#loop" className="transition-colors hover:text-foreground">
              {copy.navLoop}
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <div className="inline-flex overflow-hidden rounded-lg border border-border bg-muted/60 p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`cursor-pointer rounded-md px-2.5 py-1 transition-colors ${
                  lang === "en" ? "bg-card text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang("vi")}
                className={`cursor-pointer rounded-md px-2.5 py-1 transition-colors ${
                  lang === "vi" ? "bg-card text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                VI
              </button>
            </div>

            <ThemeMorphToggle
              theme={theme}
              onThemeChange={setTheme}
              size="sm"
              aria-label={lang === "vi" ? "Chuyển chế độ sáng tối" : "Toggle light or dark theme"}
            />

            <button
              type="button"
              onClick={handleExport}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <Download className="size-3.5" />
              <span className="hidden sm:inline">{copy.exportJson}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6 sm:py-12">
        {/* Hero wrapped with Knowns UI ResolveEntrance */}
        <ResolveEntrance trigger="mount" outline sheen radius={18} outlineOffset={6}>
          <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
            <div className="mb-4 flex flex-wrap gap-2 text-xs font-medium">
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-emerald-700 dark:text-emerald-300">
                {copy.badgeTelemetry}
              </span>
              <span className="rounded-full bg-primary/15 px-2.5 py-1 text-primary">{copy.badgeUi}</span>
              <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">{copy.badgeDate}</span>
            </div>

            <h1 className="max-w-4xl text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              {copy.heroTitle}
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {copy.heroLead}
            </p>

            <div className="tabular-open-zero mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-border bg-muted/40 p-4">
                <div className="text-xs font-medium text-muted-foreground">{copy.kpiKappa}</div>
                <div className="mt-1 text-2xl font-bold text-foreground">{cal.cohen_kappa.toFixed(3)}</div>
                <div className="mt-1 text-xs text-muted-foreground">
                  P={(cal.precision * 100).toFixed(1)}% | R={(cal.recall * 100).toFixed(1)}%
                </div>
              </div>
              <div className="rounded-xl border border-border bg-muted/40 p-4">
                <div className="text-xs font-medium text-muted-foreground">{copy.kpiSavings}</div>
                <div className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  -{econ.eval_cost_savings_pct.toFixed(1)}%
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {econ.funnel_eval_credits.toLocaleString()} vs {econ.naive_full_vlm_credits.toLocaleString()} cr
                </div>
              </div>
              <div className="rounded-xl border border-border bg-muted/40 p-4">
                <div className="text-xs font-medium text-muted-foreground">{copy.kpiLift}</div>
                <div className="mt-1 text-2xl font-bold text-primary">
                  +{(ab.bootstrap_diff_mean * 100).toFixed(1)}pp
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  95% CI [{(ab.bootstrap_ci_95[0] * 100).toFixed(1)}, {(ab.bootstrap_ci_95[1] * 100).toFixed(1)}]pp
                </div>
              </div>
              <div className="rounded-xl border border-border bg-muted/40 p-4">
                <div className="text-xs font-medium text-muted-foreground">{copy.kpiCppa}</div>
                <div className="mt-1 text-2xl font-bold text-foreground">-{ab.cppa_reduction_pct.toFixed(1)}%</div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {Math.round(ab.cppa_v1_credits).toLocaleString()} to {Math.round(ab.cppa_v2_credits).toLocaleString()} cr
                </div>
              </div>
            </div>
          </section>
        </ResolveEntrance>

        <EvalRunWorkbench lang={lang} />
        <CalibrationLab report={report} lang={lang} />
        <RubricAndLoop report={report} lang={lang} />
      </main>

      {/* Compact 2-row Footer */}
      <footer className="border-t border-border bg-card/50 py-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>Le Song Thao (2A202603534) | VinSmartFuture Day 3 | Knowns UI + Python eval harness</span>
          <a
            href="https://github.com/lesongthao/day3-branded-video-eval"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
          >
            github.com/lesongthao/day3-branded-video-eval
          </a>
        </div>
      </footer>
    </div>
  );
}
