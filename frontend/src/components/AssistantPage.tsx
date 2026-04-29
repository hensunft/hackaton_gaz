import { useState } from "react";
import { Bot, Send } from "lucide-react";
import { api } from "../api";
import type { Analysis } from "../types";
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
      <div className="assistant-card">
        <Bot size={34} />
        <textarea
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Опишите бизнес-задачу: например, клиенты быстро бросают трубку, не дожидаясь ответа оператора..."
        />
        <button disabled={loading || query.length < 5} onClick={submit}>
          <Send size={20} />
          {loading ? "Анализ выполняется..." : "Спросить ИИ-ассистента"}
        </button>
      </div>
      {loading && <div className="empty-state">Ollama может отвечать медленно. В демо выполняется только один анализ за раз.</div>}
      {error && <div className="error-state">{error}</div>}
      {analysis && <AnalysisReport analysis={analysis} />}
    </section>
  );
}
