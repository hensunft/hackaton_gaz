import type { Analysis } from "../types";

export function AnalysisHistory({ history, reload }: { history: Analysis[]; reload: () => Promise<void> }) {
  return (
    <section className="history-page">
      <div className="history-head">
        <h2>История анализов</h2>
        <button onClick={reload}>Обновить</button>
      </div>
      {history.map((item) => (
        <article className="history-item" key={item.id}>
          <strong>#{item.id} {item.user_query}</strong>
          <span>{new Date(item.created_at).toLocaleString("ru-RU")} / {item.status}</span>
          <p>{item.final_report?.slice(0, 360) || item.error_message || "Отчёт ещё не готов"}</p>
        </article>
      ))}
      {!history.length && <div className="empty-state">История пока пустая.</div>}
    </section>
  );
}
