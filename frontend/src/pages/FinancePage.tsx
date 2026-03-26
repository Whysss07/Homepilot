import { type FormEvent, useState } from "react";

import type { BudgetOverview, ExpenseCreateInput, ExpenseItem, FamilyDetail } from "../types";

interface FinancePageProps {
  family: FamilyDetail | null;
  expenses: ExpenseItem[];
  budget: BudgetOverview | null;
  loading: boolean;
  onCreateExpense: (payload: ExpenseCreateInput) => Promise<void>;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("zh-CN", { style: "currency", currency: "CNY" }).format(value);
}

export function FinancePage({ family, expenses, budget, loading, onCreateExpense }: FinancePageProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    category: "日用品",
    amount: "",
    payment_method: "微信",
    note: "",
    user_id: "",
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!family) return;

    try {
      setSubmitting(true);
      setError("");
      await onCreateExpense({
        family_id: family.id,
        user_id: form.user_id ? Number(form.user_id) : null,
        category: form.category,
        amount: Number(form.amount),
        payment_method: form.payment_method,
        note: form.note,
      });
      setForm({ category: "日用品", amount: "", payment_method: "微信", note: "", user_id: "" });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "新增支出失败");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-grid two-column-grid">
      <div className="panel">
        <div className="panel-header">
          <h3>支出记录</h3>
          <span className="muted">共 {expenses.length} 笔</span>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>分类</th>
              <th>金额</th>
              <th>支付方式</th>
              <th>备注</th>
              <th>时间</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5}>正在加载支出...</td>
              </tr>
            ) : expenses.length === 0 ? (
              <tr>
                <td colSpan={5}>暂无支出记录</td>
              </tr>
            ) : (
              expenses.map((expense) => (
                <tr key={expense.id}>
                  <td>{expense.category}</td>
                  <td>{formatCurrency(expense.amount)}</td>
                  <td>{expense.payment_method}</td>
                  <td>{expense.note || "-"}</td>
                  <td>{new Date(expense.occurred_at).toLocaleString("zh-CN", { hour12: false })}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="panel page-grid">
        <div>
          <h3>预算概览</h3>
          <p className="muted">
            {budget
              ? `本月预算 ${formatCurrency(budget.total_budget)}，已使用 ${formatCurrency(budget.used_budget)}，剩余 ${formatCurrency(budget.remaining_budget)}`
              : "当前尚未配置预算，后续可继续扩展预算设置页面。"}
          </p>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            <span>支出分类</span>
            <input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} required />
          </label>
          <label>
            <span>金额</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.amount}
              onChange={(event) => setForm({ ...form, amount: event.target.value })}
              required
            />
          </label>
          <label>
            <span>支付方式</span>
            <select value={form.payment_method} onChange={(event) => setForm({ ...form, payment_method: event.target.value })}>
              <option value="微信">微信</option>
              <option value="支付宝">支付宝</option>
              <option value="现金">现金</option>
              <option value="银行卡">银行卡</option>
            </select>
          </label>
          <label>
            <span>记录人</span>
            <select value={form.user_id} onChange={(event) => setForm({ ...form, user_id: event.target.value })}>
              <option value="">未指定</option>
              {family?.members.map((member) => (
                <option key={member.user_id} value={member.user_id}>
                  {member.nickname}
                </option>
              ))}
            </select>
          </label>
          <label className="full-width">
            <span>备注</span>
            <textarea rows={3} value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} />
          </label>
          {error ? <div className="error-text full-width">{error}</div> : null}
          <button className="primary-btn" type="submit" disabled={submitting || !family}>
            {submitting ? "提交中..." : "新增支出"}
          </button>
        </form>
      </div>
    </section>
  );
}
