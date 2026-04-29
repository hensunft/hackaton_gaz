import type { LucideIcon } from "lucide-react";
import { ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import type { Page } from "../App";

type NavItem = {
  page: Page;
  label: string;
  icon: LucideIcon;
};

type LayoutProps = {
  children: ReactNode;
  page: Page;
  setPage: (page: Page) => void;
  developerMode: boolean;
  setDeveloperMode: (enabled: boolean) => void;
  health: string;
  nav: NavItem[];
};

export function Layout({ children, page, setPage, developerMode, setDeveloperMode, health, nav }: LayoutProps) {
  return (
    <div className="app-shell">
      <div className="blob blob-blue" />
      <div className="blob blob-violet" />
      <div className="blob blob-coral" />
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
      <main className="stage">{children}</main>
      <nav className="bottom-nav" aria-label="Основная навигация">
        {nav.map((item) => {
          const Icon = item.icon;
          return (
            <button key={item.page} className={page === item.page ? "active" : ""} onClick={() => setPage(item.page)}>
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
