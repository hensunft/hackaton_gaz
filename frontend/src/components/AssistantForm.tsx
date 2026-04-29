import { Bot, Send } from "lucide-react";

export function AssistantForm({
  query,
  setQuery,
  loading,
  onSubmit
}: {
  query: string;
  setQuery: (value: string) => void;
  loading: boolean;
  onSubmit: () => void;
}) {
  return (
    <div className="assistant-card">
      <Bot size={34} />
      <textarea
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Опишите бизнес-задачу: например, клиенты быстро бросают трубку, не дожидаясь ответа оператора..."
      />
      <button disabled={loading || query.length < 5} onClick={onSubmit}>
        <Send size={20} />
        {loading ? "Анализ выполняется..." : "Спросить ИИ-ассистента"}
      </button>
    </div>
  );
}
