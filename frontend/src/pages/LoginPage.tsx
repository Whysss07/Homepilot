import { type FormEvent, useMemo, useState } from "react";

interface LoginPageProps {
  onLogin: (username: string, password: string) => Promise<void>;
  onRegister: (payload: { username: string; nickname: string; password: string }) => Promise<void>;
  loading: boolean;
  error: string;
}

type AuthMode = "login" | "register";

export function LoginPage({ onLogin, onRegister, loading, error }: LoginPageProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [username, setUsername] = useState("demo");
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("123456");

  const title = useMemo(() => (mode === "login" ? "登录家庭管家系统" : "注册家庭管家账号"), [mode]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (mode === "login") {
      await onLogin(username, password);
      return;
    }

    await onRegister({ username, nickname, password });
  }

  return (
    <div className="login-shell">
      <div className="login-panel">
        <div>
          <h1>HomePilot</h1>
          <p className="muted">{title}</p>
        </div>

        <div className="auth-switcher">
          <button type="button" className={mode === "login" ? "switch-btn active" : "switch-btn"} onClick={() => setMode("login")}>
            登录
          </button>
          <button type="button" className={mode === "register" ? "switch-btn active" : "switch-btn"} onClick={() => setMode("register")}>
            注册
          </button>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label>
            <span>用户名</span>
            <input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="请输入用户名" required />
          </label>

          {mode === "register" ? (
            <label>
              <span>昵称</span>
              <input value={nickname} onChange={(event) => setNickname(event.target.value)} placeholder="请输入昵称" required />
            </label>
          ) : null}

          <label>
            <span>密码</span>
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="请输入密码" required />
          </label>

          {error ? <div className="error-text">{error}</div> : null}

          <button className="primary-btn login-btn" type="submit" disabled={loading}>
            {loading ? (mode === "login" ? "登录中..." : "注册中...") : mode === "login" ? "登录" : "注册并登录"}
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
