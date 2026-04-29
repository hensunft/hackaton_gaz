import type { LucideIcon } from "lucide-react";
import type { Page } from "../App";

type NavItem = {
  page: Page;
  label: string;
  icon: LucideIcon;
};

export function Sidebar({ page, setPage, nav }: { page: Page; setPage: (page: Page) => void; nav: NavItem[] }) {
  return (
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
  );
}
