import type { Initiative } from "../types";
import { MetricBadge } from "./MetricBadge";
import { RiskBadge } from "./RiskBadge";

export function InitiativeCard({
  initiative,
  index,
  onSelect
}: {
  initiative: Initiative;
  index: number;
  onSelect: (initiative: Initiative) => void;
}) {
  return (
    <article className="initiative-row">
      <div className="initiative-head">
        <button className="initiative-title" onClick={() => onSelect(initiative)}>
          ИИ-инициатива {index + 1}: {initiative.name}
        </button>
        <MetricBadge code="ARR" initiative={initiative} />
        <MetricBadge code="DPP" initiative={initiative} />
        <MetricBadge code="NPV" initiative={initiative} />
        <MetricBadge code="PI" initiative={initiative} />
      </div>
      <div className="initiative-body">
        <p>{initiative.short_description}</p>
        <div className="initiative-meta">
          <span>{initiative.source_type}</span>
          <span>{initiative.status}</span>
          <span>{initiative.business_process}</span>
          <span>{initiative.task_type}</span>
          <RiskBadge level={initiative.risk_level} />
        </div>
        <button className="more-link" onClick={() => onSelect(initiative)}>More ...</button>
      </div>
    </article>
  );
}
