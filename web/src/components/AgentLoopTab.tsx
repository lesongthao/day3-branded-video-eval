import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Badge } from "@/components/ui/shadcn/badge";
import { Button } from "@/components/ui/shadcn/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/shadcn/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/shadcn/table";
import { ATTRIBUTION_VI, SUBMISSION_ONE_LINER, type EvalReport } from "@/data/day3Data";

interface AgentLoopTabProps {
  report: EvalReport;
}

export function AgentLoopTab({ report }: AgentLoopTabProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (key: string, text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div className="space-y-5">
      <Card className="gap-4 py-5">
        <CardHeader className="px-5 pb-0">
          <CardTitle className="text-base">Quy nguyên nhân lỗi về đúng tầng cần sửa</CardTitle>
          <CardDescription>
            Thay vì chỉ nhìn một con số tổng, mỗi lỗi phát hiện ra đều chỉ đích danh bộ phận cần vá.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-5">
          <div className="overflow-x-auto rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="w-[24%]">Nhóm lỗi và số ca</TableHead>
                  <TableHead className="w-[24%]">Tầng phụ trách</TableHead>
                  <TableHead className="w-[52%]">Hành động sửa cụ thể</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {report.attribution.map((row) => {
                  const vi = ATTRIBUTION_VI[row.code];
                  return (
                    <TableRow key={row.code}>
                      <TableCell className="align-top whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="num-tabular">
                            {row.count} ca
                          </Badge>
                          <span className="text-xs text-muted-foreground">{row.code}</span>
                        </div>
                      </TableCell>
                      <TableCell className="align-top text-xs font-semibold text-foreground whitespace-nowrap">
                        {vi?.layer ?? row.layer}
                      </TableCell>
                      <TableCell className="align-top text-sm text-foreground">
                        {vi?.fix ?? row.fix}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* 3 nguyên tắc chống học vẹt điểm số */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="gap-2 py-5">
          <CardHeader className="px-5 pb-0">
            <CardTitle className="text-sm">1. Tập ẩn xoay vòng hàng tháng</CardTitle>
          </CardHeader>
          <CardContent className="px-5 text-xs leading-relaxed text-muted-foreground">
            Gỡ lỗi trên 80 mẫu công khai, nhưng duyệt phát hành trên 40 mẫu ẩn xoay vòng 30% mỗi tháng.
          </CardContent>
        </Card>
        <Card className="gap-2 py-5">
          <CardHeader className="px-5 pb-0">
            <CardTitle className="text-sm">2. Đo nhiễu tự nhiên và độ ổn định</CardTitle>
          </CardHeader>
          <CardContent className="px-5 text-xs leading-relaxed text-muted-foreground">
            Chặn phát hành nếu cải thiện nằm trong vùng nhiễu ngẫu nhiên hoặc tỷ lệ pass^3 không tăng.
          </CardContent>
        </Card>
        <Card className="gap-2 py-5">
          <CardHeader className="px-5 pb-0">
            <CardTitle className="text-sm">3. Soát mẫu lệch nhau hàng tuần</CardTitle>
          </CardHeader>
          <CardContent className="px-5 text-xs leading-relaxed text-muted-foreground">
            Rà 10 ca người thật và AI chấm lệch nhau mỗi tuần để sửa tiêu chí mơ hồ kịp thời.
          </CardContent>
        </Card>
      </div>

      {/* Khu vực chạy lại mã nguồn & sao chép dòng nộp bài */}
      <Card className="gap-4 py-5">
        <CardHeader className="px-5 pb-0">
          <CardTitle className="text-base">Tái lập kết quả và dòng tóm tắt nộp bài</CardTitle>
          <CardDescription>
            Toàn bộ công thức thống kê viết thuần Python, không phụ thuộc thư viện ngoài.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 px-5">
          <div className="flex flex-col justify-between gap-3 rounded-lg border border-border bg-muted/30 p-3 sm:flex-row sm:items-center">
            <p className="text-xs leading-relaxed text-foreground">{SUBMISSION_ONE_LINER}</p>
            <Button
              variant="outline"
              size="sm"
              className="shrink-0"
              onClick={() => handleCopy("oneliner", SUBMISSION_ONE_LINER)}
            >
              {copiedKey === "oneliner" ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              <span>{copiedKey === "oneliner" ? "Đã chép" : "Chép tóm tắt"}</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2">
              <code className="truncate text-xs text-foreground">
                python -X utf8 -B -m eval_harness.run_eval
              </code>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleCopy("run", "python -X utf8 -B -m eval_harness.run_eval")}
              >
                {copiedKey === "run" ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              </Button>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2">
              <code className="truncate text-xs text-foreground">
                python -X utf8 -B -m pytest -q
              </code>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleCopy("pytest", "python -X utf8 -B -m pytest -q")}
              >
                {copiedKey === "pytest" ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
