import { useMemo, useState } from "react";
import { DashboardPage } from "./pages/DashboardPage";
import { FinancePage } from "./pages/FinancePage";
import { TasksPage } from "./pages/TasksPage";
import { AppLayout } from "./components/AppLayout";

type ViewKey = "dashboard" | "tasks" | "finance";

export default function App() {
  const [view, setView] = useState<ViewKey>("dashboard");

  const content = useMemo(() => {
    if (view === "tasks") return <TasksPage />;
    if (view === "finance") return <FinancePage />;
    return <DashboardPage />;
  }, [view]);

  return (
    <AppLayout currentView={view} onChangeView={setView}>
      {content}
    </AppLayout>
  );
}

