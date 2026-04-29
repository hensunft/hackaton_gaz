import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { Page } from "../App";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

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
      <Header developerMode={developerMode} setDeveloperMode={setDeveloperMode} health={health} />
      <main className="stage">{children}</main>
      <Sidebar page={page} setPage={setPage} nav={nav} />
    </div>
  );
}
