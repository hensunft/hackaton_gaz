import { useState } from "react";
import { api } from "../api";
import type { BusinessProcess, Initiative } from "../types";
import { MetricBadge } from "./MetricBadge";

export function AdminAddPage({ processes, onCreated }: { processes: BusinessProcess[]; onCreated: (initiative: Initiative) => void }) {
  const [name, setName] = useState("");
  const [businessArea, setBusinessArea] = useState(processes[0]?.area || "customer_support");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setSaving(true);
    setError("");
    try {
      const created = await api.createInitiative({ name, full_description: description, business_area: businessArea });
      onCreated(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось добавить инициативу");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="admin-page">
      <h2>ИИ-инициативы коммерческого банка N | Добавление новой ИИ-инициативы в систему</h2>
      <div className="admin-head">
        <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Введите название:" />
        <MetricBadge code="ARR" auto />
        <MetricBadge code="DPP" auto />
        <MetricBadge code="NPV" auto />
        <MetricBadge code="PI" auto />
      </div>
      <div className="admin-form">
        <label>
          Бизнес-процесс
          <select value={businessArea} onChange={(event) => setBusinessArea(event.target.value)}>
            {processes.map((item) => <option key={item.id} value={item.area}>{item.name}</option>)}
          </select>
        </label>
        <label>
          Введите наиболее полное описание стратегии (включающее время проекта, первоначальные инвестиции и тп):
          <textarea value={description} onChange={(event) => setDescription(event.target.value)} />
        </label>
        {error && <div className="error-state">{error}</div>}
        <button className="submit-link" disabled={saving || !name || description.length < 10} onClick={submit}>
          {saving ? "Добавление..." : "Add project to the NN Database"}
        </button>
      </div>
    </section>
  );
}
