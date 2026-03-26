import { type FormEvent, useState } from "react";

import type { FamilyDetail, ShoppingCreateInput, ShoppingItem } from "../types";

interface ShoppingPageProps {
  family: FamilyDetail | null;
  shoppingItems: ShoppingItem[];
  loading: boolean;
  onCreateShoppingItem: (payload: ShoppingCreateInput) => Promise<void>;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("zh-CN", { style: "currency", currency: "CNY" }).format(value);
}

export function ShoppingPage({ family, shoppingItems, loading, onCreateShoppingItem }: ShoppingPageProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    quantity: "1",
    estimated_price: "",
    category: "日用品",
    purchaser_id: "",
    note: "",
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!family) return;

    try {
      setSubmitting(true);
      setError("");
      await onCreateShoppingItem({
        family_id: family.id,
        name: form.name,
        quantity: Number(form.quantity),
        estimated_price: form.estimated_price ? Number(form.estimated_price) : 0,
        category: form.category,
        purchaser_id: form.purchaser_id ? Number(form.purchaser_id) : null,
        note: form.note,
        status: "pending",
      });
      setForm({ name: "", quantity: "1", estimated_price: "", category: "日用品", purchaser_id: "", note: "" });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "新增采购项失败");
    } finally {
      setSubmitting(false);
    }
  }

  const totalEstimate = shoppingItems.reduce((sum, item) => sum + item.estimated_price * item.quantity, 0);

  return (
    <section className="page-grid two-column-grid">
      <div className="panel">
        <div className="panel-header">
          <h3>采购清单</h3>
          <span className="muted">预估总额 {formatCurrency(totalEstimate)}</span>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>物品</th>
              <th>分类</th>
              <th>数量</th>
              <th>预估价格</th>
              <th>采购人</th>
              <th>状态</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6}>正在加载采购清单...</td>
              </tr>
            ) : shoppingItems.length === 0 ? (
              <tr>
                <td colSpan={6}>暂无采购记录</td>
              </tr>
            ) : (
              shoppingItems.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.name}</strong>
                    <div className="muted small-text">{item.note || "无备注"}</div>
                  </td>
                  <td>{item.category}</td>
                  <td>{item.quantity}</td>
                  <td>{formatCurrency(item.estimated_price)}</td>
                  <td>{item.purchaser_name ?? "未认领"}</td>
                  <td>{item.status}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h3>新增采购项</h3>
          <span className="muted">补充家庭购物清单</span>
        </div>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            <span>物品名称</span>
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          </label>
          <label>
            <span>分类</span>
            <input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} />
          </label>
          <label>
            <span>数量</span>
            <input
              type="number"
              min="1"
              value={form.quantity}
              onChange={(event) => setForm({ ...form, quantity: event.target.value })}
              required
            />
          </label>
          <label>
            <span>预估价格</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.estimated_price}
              onChange={(event) => setForm({ ...form, estimated_price: event.target.value })}
            />
          </label>
          <label className="full-width">
            <span>采购人</span>
            <select value={form.purchaser_id} onChange={(event) => setForm({ ...form, purchaser_id: event.target.value })}>
              <option value="">未认领</option>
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
            {submitting ? "提交中..." : "加入采购清单"}
          </button>
        </form>
      </div>
    </section>
  );
}
