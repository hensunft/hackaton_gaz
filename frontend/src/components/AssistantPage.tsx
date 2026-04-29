import { useState } from "react";
import { api } from "../api";
import type { Analysis } from "../types";
import { AssistantForm } from "./AssistantForm";
import { AnalysisReport } from "./AnalysisReport";

export function AssistantPage({ onComplete }: { onComplete: (analysis: Analysis) => void }) {
  const [query, setQuery] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setLoading(true);
    setError("");
    setAnalysis(null);
    try {
      const result = await api.createAnalysis(query);
      setAnalysis(result);
      onComplete(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось выполнить анализ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="assistant-page">
      <AssistantForm query={query} setQuery={setQuery} loading={loading} onSubmit={submit} />
      {loading && <div className="empty-state">Ollama может отвечать медленно. В демо выполняется только один анализ за раз.</div>}
      {error && <div className="error-state">{error}</div>}
      {analysis && <AnalysisReport analysis={analysis} />}
    </section>
  );
}
