import { useMemo, useState } from "react";
import { ArrowRight, Download, FileJson, GitBranch } from "lucide-react";
import { downloadTextFile } from "@/lib/evalUtils";
import type { Day3Contract, EvalReport, WorkflowDoc } from "@/types";

interface WorkflowHandoffTabProps {
  report: EvalReport;
  contract: Day3Contract;
  workflow: WorkflowDoc;
}

export function WorkflowHandoffTab({ report, contract, workflow }: WorkflowHandoffTabProps) {
  const nodes = workflow.workflow.graph.nodes;
  const edges = workflow.workflow.graph.edges;
  const [selectedNodeId, setSelectedNodeId] = useState<string>(nodes[0]?.id ?? "");

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) ?? nodes[0] ?? null,
    [nodes, selectedNodeId],
  );

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-gray-200 bg-white shadow-2xs dark:border-neutral-700 dark:bg-neutral-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4 dark:border-neutral-700">
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Đồ thị kiểm định 3 tầng chuẩn pam.workflow v1 ({report.workflow_meta.node_count} bước /{" "}
              {report.workflow_meta.edge_count} cạnh)
            </h2>
            <p className="mt-0.5 text-xs text-gray-600 dark:text-neutral-400">
              0 lỗi lược đồ tĩnh, ước tính {report.workflow_meta.estimated_live_credits}.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  report.workflow_meta.filename,
                  JSON.stringify(workflow, null, 2),
                  "application/json;charset=utf-8",
                )
              }
              className="inline-flex cursor-pointer items-center gap-x-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
            >
              <Download className="size-3.5" />
              Tải {report.workflow_meta.filename}
            </button>
            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  "day3-video-eval-contract.json",
                  JSON.stringify(contract, null, 2),
                  "application/json;charset=utf-8",
                )
              }
              className="inline-flex cursor-pointer items-center gap-x-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-800 hover:bg-gray-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
            >
              <FileJson className="size-3.5" />
              Xuất hợp đồng Ngày 3
            </button>
          </div>
        </div>

        <div className="grid gap-5 p-5 lg:grid-cols-12">
          <div className="min-w-0 overflow-x-auto rounded-lg border border-gray-200 bg-gray-50 p-3 lg:col-span-8 dark:border-neutral-700 dark:bg-neutral-800/70">
            <svg viewBox="0 0 1860 480" className="h-[300px] w-full min-w-[680px]">
              {edges.map((edge) => {
                const s = nodeMap.get(edge.source);
                const t = nodeMap.get(edge.target);
                if (!s || !t) return null;
                const x1 = s.position.x + 220;
                const y1 = s.position.y + 34;
                const x2 = t.position.x;
                const y2 = t.position.y + 34;
                const stroke =
                  edge.port === "else" ? "#dc2626" : edge.port === "then" ? "#0d9488" : "#64748b";
                return (
                  <g key={edge.id}>
                    <path
                      d={`M ${x1} ${y1} C ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2} ${y2}`}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={2.5}
                    />
                    {edge.port ? (
                      <text
                        x={(x1 + x2) / 2}
                        y={(y1 + y2) / 2 - 8}
                        textAnchor="middle"
                        fontSize={12}
                        fontWeight={600}
                        fill={stroke}
                      >
                        {edge.port === "then" ? "Có" : "Không"}
                      </text>
                    ) : null}
                  </g>
                );
              })}
              {nodes.map((node) => {
                const isSel = node.id === selectedNode?.id;
                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.position.x}, ${node.position.y})`}
                    onClick={() => setSelectedNodeId(node.id)}
                    className="cursor-pointer"
                  >
                    <rect
                      width={220}
                      height={68}
                      rx={10}
                      fill={isSel ? "#2563eb" : "#ffffff"}
                      stroke={isSel ? "#1d4ed8" : "#cbd5e1"}
                      strokeWidth={isSel ? 2.5 : 1.5}
                    />
                    <text
                      x={12}
                      y={22}
                      fontSize={11}
                      fontWeight={700}
                      fill={isSel ? "#dbeafe" : "#2563eb"}
                    >
                      {node.type.toUpperCase()} ({node.id})
                    </text>
                    <text
                      x={12}
                      y={46}
                      fontSize={12}
                      fontWeight={600}
                      fill={isSel ? "#ffffff" : "#0f172a"}
                    >
                      {node.label.length > 26 ? `${node.label.slice(0, 26)}...` : node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex min-w-0 flex-col gap-2 rounded-lg bg-gray-50 p-4 lg:col-span-4 dark:bg-neutral-800/70">
            <div className="flex items-center gap-2 text-xs font-semibold text-gray-900 dark:text-white">
              <GitBranch className="size-4 text-blue-600 dark:text-blue-400" />
              Cấu hình bước: {selectedNode?.id}
            </div>
            <div className="text-xs text-gray-600 dark:text-neutral-400">{selectedNode?.label}</div>
            <pre className="max-h-60 overflow-auto rounded-lg border border-gray-200 bg-white p-3 text-[11px] leading-relaxed text-gray-800 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200">
              {selectedNode ? JSON.stringify(selectedNode.config, null, 2) : ""}
            </pre>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white shadow-2xs dark:border-neutral-700 dark:bg-neutral-900">
        <div className="border-b border-gray-200 px-5 py-4 dark:border-neutral-700">
          <div className="flex items-center gap-2 text-base font-semibold text-gray-900 dark:text-white">
            <ArrowRight className="size-4 text-blue-600 dark:text-blue-400" />
            Danh sách {contract.failure_backlog_for_day4.length} ca lỗi và vùng xám chuyển tiếp sang Ngày 4
          </div>
          <p className="mt-1 text-xs text-gray-600 dark:text-neutral-400">
            {contract.downstream_handoff_day4}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left text-xs dark:divide-neutral-700">
            <thead className="bg-gray-50 dark:bg-neutral-800">
              <tr>
                <th className="px-4 py-3 font-semibold text-gray-600 dark:text-neutral-300">Mã ca</th>
                <th className="px-4 py-3 font-semibold text-gray-600 dark:text-neutral-300">Nguồn gốc</th>
                <th className="px-4 py-3 font-semibold text-gray-600 dark:text-neutral-300">SKU</th>
                <th className="px-4 py-3 font-semibold text-gray-600 dark:text-neutral-300">Điểm</th>
                <th className="px-4 py-3 font-semibold text-gray-600 dark:text-neutral-300">Chẩn đoán lỗi chính</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-neutral-700">
              {contract.failure_backlog_for_day4.map((item) => (
                <tr key={item.case_id}>
                  <td className="px-4 py-3 font-semibold whitespace-nowrap text-gray-900 dark:text-white">
                    {item.case_id}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-600 dark:text-neutral-300">
                    {item.origin}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-600 dark:text-neutral-300">
                    {item.sku_id}
                  </td>
                  <td className="tabular-nums px-4 py-3 font-semibold whitespace-nowrap text-gray-900 dark:text-white">
                    {item.total_score}/100
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-neutral-400">
                    {item.hard_fail_reasons[0] ?? "Điểm vùng xám (65..79) cần tối ưu ánh sáng và nhịp đọc."}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
