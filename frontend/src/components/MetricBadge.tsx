import type { Initiative } from "../types";

export function MetricBadge({ code, initiative, auto = false }: { code: string; initiative?: Initiative; auto?: boolean }) {
  const metric = initiative?.metrics?.[code];
  const value = auto ? "auto" : metric?.value ?? "-";
  const unit = !auto && metric?.unit ? ` ${metric.unit}` : "";
  return (
    <span className="metric-badge">
      <span>{code}:</span>
      <strong>{value}{unit}</strong>
    </span>
  );
}
