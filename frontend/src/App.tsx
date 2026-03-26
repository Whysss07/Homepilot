import { useCallback, useEffect, useMemo, useState } from "react";

import { apiClient } from "./api/client";
import { AppLayout } from "./components/AppLayout";
import { CreateFamilyPage } from "./pages/CreateFamilyPage";
import { DashboardPage } from "./pages/DashboardPage";
import { FinancePage } from "./pages/FinancePage";
import { LoginPage } from "./pages/LoginPage";
import { ShoppingPage } from "./pages/ShoppingPage";
import { TasksPage } from "./pages/TasksPage";
import type {
  BudgetOverview,
  ExpenseCreateInput,
  ExpenseItem,
  FamilyDetail,
  FamilySummary,
  RegisterInput,
  Session,
  ShoppingCreateInput,
  ShoppingItem,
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
  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>([]);
  const [budget, setBudget] = useState<BudgetOverview | null>(null);
  const [summary, setSummary] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [error, setError] = useState("");

  const clearUserState = useCallback(() => {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    setSession(null);
    setFamilies([]);
    setActiveFamilyId(null);
    setFamilyDetail(null);
    setTasks([]);
    setExpenses([]);
    setShoppingItems([]);
    setBudget(null);
    setSummary("");
    setView("dashboard");
    setError("");
  }, []);

  const refreshFamilyData = useCallback(async (familyId: number) => {
    setDataLoading(true);
    setError("");
    try {
      const [family, nextTasks, nextExpenses, nextShoppingItems, nextBudget, nextSummary] = await Promise.all([
        apiClient.getFamily(familyId),
        apiClient.getTasks(familyId),
        apiClient.getExpenses(familyId),
        apiClient.getShoppingItems(familyId),
        apiClient.getBudgetOverview(familyId),
        apiClient.getSummary(familyId),
      ]);
      setFamilyDetail(family);
      setTasks(nextTasks);
      setExpenses(nextExpenses);
      setShoppingItems(nextShoppingItems);
      setBudget(nextBudget);
      setSummary(nextSummary.content);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "加载家庭数据失败");
      throw loadError;
    } finally {
      setDataLoading(false);
    }
  }, []);

  const loadFamilies = useCallback(async (userId: number) => {
    const familyList = await apiClient.getFamilies(userId);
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
    loadFamilies(session.user.id).catch((loadError: unknown) => {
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
      throw loginError;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const handleRegister = useCallback(async (payload: RegisterInput) => {
    setAuthLoading(true);
    setError("");
    try {
      await apiClient.register(payload);
      const nextSession = await apiClient.login(payload.username, payload.password);
      setSession(nextSession);
    } catch (registerError) {
      setError(registerError instanceof Error ? registerError.message : "注册失败");
      throw registerError;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const handleCreateFamily = useCallback(
    async (payload: { name: string; description: string }) => {
      if (!session) return;
      setDataLoading(true);
      setError("");
      try {
        const family = await apiClient.createFamily({
          name: payload.name,
          description: payload.description,
          owner_id: session.user.id,
        });
        await loadFamilies(session.user.id);
        setActiveFamilyId(family.id);
      } catch (createError) {
        setError(createError instanceof Error ? createError.message : "创建家庭失败");
        throw createError;
      } finally {
        setDataLoading(false);
      }
    },
    [loadFamilies, session],
  );

  const handleAddFamilyMember = useCallback(
    async (username: string, role: string) => {
      if (!activeFamilyId) return;
      await apiClient.addFamilyMember(activeFamilyId, { username, role });
      await refreshFamilyData(activeFamilyId);
    },
    [activeFamilyId, refreshFamilyData],
  );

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

  const handleCreateShoppingItem = useCallback(
    async (payload: ShoppingCreateInput) => {
      await apiClient.createShoppingItem(payload);
      await refreshFamilyData(payload.family_id);
      setView("shopping");
    },
    [refreshFamilyData],
  );

  const content = useMemo(() => {
    if (!activeFamilyId || families.length === 0) {
      return null;
    }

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
    if (view === "shopping") {
      return (
        <ShoppingPage
          family={familyDetail}
          shoppingItems={shoppingItems}
          loading={dataLoading}
          onCreateShoppingItem={handleCreateShoppingItem}
        />
      );
    }
    return (
      <DashboardPage
        family={familyDetail}
        tasks={tasks}
        expenses={expenses}
        shoppingItems={shoppingItems}
        budget={budget}
        summary={summary}
        loading={dataLoading}
        onAddFamilyMember={handleAddFamilyMember}
      />
    );
  }, [
    activeFamilyId,
    budget,
    dataLoading,
    expenses,
    families.length,
    familyDetail,
    handleAddFamilyMember,
    handleCreateExpense,
    handleCreateShoppingItem,
    handleCreateTask,
    shoppingItems,
    summary,
    tasks,
    view,
  ]);

  if (!session) {
    return <LoginPage onLogin={handleLogin} onRegister={handleRegister} loading={authLoading} error={error} />;
  }

  if (families.length === 0) {
    return (
      <CreateFamilyPage
        currentUserName={session.user.nickname}
        loading={dataLoading}
        error={error}
        onCreateFamily={handleCreateFamily}
      />
    );
  }

  return (
    <AppLayout
      currentView={view}
      onChangeView={setView}
      currentUserName={session.user.nickname}
      families={families}
      activeFamilyId={activeFamilyId}
      onChangeFamily={(familyId) => setActiveFamilyId(familyId)}
      onLogout={clearUserState}
    >
      {error ? <div className="error-banner">{error}</div> : null}
      {content}
    </AppLayout>
  );
}
