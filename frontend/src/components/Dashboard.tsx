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
  const sourceCounts = countBy(initiatives.map((item) => item.source_type));
  const statusCounts = countBy(initiatives.map((item) => item.status));
  const riskCounts = countBy(initiatives.map((item) => item.risk_level || "unknown"));
  const bySource = Object.keys(sourceCounts).length;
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
      <div className="dashboard-summaries">
        <SummaryBlock title="По источникам" data={sourceCounts} />
        <SummaryBlock title="По статусам" data={statusCounts} />
        <SummaryBlock title="По рискам" data={riskCounts} />
        <div className="summary-block">
          <h3>Последние анализы</h3>
          {history.slice(0, 3).map((item) => <p key={item.id}>#{item.id} {item.status}: {item.user_query.slice(0, 72)}</p>)}
          {!history.length && <p>История пока пустая</p>}
        </div>
      </div>
      <InitiativeDetails initiative={selected} />
    </section>
  );
}

function countBy(values: string[]) {
  return values.reduce<Record<string, number>>((acc, value) => {
    acc[value] = (acc[value] || 0) + 1;
    return acc;
  }, {});
}

function SummaryBlock({ title, data }: { title: string; data: Record<string, number> }) {
  return (
    <div className="summary-block">
      <h3>{title}</h3>
      {Object.entries(data).map(([key, value]) => <p key={key}>{key}: {value}</p>)}
    </div>
  );
}
