import { useEffect, useState } from "react";
import {
  ClipboardCheck,
  GitBranch,
  Layers,
  Moon,
  Scale,
  Sun,
} from "lucide-react";
import "preline";
import { BenchmarkTab } from "@/components/BenchmarkTab";
import { CalibrationTab } from "@/components/CalibrationTab";
import { OverviewTab } from "@/components/OverviewTab";
import { WorkflowHandoffTab } from "@/components/WorkflowHandoffTab";
import { formatVi, resolvePublicUrl } from "@/lib/evalUtils";
import type {
  BenchmarkCase,
  CalibrationAudit,
  Day3Contract,
  EvalReport,
  WorkflowDoc,
} from "@/types";

interface LoadedDay3 {
  report: EvalReport;
  cases: BenchmarkCase[];
  calibration: CalibrationAudit;
  contract: Day3Contract;
  workflow: WorkflowDoc;
}

const NAV_TABS = [
  { id: "overview", label: "Tổng quan 3 tầng", icon: Layers },
  { id: "benchmark", label: "12 ca kiểm định", icon: ClipboardCheck },
  { id: "calibration", label: "Hiệu chuẩn Judge", icon: Scale },
  { id: "workflow", label: "Workflow và Bàn giao", icon: GitBranch },
] as const;

export function App() {
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [dark, setDark] = useState<boolean>(false);
  const [data, setData] = useState<LoadedDay3 | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    window.HSStaticMethods?.autoInit();
  }, [activeTab, data]);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const [rRes, cRes, calRes, conRes] = await Promise.all([
          fetch(resolvePublicUrl("data/day3/eval_report.json")),
          fetch(resolvePublicUrl("data/day3/benchmark_cases.json")),
          fetch(resolvePublicUrl("data/day3/calibration_audit.json")),
          fetch(resolvePublicUrl("data/day3/day3_eval_contract.json")),
        ]);
        if (!rRes.ok || !cRes.ok || !calRes.ok || !conRes.ok) {
          throw new Error("Không thể tải dữ liệu kiểm định Ngày 3.");
        }
        const [report, casesPayload, calibration, contract]: [
          EvalReport,
          { cases: BenchmarkCase[] },
          CalibrationAudit,
          Day3Contract,
        ] = await Promise.all([rRes.json(), cRes.json(), calRes.json(), conRes.json()]);

        const wfRes = await fetch(resolvePublicUrl(report.workflow_meta.relative_path));
        if (!wfRes.ok) {
          throw new Error("Không tải được tệp workflow kiểm định Ngày 3.");
        }
        const workflow: WorkflowDoc = await wfRes.json();
        if (mounted) {
          setData({
            report,
            cases: casesPayload.cases,
            calibration,
            contract,
            workflow,
          });
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Lỗi tải dữ liệu Ngày 3.");
        }
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-neutral-950 dark:text-neutral-100">
      <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/95 backdrop-blur-xs dark:border-neutral-800 dark:bg-neutral-900/95">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex shrink-0 items-center rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-white">
              Ngày 3
            </span>
            <div>
              <h1 className="text-sm font-semibold leading-tight text-gray-900 sm:text-base dark:text-white">
                Kiểm định định lượng video quảng cáo Cocoon Bí Đao
              </h1>
              <p className="text-xs text-gray-500 dark:text-neutral-400">
                Học viên Lê Sông Thao (2A202603534), nối mạch tài sản sống Ngày 1 và 4 Probe Ngày 2
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDark((prev) => !prev)}
            aria-label="Đổi giao diện sáng hoặc tối"
            className="inline-flex shrink-0 cursor-pointer items-center gap-x-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium whitespace-nowrap text-gray-800 hover:bg-gray-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
          >
            {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            {dark ? "Giao diện sáng" : "Giao diện tối"}
          </button>
        </div>

        <nav
          aria-label="Điều hướng kiểm định Ngày 3"
          role="tablist"
          className="mx-auto flex max-w-7xl flex-wrap gap-1 border-t border-gray-100 px-4 sm:flex-nowrap sm:overflow-x-auto sm:px-6 dark:border-neutral-800"
        >
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-x-2 border-b-2 px-3.5 py-3 text-xs font-medium whitespace-nowrap sm:text-sm ${
                  active
                    ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                    : "border-transparent text-gray-600 hover:text-gray-900 dark:text-neutral-400 dark:hover:text-white"
                }`}
              >
                <Icon className="size-4 shrink-0" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {error ? (
          <div className="rounded-xl border border-red-200 bg-white p-5 text-sm text-red-700 dark:border-red-900/50 dark:bg-neutral-900 dark:text-red-400">
            {error}
          </div>
        ) : !data ? (
          <div className="rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-400">
            Đang nạp dữ liệu kiểm định Ngày 3...
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <OverviewTab report={data.report} onJumpTab={setActiveTab} />
            )}
            {activeTab === "benchmark" && (
              <BenchmarkTab
                cases={data.cases}
                gateRules={data.report.gate_rules}
                criteria={data.report.rubric_criteria}
              />
            )}
            {activeTab === "calibration" && (
              <CalibrationTab calibration={data.calibration} />
            )}
            {activeTab === "workflow" && (
              <WorkflowHandoffTab
                report={data.report}
                contract={data.contract}
                workflow={data.workflow}
              />
            )}
          </>
        )}
      </main>

      <footer className="mt-10 border-t border-gray-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:text-neutral-400">
          <span>Báo cáo Ngày 3, lược đồ day3-video-eval-contract/v1.</span>
          <span className="tabular-nums">
            {data
              ? `${data.report.summary_metrics.cases_total} ca chuẩn, Judge V2 Kappa ${formatVi(data.report.summary_metrics.judge_v2_kappa, 3)}, tiết kiệm ${formatVi(data.report.summary_metrics.credit_saving_pct, 2)}% credit.`
              : "Đang nạp dữ liệu kiểm chứng."}
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
