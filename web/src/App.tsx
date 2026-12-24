import { useEffect, useState } from "react";
import { Download, Layers, LayoutGrid, ListChecks, Moon, SlidersHorizontal, Sun, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/shadcn/badge";
import { Button } from "@/components/ui/shadcn/button";
import { Card, CardContent } from "@/components/ui/shadcn/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/shadcn/tabs";
import { OverviewFunnelTab } from "@/components/OverviewFunnelTab";
import { RubricTab } from "@/components/RubricTab";
import { ValidationLabTab } from "@/components/ValidationLabTab";
import { AgentLoopTab } from "@/components/AgentLoopTab";
import { FALLBACK_REPORT, formatVnNumber, type EvalReport } from "@/data/day3Data";

export default function App() {
  const [dark, setDark] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [report, setReport] = useState<EvalReport>(FALLBACK_REPORT);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}eval_results.json`)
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

  const cal = report.calibration;
  const econ = report.funnel_economics;
  const ab = report.ab_release_gate;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "day3_ket_qua_danh_gia_video.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Thanh đầu trang tối giản chuẩn shadcn/ui */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground">
              <Layers className="size-4" />
            </span>
            <span className="text-sm font-semibold tracking-tight">Day 3: Đánh giá Video AI</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDark((d) => !d)}
              aria-label={dark ? "Chuyển nền sáng" : "Chuyển nền tối"}
            >
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
              <span className="hidden sm:inline">{dark ? "Sáng" : "Tối"}</span>
            </Button>
            <Button size="sm" onClick={handleExport}>
              <Download className="size-4" />
              <span className="hidden sm:inline">Xuất JSON</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-7 px-4 py-8 sm:px-6">
        {/* Phần mở đầu gọn: 1 tiêu đề + 1 câu luận điểm + 4 chỉ số */}
        <section className="space-y-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">Số liệu Vita Dream Day 2</Badge>
              <Badge variant="outline">8/8 bài kiểm thử Python đạt</Badge>
            </div>
            <h1 className="max-w-3xl text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Hệ thống đánh giá video thương hiệu tạo bởi AI
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Kết hợp phễu chặn lỗi sớm 4 tầng, giám khảo AI đã hiệu chuẩn và quy nguyên nhân về từng bộ phận để dự đoán chính xác video sẵn sàng đăng và giảm chi phí sửa lỗi.
            </p>
          </div>

          <div className="num-tabular grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground">Đồng thuận giám khảo (κ)</p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  {formatVnNumber(cal.cohen_kappa, 3)}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Chuẩn xác {formatVnNumber(cal.precision * 100, 1)}%
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground">Tiết kiệm chi phí chấm</p>
                <p className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  -{formatVnNumber(econ.eval_cost_savings_pct, 1)}%
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {formatVnNumber(econ.funnel_eval_credits)} / {formatVnNumber(econ.naive_full_vlm_credits)} credit
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground">Tăng tỷ lệ xuất bản (A/B)</p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  +{formatVnNumber(ab.bootstrap_diff_mean * 100, 1)} điểm %
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Có ý nghĩa thống kê 95%
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground">Giảm chi phí / video đạt</p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  -{formatVnNumber(ab.cppa_reduction_pct, 1)}%
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {formatVnNumber(Math.round(ab.cppa_v1_credits))} → {formatVnNumber(Math.round(ab.cppa_v2_credits))} credit
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 4 Tab gọn gàng của shadcn/ui */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-5">
          <TabsList className="grid w-full grid-cols-2 items-stretch gap-1.5 rounded-xl border border-border bg-muted/80 p-1.5 group-data-[orientation=horizontal]/tabs:h-auto sm:grid-cols-4">
            <TabsTrigger
              value="overview"
              className="h-auto gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors data-[state=active]:bg-foreground data-[state=active]:text-background data-[state=active]:shadow-sm dark:data-[state=active]:border-transparent dark:data-[state=active]:bg-foreground dark:data-[state=active]:text-background sm:text-sm"
            >
              <LayoutGrid className="size-4" />
              <span>1. Tổng quan</span>
            </TabsTrigger>
            <TabsTrigger
              value="rubric"
              className="h-auto gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors data-[state=active]:bg-foreground data-[state=active]:text-background data-[state=active]:shadow-sm dark:data-[state=active]:border-transparent dark:data-[state=active]:bg-foreground dark:data-[state=active]:text-background sm:text-sm"
            >
              <ListChecks className="size-4" />
              <span>2. Tiêu chí</span>
            </TabsTrigger>
            <TabsTrigger
              value="validation"
              className="h-auto gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors data-[state=active]:bg-foreground data-[state=active]:text-background data-[state=active]:shadow-sm dark:data-[state=active]:border-transparent dark:data-[state=active]:bg-foreground dark:data-[state=active]:text-background sm:text-sm"
            >
              <SlidersHorizontal className="size-4" />
              <span>3. Kiểm chứng</span>
            </TabsTrigger>
            <TabsTrigger
              value="loop"
              className="h-auto gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors data-[state=active]:bg-foreground data-[state=active]:text-background data-[state=active]:shadow-sm dark:data-[state=active]:border-transparent dark:data-[state=active]:bg-foreground dark:data-[state=active]:text-background sm:text-sm"
            >
              <Wrench className="size-4" />
              <span>4. Sửa Agent</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <OverviewFunnelTab report={report} onJumpTab={setActiveTab} />
          </TabsContent>
          <TabsContent value="rubric">
            <RubricTab />
          </TabsContent>
          <TabsContent value="validation">
            <ValidationLabTab report={report} />
          </TabsContent>
          <TabsContent value="loop">
            <AgentLoopTab report={report} />
          </TabsContent>
        </Tabs>
      </main>

      <footer className="mt-10 border-t border-border py-5">
        <div className="mx-auto flex max-w-6xl flex-col gap-1.5 px-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>Lê Sông Thao (2A202603534) | VinSmartFuture Day 3</span>
          <a
            href="https://github.com/lesongthao/day3-branded-video-eval"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-foreground underline underline-offset-4 hover:opacity-80"
          >
            Mã nguồn GitHub
          </a>
        </div>
      </footer>
    </div>
  );
}
