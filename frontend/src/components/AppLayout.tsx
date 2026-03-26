import type { PropsWithChildren } from "react";

type ViewKey = "dashboard" | "tasks" | "finance";

interface AppLayoutProps extends PropsWithChildren {
  currentView: ViewKey;
  onChangeView: (view: ViewKey) => void;
}

const navItems: Array<{ key: ViewKey; label: string }> = [
  { key: "dashboard", label: "总览" },
  { key: "tasks", label: "事务中心" },
  { key: "finance", label: "财务中心" },
];

export function AppLayout({ currentView, onChangeView, children }: AppLayoutProps) {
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
          <div className="user-pill">演示账号 / 管理员</div>
        </header>
        {children}
      </main>
    </div>
  );
}

