import type { Analysis, BusinessProcess, Department, Initiative } from "./types";

const configuredApiBase = import.meta.env.VITE_API_BASE_URL;
const browserApiBase =
  typeof window !== "undefined" ? `${window.location.protocol}//${window.location.hostname}:8000` : "http://localhost:8000";
const API_BASE = configuredApiBase || browserApiBase;

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.detail || "Ошибка запроса к backend");
  }
  return response.json();
}

export const api = {
  health: () => request<{ backend: string; postgres: string; ollama: string; ollama_model: string }>("/api/health"),
  departments: () => request<Department[]>("/api/departments"),
  businessProcesses: () => request<BusinessProcess[]>("/api/business-processes"),
  initiatives: (query = "") => request<Initiative[]>(`/api/initiatives${query}`),
  initiative: (id: number) => request<Initiative>(`/api/initiatives/${id}`),
  createInitiative: (payload: { name: string; full_description: string; business_area: string }) =>
    request<Initiative>("/api/initiatives", { method: "POST", body: JSON.stringify(payload) }),
  createAnalysis: (user_query: string) =>
    request<Analysis>("/api/analysis", { method: "POST", body: JSON.stringify({ user_query }) }),
  analysisHistory: () => request<Analysis[]>("/api/analysis")
};
