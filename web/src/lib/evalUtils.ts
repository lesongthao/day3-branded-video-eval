import type { GateRule, ViolationItem } from "@/types";

export function formatVi(value: number, maxDecimals = 2): string {
  return new Intl.NumberFormat("vi-VN", {
    maximumFractionDigits: maxDecimals,
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatPctVi(ratio: number, decimals = 1): string {
  return `${formatVi(ratio * 100, decimals)}%`;
}

export function resolvePublicUrl(relPath: string): string {
  const base = import.meta.env.BASE_URL || "./";
  const clean = relPath.replace(/^\/+/, "");
  return `${base}${clean}`;
}

export function downloadTextFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function stripViAccents(input: string): string {
  return input
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function simulateTier0Script(
  script: string,
  durationSec: number,
  rules: GateRule[],
): { verdict: "PASS" | "WARN" | "BLOCK"; wps: number; violations: ViolationItem[] } {
  const normalized = stripViAccents(script);
  const violations: ViolationItem[] = [];
  for (const rule of rules) {
    try {
      const rx = new RegExp(rule.pattern, "i");
      const m = normalized.match(rx);
      if (m) {
        violations.push({
          gate_id: rule.gate_id,
          severity: rule.severity,
          matched: m[0],
          reason: rule.reason,
        });
      }
    } catch {
      // Bỏ qua nếu mẫu regex Python lookbehind phức tạp không khớp trình duyệt cũ
    }
  }
  const words = script.trim() ? script.trim().split(/\s+/).length : 0;
  const wps = Number((words / Math.max(durationSec, 1)).toFixed(2));
  if (wps > 3.5) {
    violations.push({
      gate_id: "G0-AUDIO-PACE",
      severity: "WARN",
      matched: `${formatVi(wps, 2)} từ/giây`,
      reason: "Tốc độ đọc vượt 3,5 từ/giây gây dồn hơi trên Eleven v4.",
    });
  }
  const hasBlock = violations.some((v) => v.severity === "BLOCK");
  return {
    verdict: hasBlock ? "BLOCK" : violations.length > 0 ? "WARN" : "PASS",
    wps,
    violations,
  };
}
