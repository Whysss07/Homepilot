import { type FormEvent, useState } from "react";

interface CreateFamilyPageProps {
  currentUserName: string;
  loading: boolean;
  error: string;
  onCreateFamily: (payload: { name: string; description: string }) => Promise<void>;
}

export function CreateFamilyPage({ currentUserName, loading, error, onCreateFamily }: CreateFamilyPageProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onCreateFamily({ name, description });
  }

  return (
    <div className="login-shell">
      <div className="login-panel">
        <div>
          <h1>欢迎，{currentUserName}</h1>
          <p className="muted">你还没有加入任何家庭，请先创建一个家庭开始使用 HomePilot。</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label>
            <span>家庭名称</span>
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="例如：温馨之家" required />
          </label>
          <label>
            <span>家庭描述</span>
            <textarea rows={3} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="例如：用于管理日常采购、家庭账目和待办事项" />
          </label>
          {error ? <div className="error-text">{error}</div> : null}
          <button className="primary-btn login-btn" type="submit" disabled={loading}>
            {loading ? "创建中..." : "创建家庭"}
          </button>
        </form>
      </div>
    </div>
  );
}
