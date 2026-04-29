import type { BusinessProcess, Department } from "../types";

export type InitiativeFilterState = {
  source_type: string;
  department: string;
  business_area: string;
  business_process: string;
  status: string;
  risk_level: string;
  task_type: string;
  npv_min: string;
  pi_min: string;
  dpp_max: string;
  arr_min: string;
};

export function InitiativeFilters({
  filters,
  setFilters,
  departments,
  processes,
  taskTypes
}: {
  filters: InitiativeFilterState;
  setFilters: (value: InitiativeFilterState) => void;
  departments: Department[];
  processes: BusinessProcess[];
  taskTypes: string[];
}) {
  const areas = Array.from(new Set(processes.map((item) => item.area)));
  return (
    <div className="filters-row">
      <select value={filters.source_type} onChange={(event) => setFilters({ ...filters, source_type: event.target.value })}>
        <option value="">Источник</option>
        <option value="internal_new">internal_new</option>
        <option value="internal_existing">internal_existing</option>
        <option value="open_source">open_source</option>
      </select>
      <select value={filters.department} onChange={(event) => setFilters({ ...filters, department: event.target.value })}>
        <option value="">Департамент</option>
        {departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
      </select>
      <select value={filters.business_area} onChange={(event) => setFilters({ ...filters, business_area: event.target.value })}>
        <option value="">Область</option>
        {areas.map((area) => <option key={area} value={area}>{area}</option>)}
      </select>
      <select value={filters.business_process} onChange={(event) => setFilters({ ...filters, business_process: event.target.value })}>
        <option value="">Бизнес-процесс</option>
        {processes.map((process) => <option key={process.id} value={process.id}>{process.name}</option>)}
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
      <select value={filters.task_type} onChange={(event) => setFilters({ ...filters, task_type: event.target.value })}>
        <option value="">Тип задачи</option>
        {taskTypes.map((taskType) => <option key={taskType} value={taskType}>{taskType}</option>)}
      </select>
      <input value={filters.npv_min} onChange={(event) => setFilters({ ...filters, npv_min: event.target.value })} placeholder="NPV min" />
      <input value={filters.pi_min} onChange={(event) => setFilters({ ...filters, pi_min: event.target.value })} placeholder="PI min" />
      <input value={filters.dpp_max} onChange={(event) => setFilters({ ...filters, dpp_max: event.target.value })} placeholder="DPP max" />
      <input value={filters.arr_min} onChange={(event) => setFilters({ ...filters, arr_min: event.target.value })} placeholder="ARR min" />
    </div>
  );
}
