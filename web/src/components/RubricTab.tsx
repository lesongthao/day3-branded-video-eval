import { useMemo, useState } from "react";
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
import { RUBRIC_ROWS } from "@/data/day3Data";

type SeverityFilter = "ALL" | "HARD" | "SOFT";

export function RubricTab() {
  const [filter, setFilter] = useState<SeverityFilter>("ALL");

  const hardCount = RUBRIC_ROWS.filter((r) => r.severity === "HARD").length;
  const softCount = RUBRIC_ROWS.filter((r) => r.severity === "SOFT").length;

  const visibleRows = useMemo(
    () => RUBRIC_ROWS.filter((r) => filter === "ALL" || r.severity === filter),
    [filter]
  );

  return (
    <Card className="gap-4 py-5">
      <CardHeader className="flex flex-col gap-4 px-5 pb-0 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 max-w-xl space-y-1">
          <CardTitle className="text-lg">Bảng tiêu chí sẵn sàng xuất bản</CardTitle>
          <CardDescription>
            15 câu hỏi Đạt/Lỗi tách rõ lỗi chặn cứng (bắt buộc dừng đăng) và lỗi chất lượng mềm (gợi ý cải thiện).
          </CardDescription>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:flex-nowrap">
          <Button
            size="sm"
            className="whitespace-nowrap"
            variant={filter === "ALL" ? "default" : "outline"}
            onClick={() => setFilter("ALL")}
          >
            Tất cả ({RUBRIC_ROWS.length})
          </Button>
          <Button
            size="sm"
            className="whitespace-nowrap"
            variant={filter === "HARD" ? "default" : "outline"}
            onClick={() => setFilter("HARD")}
          >
            Chặn cứng ({hardCount})
          </Button>
          <Button
            size="sm"
            className="whitespace-nowrap"
            variant={filter === "SOFT" ? "default" : "outline"}
            onClick={() => setFilter("SOFT")}
          >
            Chất lượng mềm ({softCount})
          </Button>
        </div>
      </CardHeader>

      <CardContent className="px-5">
        <div className="overflow-x-auto rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead className="w-[46%]">Tiêu chí kiểm tra</TableHead>
                <TableHead className="w-[22%]">Tầng và mức độ</TableHead>
                <TableHead className="w-[32%]">Bằng chứng Day 2</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleRows.map((row) => (
                <TableRow key={row.code}>
                  <TableCell className="align-top text-sm text-foreground">
                    <span className="num-tabular mr-2 text-xs font-semibold text-muted-foreground">
                      {row.code}
                    </span>
                    {row.criterion}
                  </TableCell>
                  <TableCell className="align-top whitespace-nowrap">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="outline">{row.tier}</Badge>
                      <Badge variant={row.severity === "HARD" ? "destructive" : "secondary"}>
                        {row.severity === "HARD" ? "Chặn cứng" : "Mềm"}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="align-top text-xs leading-relaxed text-muted-foreground">
                    {row.evidence}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
