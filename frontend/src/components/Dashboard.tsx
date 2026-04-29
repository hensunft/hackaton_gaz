import type { Analysis, Initiative } from "../types";
import { InitiativeDetails } from "./InitiativeDetails";

export function Dashboard({
  initiatives,
  history,
  selected,
  onOpenHistory
}: {
  initiatives: Initiative[];
  history: Analysis[];
  selected: Initiative | null;
  onOpenHistory: () => void;
}) {
  const bySource = new Set(initiatives.map((item) => item.source_type)).size;
  const production = initiatives.filter((item) => item.status === "production").length;
  const highRisk = initiatives.filter((item) => item.risk_level === "high").length;
  return (
    <section className="dashboard-page">
      <div className="stats-strip">
        <div><strong>{initiatives.length}</strong><span>инициатив</span></div>
        <div><strong>{bySource}</strong><span>типа источников</span></div>
        <div><strong>{production}</strong><span>production</span></div>
        <div><strong>{highRisk}</strong><span>high risk</span></div>
        <button onClick={onOpenHistory}>{history.length} анализов</button>
      </div>
      <InitiativeDetails initiative={selected} />
    </section>
  );
}
