import type { Analysis } from "../types";
import { MetricBadge } from "./MetricBadge";

export function AnalysisReport({ analysis }: { analysis: Analysis }) {
  return (
    <section className="report">
      <h2>Аналитический отчёт #{analysis.id}</h2>
      <div className="report-grid">
        <div>
          <h3>Отобранные модели</h3>
          {analysis.selected_initiatives_json?.map((initiative) => (
            <div className="small-card" key={initiative.id}>
              <strong>{initiative.name}</strong>
              <p>{initiative.short_description}</p>
              <div className="metric-line">
                <MetricBadge code="NPV" initiative={initiative} />
                <MetricBadge code="PI" initiative={initiative} />
              </div>
            </div>
          ))}
        </div>
        <div>
          <h3>Использованные данные</h3>
          {analysis.selected_datasets_json?.map((dataset) => (
            <pre className="dataset" key={dataset.dataset}>{dataset.dataset}: {JSON.stringify(dataset.summary, null, 2)}</pre>
          ))}
        </div>
      </div>
      <pre className="final-report">{analysis.final_report}</pre>
    </section>
  );
}
