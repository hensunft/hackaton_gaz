export function RiskBadge({ level }: { level?: string | null }) {
  const label = level || "unknown";
  return <span className={`risk-badge risk-${label}`}>{label}</span>;
}
