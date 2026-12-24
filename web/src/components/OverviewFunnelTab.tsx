import { useState } from "react";
import { ArrowRight, CheckCircle2, Filter } from "lucide-react";
import { Badge } from "@/components/ui/shadcn/badge";
import { Button } from "@/components/ui/shadcn/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/shadcn/card";
import { FUNNEL_TIERS, formatVnNumber, type EvalReport } from "@/data/day3Data";

interface OverviewFunnelTabProps {
  report: EvalReport;
  onJumpTab: (tab: string) => void;
}

export function OverviewFunnelTab({ report, onJumpTab }: OverviewFunnelTabProps) {
  const [selectedId, setSelectedId] = useState<string>("t0");
  const stops = report.funnel_economics.tier_stops;
  const activeTier = FUNNEL_TIERS.find((t) => t.id === selectedId) ?? FUNNEL_TIERS[0];

  const totalClips = report.metadata.n_items;
  const funnelCost = report.funnel_economics.funnel_eval_credits;
  const naiveCost = report.funnel_economics.naive_full_vlm_credits;
  const savingsPct = report.funnel_economics.eval_cost_savings_pct;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Cột trái: Chọn từng tầng của phễu */}
        <Card className="lg:col-span-5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Phễu chặn lỗi sớm 4 tầng</CardTitle>
            <CardDescription>
              Bấm vào từng tầng để xem mục tiêu lọc và số video dừng lại trên {totalClips} mẫu.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {FUNNEL_TIERS.map((tier) => {
              const count = stops[tier.stoppedKey] ?? 0;
              const isSelected = tier.id === selectedId;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setSelectedId(tier.id)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left transition-colors ${
                    isSelected
                      ? "border-foreground bg-accent text-foreground"
                      : "border-border bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-foreground">{tier.step}</span>
                      <span className="truncate text-sm font-medium text-foreground">
                        {tier.title}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{tier.cost}</p>
                  </div>
                  <Badge variant={tier.isPass ? "default" : "secondary"} className="num-tabular shrink-0">
                    {tier.isPass ? `${count} đạt` : `${count} chặn`}
                  </Badge>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* Cột phải: Chi tiết tầng đang chọn */}
        <Card className="flex flex-col justify-between lg:col-span-7">
          <CardHeader>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge variant="outline">{activeTier.step}</Badge>
              <Badge variant={activeTier.isPass ? "default" : "secondary"}>
                {activeTier.cost}
              </Badge>
            </div>
            <CardTitle className="text-xl">{activeTier.title}</CardTitle>
            <CardDescription className="text-sm leading-relaxed">
              {activeTier.summary}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <ul className="space-y-3">
              {activeTier.bullets.map((line) => (
                <li key={line} className="flex items-start gap-2.5 text-sm text-foreground">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Filter className="size-3.5" />
                <span>
                  Chi phí chấm {totalClips} video:{" "}
                  <strong className="num-tabular text-foreground">
                    {formatVnNumber(funnelCost)} credit
                  </strong>{" "}
                  (tiết kiệm {formatVnNumber(savingsPct, 1)}% so với {formatVnNumber(naiveCost)} credit)
                </span>
              </div>
              <Button variant="outline" size="sm" onClick={() => onJumpTab("rubric")}>
                <span>Xem 15 tiêu chí</span>
                <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3 nguyên tắc thiết kế cốt lõi */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Chặn lỗi rẻ trước khi tốn tiền</CardTitle>
          </CardHeader>
          <CardContent className="text-xs leading-relaxed text-muted-foreground">
            Kiểm tra tỉ lệ, logo và câu chữ cấm ở Tầng 0 miễn phí trước khi gọi mô hình tạo video tốn 1.000 credit.
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Chấm Đạt/Lỗi thay vì thang 1 đến 10</CardTitle>
          </CardHeader>
          <CardContent className="text-xs leading-relaxed text-muted-foreground">
            Câu hỏi nhị phân giúp giám khảo AI ổn định, giảm thiên lệch do video đẹp nhưng sai thương hiệu.
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Mỗi lỗi trỏ về đúng 1 chỗ sửa</CardTitle>
          </CardHeader>
          <CardContent className="text-xs leading-relaxed text-muted-foreground">
            Không dừng ở điểm tổng; từng mã lỗi chỉ rõ tầng cần nâng cấp như điều phối, âm thanh hay kho tài sản.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
