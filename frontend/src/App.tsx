import { useEffect, useMemo, useState } from "react";
import { Activity, BarChart3, Bot, Database, FilePlus2, Home, Search } from "lucide-react";
import { api } from "./api";
import { AssistantPage } from "./components/AssistantPage";
import { Dashboard } from "./components/Dashboard";
import { InitiativeTable } from "./components/InitiativeTable";
import { Layout } from "./components/Layout";
import { MetricInfoPage } from "./components/MetricInfoPage";
import { AdminAddPage } from "./components/AdminAddPage";
import { AnalysisHistory } from "./components/AnalysisHistory";
import type { Analysis, BusinessProcess, Department, Initiative } from "./types";

export type Page = "catalog" | "about" | "dashboard" | "assistant" | "history" | "admin";

export function App() {
  const [page, setPage] = useState<Page>("catalog");
  const [developerMode, setDeveloperMode] = useState(false);
  const [initiatives, setInitiatives] = useState<Initiative[]>([]);
  const [selected, setSelected] = useState<Initiative | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [processes, setProcesses] = useState<BusinessProcess[]>([]);
  const [history, setHistory] = useState<Analysis[]>([]);
  const [health, setHealth] = useState("...");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("id");
  const [filters, setFilters] = useState({
    source_type: "",
    department: "",
    business_area: "",
    business_process: "",
    status: "",
    risk_level: "",
    task_type: "",
    npv_min: "",
    pi_min: "",
    dpp_max: "",
    arr_min: ""
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadInitiatives = async () => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => value && params.set(key, value));
    if (query) params.set("search", query);
    if (sortBy) params.set("sort_by", sortBy);
    setLoading(true);
    try {
      setInitiatives(await api.initiatives(`?${params.toString()}`));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось загрузить каталог");
    } finally {
      setLoading(false);
    }
  };

  const loadReference = async () => {
    const [departmentData, processData, historyData, healthData] = await Promise.all([
      api.departments(),
      api.businessProcesses(),
      api.analysisHistory().catch(() => []),
      api.health().catch(() => ({ ollama: "unavailable", postgres: "unknown", backend: "unknown", ollama_model: "unknown" }))
    ]);
    setDepartments(departmentData);
    setProcesses(processData);
    setHistory(historyData);
    setHealth(`DB: ${healthData.postgres} / Ollama: ${healthData.ollama}`);
  };

  useEffect(() => {
    loadReference().catch(() => setHealth("health unavailable"));
  }, []);

  useEffect(() => {
    loadInitiatives();
  }, [query, sortBy, filters]);

  const activeInitiative = useMemo(() => selected ?? initiatives[0] ?? null, [selected, initiatives]);

  return (
    <Layout
      page={page}
      setPage={setPage}
      developerMode={developerMode}
      setDeveloperMode={setDeveloperMode}
      health={health}
      nav={[
        { page: "about", label: "About", icon: BarChart3 },
        { page: "catalog", label: "Home", icon: Home },
        { page: "dashboard", label: "Profile", icon: Activity },
        { page: "assistant", label: "Contact", icon: Bot }
      ]}
    >
      {page === "catalog" && (
        <InitiativeTable
          initiatives={initiatives}
          departments={departments}
          processes={processes}
          query={query}
          setQuery={setQuery}
          sortBy={sortBy}
          setSortBy={setSortBy}
          filters={filters}
          setFilters={setFilters}
          loading={loading}
          error={error}
          developerMode={developerMode}
          onSelect={(item) => {
            setSelected(item);
            setPage("dashboard");
          }}
          onAdd={() => setPage("admin")}
        />
      )}
      {page === "about" && <MetricInfoPage />}
      {page === "dashboard" && (
        <Dashboard initiatives={initiatives} history={history} onOpenHistory={() => setPage("history")} selected={activeInitiative} />
      )}
      {page === "assistant" && <AssistantPage onComplete={(item) => setHistory((current) => [item, ...current])} />}
      {page === "history" && <AnalysisHistory history={history} reload={async () => setHistory(await api.analysisHistory())} />}
      {page === "admin" && (
        <AdminAddPage
          processes={processes}
          onCreated={(item) => {
            setInitiatives((current) => [item, ...current]);
            setSelected(item);
            setPage("dashboard");
          }}
        />
      )}
      <div className="floating-brand">
        <Database size={20} />
        NN Database #2026
      </div>
      {developerMode && page !== "admin" && (
        <button className="add-project" onClick={() => setPage("admin")}>
          <FilePlus2 size={28} />
          <span>Добавить<br />проект</span>
        </button>
      )}
      <div className="search-watermark">
        <Search size={28} />
      </div>
    </Layout>
  );
}
