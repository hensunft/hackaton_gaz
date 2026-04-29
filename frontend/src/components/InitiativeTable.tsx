import { ChevronDown, Search } from "lucide-react";
import type { BusinessProcess, Initiative } from "../types";
import { MetricBadge } from "./MetricBadge";
import { RiskBadge } from "./RiskBadge";

type Props = {
  initiatives: Initiative[];
  processes: BusinessProcess[];
  query: string;
  setQuery: (value: string) => void;
  sortBy: string;
  setSortBy: (value: string) => void;
  filters: { source_type: string; business_area: string; status: string; risk_level: string; npv_min: string; pi_min: string; dpp_max: string; arr_min: string };
  setFilters: (value: { source_type: string; business_area: string; status: string; risk_level: string; npv_min: string; pi_min: string; dpp_max: string; arr_min: string }) => void;
  loading: boolean;
  error: string;
  developerMode: boolean;
  onSelect: (initiative: Initiative) => void;
  onAdd: () => void;
};

export function InitiativeTable({
  initiatives,
  processes,
  query,
  setQuery,
  sortBy,
  setSortBy,
  filters,
  setFilters,
  loading,
  error,
  developerMode,
  onSelect,
  onAdd
}: Props) {
  const areas = Array.from(new Set(processes.map((item) => item.area)));
  return (
    <section className="catalog-page">
      <div className="catalog-tools">
        <label className="assistant-search">
          <Search size={34} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Спроси AI-ассистента ..." />
        </label>
        <label className="sort-control">
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
            <option value="id">Sort</option>
            <option value="NPV">NPV</option>
            <option value="PI">PI</option>
            <option value="DPP">DPP</option>
            <option value="ARR">ARR</option>
            <option value="risk">Risk</option>
            <option value="cost">Cost</option>
          </select>
          <ChevronDown size={24} />
        </label>
      </div>
      <div className="filters-row">
        <select value={filters.source_type} onChange={(event) => setFilters({ ...filters, source_type: event.target.value })}>
          <option value="">Источник</option>
          <option value="internal_new">internal_new</option>
          <option value="internal_existing">internal_existing</option>
          <option value="open_source">open_source</option>
        </select>
        <select value={filters.business_area} onChange={(event) => setFilters({ ...filters, business_area: event.target.value })}>
          <option value="">Бизнес-процесс</option>
          {areas.map((area) => <option key={area} value={area}>{area}</option>)}
        </select>
        <select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}>
          <option value="">Статус</option>
          <option value="idea">idea</option>
          <option value="prototype">prototype</option>
          <option value="pilot">pilot</option>
          <option value="production">production</option>
        </select>
        <select value={filters.risk_level} onChange={(event) => setFilters({ ...filters, risk_level: event.target.value })}>
          <option value="">Риск</option>
          <option value="low">low</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
        </select>
        <input value={filters.npv_min} onChange={(event) => setFilters({ ...filters, npv_min: event.target.value })} placeholder="NPV min" />
        <input value={filters.pi_min} onChange={(event) => setFilters({ ...filters, pi_min: event.target.value })} placeholder="PI min" />
        <input value={filters.dpp_max} onChange={(event) => setFilters({ ...filters, dpp_max: event.target.value })} placeholder="DPP max" />
        <input value={filters.arr_min} onChange={(event) => setFilters({ ...filters, arr_min: event.target.value })} placeholder="ARR min" />
      </div>
      <div className="catalog-panel">
        {loading && <div className="empty-state">Загрузка каталога...</div>}
        {error && <div className="error-state">{error}</div>}
        {!loading && !error && initiatives.map((initiative, index) => (
          <article className="initiative-row" key={initiative.id}>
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
                <RiskBadge level={initiative.risk_level} />
              </div>
              <button className="more-link" onClick={() => onSelect(initiative)}>More ...</button>
            </div>
          </article>
        ))}
        {!loading && !initiatives.length && <div className="empty-state">Подходящих инициатив в базе нет.</div>}
        <div className="pager">
          <span>1 2 3 ... 20</span>
          <button>Next page -&gt;</button>
        </div>
      </div>
      {developerMode && <button className="inline-add" onClick={onAdd}>+ Добавить проект</button>}
    </section>
  );
}
