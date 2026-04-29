import { ShieldCheck } from "lucide-react";

export function Header({
  developerMode,
  setDeveloperMode,
  health
}: {
  developerMode: boolean;
  setDeveloperMode: (enabled: boolean) => void;
  health: string;
}) {
  return (
    <header className="topbar">
      <button className="developer-link" onClick={() => setDeveloperMode(!developerMode)}>
        {developerMode ? "Exit developer mode" : "Enter developer mode"}
      </button>
      <h1>ИИ-инициативы коммерческого банка N</h1>
      <div className="health">
        <ShieldCheck size={16} />
        {health}
      </div>
    </header>
  );
}
