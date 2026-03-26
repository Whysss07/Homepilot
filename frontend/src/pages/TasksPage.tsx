import { type FormEvent, useMemo, useState } from "react";

import type { FamilyDetail, TaskCreateInput, TaskItem } from "../types";

interface TasksPageProps {
  family: FamilyDetail | null;
  tasks: TaskItem[];
  loading: boolean;
  onCreateTask: (payload: TaskCreateInput) => Promise<void>;
}

function toLocalDatetimeValue(value: string | null): string {
  if (!value) return "";
  return value.slice(0, 16);
}

function formatDatetime(value: string | null): string {
  if (!value) return "未设置";
  return new Date(value).toLocaleString("zh-CN", { hour12: false });
}

export function TasksPage({ family, tasks, loading, onCreateTask }: TasksPageProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "medium",
    assignee_id: "",
    due_at: "",
    repeat_rule: "none",
  });

  const members = useMemo(() => family?.members ?? [], [family]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!family) return;

    try {
      setSubmitting(true);
      setError("");
      await onCreateTask({
        family_id: family.id,
        title: form.title,
        description: form.description,
        priority: form.priority,
        assignee_id: form.assignee_id ? Number(form.assignee_id) : null,
        due_at: form.due_at ? new Date(form.due_at).toISOString() : null,
        repeat_rule: form.repeat_rule,
        status: "pending",
      });
      setForm({ title: "", description: "", priority: "medium", assignee_id: "", due_at: "", repeat_rule: "none" });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "创建任务失败");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-grid two-column-grid">
      <div className="panel">
        <div className="panel-header">
          <h3>家庭事务列表</h3>
          <span className="muted">共 {tasks.length} 项</span>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>任务</th>
              <th>负责人</th>
              <th>截止时间</th>
              <th>优先级</th>
              <th>状态</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5}>正在加载任务...</td>
              </tr>
            ) : tasks.length === 0 ? (
              <tr>
                <td colSpan={5}>暂无任务记录</td>
              </tr>
            ) : (
              tasks.map((task) => (
                <tr key={task.id}>
                  <td>
                    <strong>{task.title}</strong>
                    <div className="muted small-text">{task.description || "无描述"}</div>
                  </td>
                  <td>{task.assignee_name ?? "未分配"}</td>
                  <td>{formatDatetime(task.due_at)}</td>
                  <td>{task.priority}</td>
                  <td>{task.status}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h3>新建任务</h3>
          <span className="muted">直接写入后端数据库</span>
        </div>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            <span>任务标题</span>
            <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
          </label>
          <label>
            <span>负责人</span>
            <select value={form.assignee_id} onChange={(event) => setForm({ ...form, assignee_id: event.target.value })}>
              <option value="">未分配</option>
              {members.map((member) => (
                <option key={member.user_id} value={member.user_id}>
                  {member.nickname}
                </option>
              ))}
            </select>
          </label>
          <label className="full-width">
            <span>任务描述</span>
            <textarea
              rows={3}
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
            />
          </label>
          <label>
            <span>优先级</span>
            <select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>
              <option value="low">low</option>
              <option value="medium">medium</option>
              <option value="high">high</option>
            </select>
          </label>
          <label>
            <span>重复规则</span>
            <select value={form.repeat_rule} onChange={(event) => setForm({ ...form, repeat_rule: event.target.value })}>
              <option value="none">none</option>
              <option value="daily">daily</option>
              <option value="weekly">weekly</option>
              <option value="monthly">monthly</option>
            </select>
          </label>
          <label className="full-width">
            <span>截止时间</span>
            <input
              type="datetime-local"
              value={toLocalDatetimeValue(form.due_at)}
              onChange={(event) => setForm({ ...form, due_at: event.target.value })}
            />
          </label>
          {error ? <div className="error-text full-width">{error}</div> : null}
          <button className="primary-btn" type="submit" disabled={submitting || !family}>
            {submitting ? "提交中..." : "创建任务"}
          </button>
        </form>
      </div>
    </section>
  );
}
