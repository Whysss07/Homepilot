import { type FormEvent, useState } from "react";

interface LoginPageProps {
  onSubmit: (username: string, password: string) => Promise<void>;
  loading: boolean;
  error: string;
}

export function LoginPage({ onSubmit, loading, error }: LoginPageProps) {
  const [username, setUsername] = useState("demo");
  const [password, setPassword] = useState("123456");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit(username, password);
  }

  return (
    <div className="login-shell">
      <div className="login-panel">
        <div>
          <h1>HomePilot</h1>
          <p className="muted">登录家庭管家系统，开始管理家庭事务、支出和摘要。</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label>
            <span>用户名</span>
            <input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="请输入用户名" />
          </label>
          <label>
            <span>密码</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="请输入密码"
            />
          </label>
          {error ? <div className="error-text">{error}</div> : null}
          <button className="primary-btn login-btn" type="submit" disabled={loading}>
            {loading ? "登录中..." : "登录"}
          </button>
        </form>

        <div className="demo-hint">
          <strong>演示账号：</strong>
          <span>demo / 123456</span>
        </div>
      </div>
    </div>
  );
}
