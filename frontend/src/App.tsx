import { useCallback, useEffect, useMemo, useState } from "react";

import { apiClient } from "./api/client";
import { AppLayout } from "./components/AppLayout";
import { DashboardPage } from "./pages/DashboardPage";
import { FinancePage } from "./pages/FinancePage";
import { LoginPage } from "./pages/LoginPage";
import { TasksPage } from "./pages/TasksPage";
import type {
  BudgetOverview,
  ExpenseCreateInput,
  ExpenseItem,
  FamilyDetail,
  FamilySummary,
  Session,
  TaskCreateInput,
  TaskItem,
  ViewKey,
} from "./types";

const SESSION_STORAGE_KEY = "homepilot-session";

function readStoredSession(): Session | null {
  const rawValue = window.localStorage.getItem(SESSION_STORAGE_KEY);
  if (!rawValue) return null;

  try {
    return JSON.parse(rawValue) as Session;
  } catch {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    return null;
  }
}

export default function App() {
  const [view, setView] = useState<ViewKey>("dashboard");
  const [session, setSession] = useState<Session | null>(() => readStoredSession());
  const [families, setFamilies] = useState<FamilySummary[]>([]);
  const [activeFamilyId, setActiveFamilyId] = useState<number | null>(null);
  const [familyDetail, setFamilyDetail] = useState<FamilyDetail | null>(null);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [budget, setBudget] = useState<BudgetOverview | null>(null);
  const [summary, setSummary] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [error, setError] = useState("");

  const refreshFamilyData = useCallback(async (familyId: number) => {
    setDataLoading(true);
    setError("");
    try {
      const [family, nextTasks, nextExpenses, nextBudget, nextSummary] = await Promise.all([
        apiClient.getFamily(familyId),
        apiClient.getTasks(familyId),
        apiClient.getExpenses(familyId),
        apiClient.getBudgetOverview(familyId),
        apiClient.getSummary(familyId),
      ]);
      setFamilyDetail(family);
      setTasks(nextTasks);
      setExpenses(nextExpenses);
      setBudget(nextBudget);
      setSummary(nextSummary.content);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "加载家庭数据失败");
    } finally {
      setDataLoading(false);
    }
  }, []);

  const loadFamilies = useCallback(async () => {
    const familyList = await apiClient.getFamilies();
    setFamilies(familyList);
    setActiveFamilyId((current) => {
      if (current && familyList.some((family) => family.id === current)) {
        return current;
      }
      return familyList[0]?.id ?? null;
    });
  }, []);

  useEffect(() => {
    if (!session) return;
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  }, [session]);

  useEffect(() => {
    if (!session) return;
    loadFamilies().catch((loadError: unknown) => {
      setError(loadError instanceof Error ? loadError.message : "加载家庭列表失败");
    });
  }, [session, loadFamilies]);

  useEffect(() => {
    if (!session || !activeFamilyId) return;
    refreshFamilyData(activeFamilyId).catch(() => undefined);
  }, [session, activeFamilyId, refreshFamilyData]);

  const handleLogin = useCallback(async (username: string, password: string) => {
    setAuthLoading(true);
    setError("");
    try {
      const nextSession = await apiClient.login(username, password);
      setSession(nextSession);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "登录失败");
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const handleCreateTask = useCallback(
    async (payload: TaskCreateInput) => {
      await apiClient.createTask(payload);
      await refreshFamilyData(payload.family_id);
      setView("tasks");
    },
    [refreshFamilyData],
  );

  const handleCreateExpense = useCallback(
    async (payload: ExpenseCreateInput) => {
      await apiClient.createExpense(payload);
      await refreshFamilyData(payload.family_id);
      setView("finance");
    },
    [refreshFamilyData],
  );

  const content = useMemo(() => {
    if (view === "tasks") {
      return <TasksPage family={familyDetail} tasks={tasks} loading={dataLoading} onCreateTask={handleCreateTask} />;
    }
    if (view === "finance") {
      return (
        <FinancePage
          family={familyDetail}
          expenses={expenses}
          budget={budget}
          loading={dataLoading}
          onCreateExpense={handleCreateExpense}
        />
      );
    }
    return (
      <DashboardPage
        family={familyDetail}
        tasks={tasks}
        expenses={expenses}
        budget={budget}
        summary={summary}
        loading={dataLoading}
      />
    );
  }, [budget, dataLoading, expenses, familyDetail, handleCreateExpense, handleCreateTask, summary, tasks, view]);

  if (!session) {
    return <LoginPage onSubmit={handleLogin} loading={authLoading} error={error} />;
  }

  return (
    <AppLayout
      currentView={view}
      onChangeView={setView}
      currentUserName={session.user.nickname}
      families={families}
      activeFamilyId={activeFamilyId}
      onChangeFamily={(familyId) => setActiveFamilyId(familyId)}
    >
      {error ? <div className="error-banner">{error}</div> : null}
      {content}
    </AppLayout>
  );
}
