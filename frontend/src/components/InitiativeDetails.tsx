import type { Initiative } from "../types";
import { MetricBadge } from "./MetricBadge";
import { RiskBadge } from "./RiskBadge";

export function InitiativeDetails({ initiative }: { initiative: Initiative | null }) {
  if (!initiative) {
    return <div className="empty-state">Выберите инициативу из каталога.</div>;
  }
  return (
    <section className="details-grid">
      <div className="details-main">
        <div className="initiative-head compact">
          <h2>{initiative.name}</h2>
          <MetricBadge code="ARR" initiative={initiative} />
          <MetricBadge code="DPP" initiative={initiative} />
          <MetricBadge code="NPV" initiative={initiative} />
          <MetricBadge code="PI" initiative={initiative} />
        </div>
        <p>{initiative.full_description}</p>
        <dl className="detail-list">
          <dt>Источник</dt><dd>{initiative.source_type}</dd>
          <dt>Департамент</dt><dd>{initiative.department}</dd>
          <dt>Бизнес-процесс</dt><dd>{initiative.business_process}</dd>
          <dt>Тип задачи</dt><dd>{initiative.task_type}</dd>
          <dt>Модель</dt><dd>{initiative.model_type}</dd>
          <dt>Стоимость/мес.</dt><dd>{initiative.estimated_monthly_cost?.toLocaleString("ru-RU")} ₽</dd>
          <dt>Latency</dt><dd>{initiative.estimated_latency_ms} ms</dd>
          <dt>Риск</dt><dd><RiskBadge level={initiative.risk_level} /></dd>
        </dl>
      </div>
      <div className="details-side">
        <h3>Риски</h3>
        {initiative.risks.map((risk) => (
          <div className="small-card" key={risk.category}>
            <strong>{risk.category}</strong>
            <RiskBadge level={risk.level} />
            <p>{risk.description}</p>
            <p>{risk.mitigation_measures}</p>
          </div>
        ))}
        <h3>Ограничения</h3>
        <p>{initiative.limitations}</p>
      </div>
    </section>
  );
}
