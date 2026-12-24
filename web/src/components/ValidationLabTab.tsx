import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/shadcn/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/shadcn/card";
import { Separator } from "@/components/ui/shadcn/separator";
import { Slider } from "@/components/ui/shadcn/slider";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/shadcn/table";
import { SLICE_LABELS, formatVnNumber, type EvalReport } from "@/data/day3Data";

interface ValidationLabTabProps {
  report: EvalReport;
}

export function ValidationLabTab({ report }: ValidationLabTabProps) {
  const [sensitivity, setSensitivity] = useState(0.91);
  const [specificity, setSpecificity] = useState(0.95);
  const [prevalence, setPrevalence] = useState(0.49);
  const [retryCap, setRetryCap] = useState(2);

  const cal = report.calibration;
  const cm = cal.confusion_matrix;
  const ab = report.ab_release_gate;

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
    const avgCost = 1050 + retryCap * 140 * prevalence;
    const cppa = avgCost / publishRate;
    const passGate = kappa >= 0.6 && precision >= 0.8 && sensitivity >= 0.7;
    return { pObs, kappa, precision, rg, cppa, passGate };
  }, [sensitivity, specificity, prevalence, retryCap]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Cột trái: Kết quả thật từ bộ Python */}
        <div className="space-y-5 lg:col-span-7">
          <Card className="gap-4 py-5">
            <CardHeader className="flex flex-row items-start justify-between gap-3 px-5 pb-0">
              <div className="space-y-1">
                <CardTitle className="text-base">
                  Ma trận nhầm lẫn trên {report.metadata.n_items} mẫu chuẩn
                </CardTitle>
                <CardDescription>
                  Coi nhãn LỖI là lớp cần phát hiện để kiểm tra khả năng bắt lỗi thật.
                </CardDescription>
              </div>
              <Badge variant={cal.calibration_gate_passed ? "default" : "destructive"}>
                {cal.calibration_gate_passed ? "Đạt ngưỡng" : "Bị chặn"}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-4 px-5">
              <div className="num-tabular grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-border bg-muted/40 p-3">
                  <div className="text-xl font-bold text-foreground">{cm.tp}</div>
                  <div className="text-[11px] text-muted-foreground">Bắt đúng lỗi</div>
                </div>
                <div className="rounded-lg border border-border bg-muted/40 p-3">
                  <div className="text-xl font-bold text-foreground">{cm.fp}</div>
                  <div className="text-[11px] text-muted-foreground">Báo nhầm lỗi</div>
                </div>
                <div className="rounded-lg border border-border bg-muted/40 p-3">
                  <div className="text-xl font-bold text-foreground">{cm.fn}</div>
                  <div className="text-[11px] text-muted-foreground">Bỏ sót lỗi</div>
                </div>
                <div className="rounded-lg border border-border bg-muted/40 p-3">
                  <div className="text-xl font-bold text-foreground">{cm.tn}</div>
                  <div className="text-[11px] text-muted-foreground">Duyệt đúng video đạt</div>
                </div>
              </div>

              <div className="num-tabular flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
                <span>
                  Đồng thuận κ: <strong className="text-foreground">{formatVnNumber(cal.cohen_kappa, 3)}</strong>
                </span>
                <span>
                  Độ chuẩn xác: <strong className="text-foreground">{formatVnNumber(cal.precision * 100, 1)}%</strong>
                </span>
                <span>
                  Độ nhạy: <strong className="text-foreground">{formatVnNumber(cal.recall * 100, 1)}%</strong>
                </span>
                <span>
                  Tỷ lệ lỗi hiệu chỉnh Rogan-Gladen:{" "}
                  <strong className="text-foreground">
                    {formatVnNumber(cal.rogan_gladen_corrected_defect_rate * 100, 2)}%
                  </strong>
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="gap-4 py-5">
            <CardHeader className="px-5 pb-0">
              <CardTitle className="text-base">Cổng kiểm định theo 4 nhóm chủ đề</CardTitle>
              <CardDescription>
                Mỗi nhóm phải tự vượt ngưỡng κ ≥ 0,60, chuẩn xác ≥ 80%, độ nhạy ≥ 70%.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-5">
              <div className="overflow-x-auto rounded-lg border border-border">
                <Table className="num-tabular">
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Nhóm video</TableHead>
                      <TableHead className="text-right">Số mẫu</TableHead>
                      <TableHead className="text-right">Hệ số κ</TableHead>
                      <TableHead className="text-right">Chuẩn xác</TableHead>
                      <TableHead className="text-right">Độ nhạy</TableHead>
                      <TableHead>Kết quả</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.slice_gates.map((s) => (
                      <TableRow key={s.slice}>
                        <TableCell className="text-xs font-medium text-foreground">
                          {SLICE_LABELS[s.slice] ?? s.slice}
                        </TableCell>
                        <TableCell className="text-right text-xs text-muted-foreground">{s.n}</TableCell>
                        <TableCell className="text-right text-xs font-semibold text-foreground">
                          {formatVnNumber(s.kappa, 2)}
                        </TableCell>
                        <TableCell className="text-right text-xs text-foreground">
                          {formatVnNumber(s.precision * 100, 1)}%
                        </TableCell>
                        <TableCell className="text-right text-xs text-foreground">
                          {formatVnNumber(s.recall * 100, 1)}%
                        </TableCell>
                        <TableCell>
                          <Badge variant={s.gate_pass ? "default" : "destructive"}>
                            {s.gate_pass ? "Đạt" : "Trượt"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="num-tabular mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs">
                  <div className="text-muted-foreground">Bản cũ (v1) đạt chuẩn xuất bản</div>
                  <div className="mt-1 text-lg font-bold text-foreground">
                    {formatVnNumber(ab.v1_publish_rate * 100, 1)}%
                  </div>
                  <div className="text-muted-foreground">
                    Ổn định cả 3 lần chạy (pass^3): {formatVnNumber(ab.reliability_k3.v1_pass_hat_3 * 100, 1)}%
                  </div>
                </div>
                <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs">
                  <div className="text-muted-foreground">Bản mới (v2) sau khi sửa theo eval</div>
                  <div className="mt-1 text-lg font-bold text-emerald-600 dark:text-emerald-400">
                    {formatVnNumber(ab.v2_publish_rate * 100, 1)}%
                  </div>
                  <div className="text-muted-foreground">
                    Ổn định cả 3 lần chạy (pass^3): {formatVnNumber(ab.reliability_k3.v2_pass_hat_3 * 100, 1)}%
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Cột phải: Bộ mô phỏng kéo thả */}
        <Card className="gap-4 py-5 lg:col-span-5">
          <CardHeader className="px-5 pb-0">
            <CardTitle className="text-base">Mô phỏng hiệu chuẩn trực tiếp</CardTitle>
            <CardDescription>
              Kéo thanh trượt để thử xem giám khảo kém nhạy hoặc lặp quá nhiều ảnh hưởng chi phí thế nào.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 px-5">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span>Độ nhạy giám khảo (bắt lỗi thật)</span>
                <span className="num-tabular">{formatVnNumber(sensitivity, 2)}</span>
              </div>
              <Slider
                value={[sensitivity]}
                min={0.55}
                max={0.99}
                step={0.01}
                onValueChange={(v) => setSensitivity(v[0] ?? 0.91)}
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span>Độ đặc hiệu (duyệt đúng video tốt)</span>
                <span className="num-tabular">{formatVnNumber(specificity, 2)}</span>
              </div>
              <Slider
                value={[specificity]}
                min={0.55}
                max={0.99}
                step={0.01}
                onValueChange={(v) => setSpecificity(v[0] ?? 0.95)}
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span>Tỷ lệ lỗi nền thực tế</span>
                <span className="num-tabular">{formatVnNumber(prevalence * 100)}%</span>
              </div>
              <Slider
                value={[prevalence]}
                min={0.1}
                max={0.8}
                step={0.01}
                onValueChange={(v) => setPrevalence(v[0] ?? 0.49)}
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span>Giới hạn số lần tự hậu kiểm</span>
                <span className="num-tabular">{retryCap} lần</span>
              </div>
              <Slider
                value={[retryCap]}
                min={1}
                max={6}
                step={1}
                onValueChange={(v) => setRetryCap(v[0] ?? 2)}
              />
            </div>

            <Separator />

            <div className="num-tabular grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-border bg-muted/40 p-3">
                <div className="text-[11px] text-muted-foreground">Đồng thuận κ mô phỏng</div>
                <div
                  className={`mt-1 text-xl font-bold ${
                    sim.passGate
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {formatVnNumber(sim.kappa, 3)}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {sim.passGate ? "Đủ điều kiện dùng" : "Cần chỉnh lại tiêu chí"}
                </div>
              </div>

              <div className="rounded-lg border border-border bg-muted/40 p-3">
                <div className="text-[11px] text-muted-foreground">Độ chuẩn xác mô phỏng</div>
                <div className="mt-1 text-xl font-bold text-foreground">
                  {formatVnNumber(sim.precision * 100, 1)}%
                </div>
                <div className="text-[11px] text-muted-foreground">Mục tiêu ≥ 80%</div>
              </div>

              <div className="rounded-lg border border-border bg-muted/40 p-3">
                <div className="text-[11px] text-muted-foreground">Hiệu chỉnh Rogan-Gladen</div>
                <div className="mt-1 text-base font-bold text-foreground">
                  {formatVnNumber(sim.pObs * 100, 1)}% → {formatVnNumber(sim.rg * 100, 1)}%
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Lỗi thật: {formatVnNumber(prevalence * 100, 1)}%
                </div>
              </div>

              <div className="rounded-lg border border-border bg-muted/40 p-3">
                <div className="text-[11px] text-muted-foreground">Chi phí dự tính / video đạt</div>
                <div className="mt-1 text-xl font-bold text-foreground">
                  {formatVnNumber(Math.round(sim.cppa))} cr
                </div>
                <div className="text-[11px] text-muted-foreground">Tối đa {retryCap} lần thử lại</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <p className="rounded-lg border border-border bg-muted/30 px-4 py-2.5 text-xs text-muted-foreground">
        Minh bạch dữ liệu: 120 mẫu kiểm chứng được mô phỏng có hạt giống cố định (seed 20261223), neo theo đơn giá credit và các lỗi thực tế quan sát ở Vita Dream Day 2.
      </p>
    </div>
  );
}
