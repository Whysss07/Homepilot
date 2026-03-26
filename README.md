# HomePilot

基于 AI 的家庭事务与财务管家系统。

当前版本已经不是单纯骨架，而是一个可运行的前后端分离项目，包含真实后端 CRUD、数据库初始化、前端页面联调和基础 AI 摘要能力。

---

## 项目简介

HomePilot 面向家庭生活场景，目标是统一管理：

- 家庭事务
- 家庭支出
- 家庭成员协作
- 月度预算
- AI 家庭摘要

项目定位不是“记账工具”或“备忘录”，而是一个家庭生活管理中枢。

---

## 当前已实现功能

### 后端

- 用户注册 / 登录
- 家庭列表与家庭详情查询
- 家庭成员管理
- 任务 CRUD
- 支出记录 CRUD
- 月度预算查询 / 创建 / 更新
- 启动自动建表
- 首次启动自动写入演示数据
- 基于数据库真实数据生成 AI 家庭摘要

### 前端

- 登录页
- 家庭切换
- 总览页
- 任务列表页
- 财务列表页
- 新建任务表单
- 新增支出表单
- 调用真实后端 API 展示数据

---

## 默认技术栈

- 前端：React + TypeScript + Vite
- 后端：FastAPI + SQLAlchemy
- 数据库：SQLite（开发默认）/ PostgreSQL（可扩展）
- 缓存：Redis（已预留）
- AI：大模型摘要接口预留

---

## 项目结构

```text
.
├── backend/              # FastAPI 后端
│   ├── app/
│   │   ├── api/          # 路由层
│   │   ├── core/         # 配置、数据库、安全
│   │   ├── db/           # 数据库初始化
│   │   ├── models/       # ORM 模型
│   │   ├── schemas/      # Pydantic 模型
│   │   └── services/     # 业务服务
│   └── README.md
├── frontend/             # React 前端
│   ├── src/
│   │   ├── api/          # 前端请求层
│   │   ├── components/   # 通用组件
│   │   ├── pages/        # 页面
│   │   └── types.ts      # 类型定义
│   └── README.md
├── docs/                 # 架构文档
└── docker-compose.yml
```

---

## 演示账号

- 用户名：`demo`
- 密码：`123456`

另有辅助账号：

- 用户名：`parent`
- 密码：`123456`

---

## 本地启动方式

## 1）启动后端

进入目录：

```bash
cd backend
```

如果你已经创建过虚拟环境，可直接运行：

```bash
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

接口文档地址：

- [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

手动初始化数据库：

```bash
.\.venv\Scripts\python.exe -m app.db.init_db
```

---

## 2）启动前端

进入目录：

```bash
cd frontend
```

安装依赖：

```bash
npm install
```

启动开发环境：

```bash
npm run dev
```

生产构建：

```bash
npm run build
```

预览构建结果：

```bash
npm run preview
```

---

## 前端环境变量

`frontend/.env.example`

```bash
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

如果后端端口或地址变化，只需修改这个变量。

---

## 后端核心接口

### 认证

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`

### 家庭

- `GET /api/v1/families`
- `GET /api/v1/families/{family_id}`
- `POST /api/v1/families`
- `PATCH /api/v1/families/{family_id}`
- `DELETE /api/v1/families/{family_id}`

### 任务

- `GET /api/v1/tasks`
- `GET /api/v1/tasks/{task_id}`
- `POST /api/v1/tasks`
- `PATCH /api/v1/tasks/{task_id}`
- `DELETE /api/v1/tasks/{task_id}`

### 财务

- `GET /api/v1/finance/expenses`
- `GET /api/v1/finance/expenses/{expense_id}`
- `POST /api/v1/finance/expenses`
- `PATCH /api/v1/finance/expenses/{expense_id}`
- `DELETE /api/v1/finance/expenses/{expense_id}`
- `GET /api/v1/finance/budget`
- `GET /api/v1/finance/budgets`
- `POST /api/v1/finance/budgets`
- `PATCH /api/v1/finance/budgets/{budget_id}`

### AI

- `POST /api/v1/ai/summary`

---

## 当前版本特点

这个版本适合作为：

- 课程设计中期检查版本
- 演示版原型
- 后续继续扩展的基础工程

它已经具备：

- 明确的前后端分层
- 真实数据库读写
- 可继续扩展的模块边界
- 适合继续补“采购清单 / 家庭资产 / 提醒中心 / OCR / AI Agent”

---

## 下一步建议

建议后续优先扩展以下模块：

1. 采购清单模块
2. 家庭资产模块
3. 账单提醒模块
4. 权限与鉴权完善
5. 测试与部署文档
6. OCR 与自然语言记账

---

## 说明

当前仓库适合继续整理后提交到 GitHub。

建议提交前排除以下本地文件：

- 本地数据库文件
- 运行日志
- 临时目录
- 虚拟环境

如果你愿意，我下一步可以继续帮你：

- 补 `.gitignore`
- 整理成适合上传 GitHub 的状态
- 生成提交说明（commit message）
- 写项目使用手册
