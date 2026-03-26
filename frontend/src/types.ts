export type ViewKey = "dashboard" | "tasks" | "finance" | "shopping";

export interface User {
  id: number;
  username: string;
  nickname: string;
  created_at: string;
}

export interface Session {
  access_token: string;
  token_type: string;
  user: User;
}

export interface RegisterInput {
  username: string;
  nickname: string;
  password: string;
}

export interface FamilyCreateInput {
  name: string;
  description?: string;
  owner_id: number;
}

export interface FamilyMemberCreateInput {
  username: string;
  role?: string;
}

export interface FamilySummary {
  id: number;
  name: string;
  description: string;
  owner_id: number;
  member_count: number;
  created_at: string;
}

export interface FamilyMember {
  id: number;
  family_id: number;
  user_id: number;
  role: string;
  nickname: string;
  username: string;
}

export interface FamilyDetail {
  id: number;
  name: string;
  description: string;
  owner_id: number;
  created_at: string;
  members: FamilyMember[];
}

export interface TaskItem {
  id: number;
  family_id: number;
  title: string;
  description: string;
  status: string;
  priority: string;
  assignee_id: number | null;
  assignee_name: string | null;
  due_at: string | null;
  repeat_rule: string;
  created_at: string;
}

export interface ExpenseItem {
  id: number;
  family_id: number;
  user_id: number | null;
  category: string;
  amount: number;
  payment_method: string;
  note: string;
  occurred_at: string;
  created_at: string;
}

export interface BudgetOverview {
  month: string;
  family_id: number;
  total_budget: number;
  used_budget: number;
  remaining_budget: number;
  expense_count: number;
}

export interface ShoppingItem {
  id: number;
  family_id: number;
  name: string;
  quantity: number;
  estimated_price: number;
  category: string;
  status: string;
  purchaser_id: number | null;
  purchaser_name: string | null;
  note: string;
  created_at: string;
}

export interface SummaryResponse {
  content: string;
}

export interface TaskCreateInput {
  family_id: number;
  title: string;
  description?: string;
  priority?: string;
  status?: string;
  assignee_id?: number | null;
  due_at?: string | null;
  repeat_rule?: string;
}

export interface ExpenseCreateInput {
  family_id: number;
  user_id?: number | null;
  category: string;
  amount: number;
  payment_method?: string;
  note?: string;
  occurred_at?: string | null;
}

export interface ShoppingCreateInput {
  family_id: number;
  name: string;
  quantity?: number;
  estimated_price?: number;
  category?: string;
  status?: string;
  purchaser_id?: number | null;
  note?: string;
}
