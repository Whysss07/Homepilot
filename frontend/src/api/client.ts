import type {
  BudgetOverview,
  ExpenseCreateInput,
  ExpenseItem,
  FamilyCreateInput,
  FamilyDetail,
  FamilyMemberCreateInput,
  FamilySummary,
  RegisterInput,
  Session,
  ShoppingCreateInput,
  ShoppingItem,
  SummaryResponse,
  TaskCreateInput,
  TaskItem,
  User,
} from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000/api/v1";

interface RequestOptions extends RequestInit {
  token?: string;
}

async function parseErrorMessage(response: Response): Promise<string> {
  const rawText = await response.text();
  if (!rawText) return `请求失败: ${response.status}`;

  try {
    const parsed = JSON.parse(rawText) as { detail?: string };
    return parsed.detail ?? rawText;
  } catch {
    return rawText;
  }
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");

  if (options.token) {
    headers.set("Authorization", `Bearer ${options.token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const apiClient = {
  register: (payload: RegisterInput) =>
    request<User>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (username: string, password: string) =>
    request<Session>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  getFamilies: (userId?: number) => request<FamilySummary[]>(userId ? `/families?user_id=${userId}` : "/families"),

  createFamily: (payload: FamilyCreateInput) =>
    request<FamilyDetail>("/families", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  addFamilyMember: (familyId: number, payload: FamilyMemberCreateInput) =>
    request<FamilyDetail>(`/families/${familyId}/members`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getFamily: (familyId: number) => request<FamilyDetail>(`/families/${familyId}`),

  getTasks: (familyId: number) => request<TaskItem[]>(`/tasks?family_id=${familyId}`),

  createTask: (payload: TaskCreateInput) =>
    request<TaskItem>("/tasks", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getExpenses: (familyId: number) => request<ExpenseItem[]>(`/finance/expenses?family_id=${familyId}`),

  createExpense: (payload: ExpenseCreateInput) =>
    request<ExpenseItem>("/finance/expenses", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getShoppingItems: (familyId: number) => request<ShoppingItem[]>(`/shopping?family_id=${familyId}`),

  createShoppingItem: (payload: ShoppingCreateInput) =>
    request<ShoppingItem>("/shopping", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getBudgetOverview: (familyId: number) => request<BudgetOverview>(`/finance/budget?family_id=${familyId}`),

  getSummary: (familyId: number, period: "weekly" | "monthly" = "weekly") =>
    request<SummaryResponse>("/ai/summary", {
      method: "POST",
      body: JSON.stringify({ family_id: familyId, period }),
    }),
};
