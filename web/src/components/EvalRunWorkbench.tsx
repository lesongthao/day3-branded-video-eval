import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, ShieldAlert, CheckCircle2 } from "lucide-react";
import { AgentGraph } from "@/components/ui/knowns/agent-graph/agent-graph";
import { TraceWaterfall } from "@/components/ui/knowns/trace-waterfall/trace-waterfall";
import { ToolCallGroup } from "@/components/ui/knowns/tool-call-card/tool-call-card";
import { ApprovalPrompt } from "@/components/ui/knowns/approval-prompt/approval-prompt";
import { createAgentRun } from "@/lib/knowns/run";
import { buildScenarioSteps, createImmediateScenarioRun } from "@/lib/evalRunFactory";
import { EVAL_SCENARIOS, UI_COPY, type EvalScenario, type Lang } from "@/data/evalContent";

interface EvalRunWorkbenchProps {
  lang: Lang;
}

export function EvalRunWorkbench({ lang }: EvalRunWorkbenchProps) {
  const copy = UI_COPY[lang];
  const [scenarioId, setScenarioId] = useState<EvalScenario["id"]>("scenario-pass");
  const [replayNonce, setReplayNonce] = useState(0);
  const [isReplaying, setIsReplaying] = useState(false);
  const timersRef = useRef<number[]>([]);

  const scenario = useMemo(
    () => EVAL_SCENARIOS.find((s) => s.id === scenarioId) ?? EVAL_SCENARIOS[0],
    [scenarioId]
  );

  const run = useMemo(() => {
    if (replayNonce === 0) return createImmediateScenarioRun(scenario, lang);
    return createAgentRun();
  }, [scenario, lang, replayNonce]);

  useEffect(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (replayNonce === 0) {
      setIsReplaying(false);
      return;
    }

    setIsReplaying(true);
    const steps = buildScenarioSteps(scenario, lang);
    const maxDelay = steps[steps.length - 1]?.delayMs ?? 0;

    steps.forEach((step) => {
      const tid = window.setTimeout(() => run.emit(step.events), step.delayMs);
      timersRef.current.push(tid);
    });

    const endId = window.setTimeout(() => setIsReplaying(false), maxDelay + 120);
    timersRef.current.push(endId);

    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, [run, scenario, lang, replayNonce]);

  const isBlocked = scenario.verdict === "BLOCKED";

  return (
    <section id="workbench" className="scroll-mt-20 space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">{copy.wbEyebrow}</p>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">{copy.wbTitle}</h2>
          <p className="max-w-3xl text-sm text-muted-foreground">{copy.wbDesc}</p>
        </div>
        <button
          type="button"
          onClick={() => setReplayNonce((n) => n + 1)}
          className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-card px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw className={`size-4 ${isReplaying ? "animate-spin" : ""}`} />
          <span>{copy.replayBtn}</span>
        </button>
      </div>

      {/* Scenario Selector */}
      <div className="flex flex-wrap gap-2">
        {EVAL_SCENARIOS.map((item) => {
          const active = item.id === scenario.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setScenarioId(item.id);
                setReplayNonce((n) => n + 1);
              }}
              className={`cursor-pointer rounded-xl border px-3.5 py-2 text-left text-xs font-medium transition-colors ${
                active
                  ? "border-primary bg-primary/12 text-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <div className="flex items-center gap-2">
                {item.verdict === "BLOCKED" ? (
                  <ShieldAlert className="size-3.5 text-amber-500" />
                ) : (
                  <CheckCircle2 className="size-3.5 text-emerald-500" />
                )}
                <span>{item.label[lang]}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Scenario Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3 text-sm">
        <p className="max-w-2xl text-muted-foreground">{scenario.summary[lang]}</p>
        <div className="tabular-open-zero flex flex-wrap items-center gap-3 text-xs font-semibold">
          <span
            className={`rounded-full px-2.5 py-1 ${
              isBlocked
                ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
            }`}
          >
            {scenario.stoppedAt}
          </span>
          <span className="rounded-full bg-muted px-2.5 py-1 text-foreground">
            Eval: {scenario.evalCredits} cr
          </span>
          {scenario.savedCredits > 0 && (
            <span className="rounded-full bg-primary/15 px-2.5 py-1 text-primary">
              Saved: {scenario.savedCredits.toLocaleString()} cr
            </span>
          )}
        </div>
      </div>

      {/* Agent Graph + Trace Waterfall */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-border bg-card p-2">
          <div className="px-2.5 pt-1.5 pb-2 text-xs font-semibold text-muted-foreground">
            Knowns UI AgentGraph ({scenario.id})
          </div>
          <AgentGraph run={run} layout="tree" height={390} touch="scroll" />
        </div>

        <div className="flex flex-col justify-stretch">
          <TraceWaterfall
            run={run}
            title={lang === "vi" ? "Biểu đồ Trace Waterfall theo từng tầng" : "Tiered eval trace waterfall"}
            maxHeight={350}
            defaultCriticalPath
          />
        </div>
      </div>

      {/* Tool Call Group + Human Approval Prompt */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ToolCallGroup
          run={run}
          defaultOpen
          label={lang === "vi" ? "Chi tiết lời gọi kiểm tra (Tool Call Group)" : "Gate inspection calls (ToolCallGroup)"}
        />

        <div className="space-y-2">
          <ApprovalPrompt
            run={run}
            detailAs="text"
            labels={
              lang === "vi"
                ? {
                    approve: "Duyệt xuất bản",
                    deny: "Trả sửa",
                    wantsTo: "yêu cầu duyệt",
                    approved: "Đã duyệt xuất bản",
                    denied: "Đã trả sửa",
                    region: "Cổng phê duyệt Tầng 3",
                  }
                : undefined
            }
            empty={
              <div className="rounded-2xl border border-dashed border-border bg-card/60 px-5 py-7 text-center text-sm text-muted-foreground">
                {lang === "vi"
                  ? "Video này đã bị chặn sớm trước Tầng 3 nên chưa tốn công Giám đốc Sáng tạo phê duyệt."
                  : "No human approval needed: candidate was blocked fail-fast before reaching Tier 3 review."}
              </div>
            }
          />
        </div>
      </div>
    </section>
  );
}
