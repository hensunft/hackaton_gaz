import { ChevronDown, Search } from "lucide-react";
import type { BusinessProcess, Department, Initiative } from "../types";
import { InitiativeCard } from "./InitiativeCard";
import { InitiativeFilters, type InitiativeFilterState } from "./InitiativeFilters";

type Props = {
  initiatives: Initiative[];
  departments: Department[];
  processes: BusinessProcess[];
  query: string;
  setQuery: (value: string) => void;
  sortBy: string;
  setSortBy: (value: string) => void;
  filters: InitiativeFilterState;
  setFilters: (value: InitiativeFilterState) => void;
  loading: boolean;
  error: string;
  developerMode: boolean;
  onSelect: (initiative: Initiative) => void;
  onAdd: () => void;
};

export function InitiativeTable({
  initiatives,
  departments,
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
  const taskTypes = Array.from(new Set(initiatives.map((item) => item.task_type).filter(Boolean))) as string[];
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
      <InitiativeFilters filters={filters} setFilters={setFilters} departments={departments} processes={processes} taskTypes={taskTypes} />
      <div className="catalog-panel">
        {loading && <div className="empty-state">Загрузка каталога...</div>}
        {error && <div className="error-state">{error}</div>}
        {!loading && !error && initiatives.map((initiative, index) => (
          <InitiativeCard key={initiative.id} initiative={initiative} index={index} onSelect={onSelect} />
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
