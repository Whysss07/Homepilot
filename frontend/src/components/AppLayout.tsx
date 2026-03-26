import type { PropsWithChildren } from "react";

import type { FamilySummary, ViewKey } from "../types";

interface AppLayoutProps extends PropsWithChildren {
  currentView: ViewKey;
  onChangeView: (view: ViewKey) => void;
  currentUserName: string;
  families: FamilySummary[];
  activeFamilyId: number | null;
  onChangeFamily: (familyId: number) => void;
  onLogout: () => void;
}

const navItems: Array<{ key: ViewKey; label: string }> = [
  { key: "dashboard", label: "总览" },
  { key: "tasks", label: "事务中心" },
  { key: "finance", label: "财务中心" },
  { key: "shopping", label: "采购清单" },
];

export function AppLayout({
  currentView,
  onChangeView,
  currentUserName,
  families,
  activeFamilyId,
  onChangeFamily,
  onLogout,
  children,
}: AppLayoutProps) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <h1>HomePilot</h1>
          <p>AI 家庭管家</p>
        </div>
        <nav className="nav">
          {navItems.map((item) => (
            <button
              key={item.key}
              className={item.key === currentView ? "nav-item active" : "nav-item"}
              onClick={() => onChangeView(item.key)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="content">
        <header className="topbar">
          <div>
            <h2>家庭事务与财务管家平台</h2>
            <p>把“事、钱、物、人、时间”统一管理起来</p>
          </div>
          <div className="topbar-actions">
            <label className="family-switcher">
              <span>当前家庭</span>
              <select
                value={activeFamilyId ?? ""}
                onChange={(event) => onChangeFamily(Number(event.target.value))}
                disabled={families.length === 0}
              >
                {families.map((family) => (
                  <option key={family.id} value={family.id}>
                    {family.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="user-pill">{currentUserName}</div>
            <button className="secondary-btn" type="button" onClick={onLogout}>
              退出登录
            </button>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
