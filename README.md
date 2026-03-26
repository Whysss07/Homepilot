# HomePilot

基于 AI 的家庭事务与财务管家系统。

当前版本已经不是单纯骨架，而是一个可运行的前后端分离项目，具备真实后端 CRUD、数据库初始化、前端页面联调，以及注册、自动登录、创建家庭、家庭协作、采购清单等核心能力。

---

## 项目简介

HomePilot 面向家庭生活场景，目标是统一管理：

- 家庭事务
- 家庭支出
- 采购清单
- 家庭成员协作
- 月度预算
- AI 家庭摘要

项目定位不是“记账工具”或“备忘录”，而是一个家庭生活管理中枢。

---

## 当前已实现功能

### 用户与登录流程

- 前端注册
- 前端登录
- 注册后自动登录
- 新用户首次进入自动创建家庭
- 顶部退出登录
- 本地登录态持久化

### 家庭模块

- 家庭创建
- 家庭列表查询
- 家庭详情查询
- 家庭成员查看
- 按用户名添加家庭成员
- 家庭按当前用户过滤展示

### 任务模块

- 任务列表查询
- 新建任务
- 后端任务 CRUD
- 任务负责人分配

### 财务模块

- 支出列表查询
- 新增支出
- 月度预算查询
- 后端财务 CRUD

### 采购模块

- 采购清单列表
- 新增采购项
- 采购人认领
- 采购统计展示
- 后端采购 CRUD

### AI 能力

- 基于真实数据库数据生成家庭摘要
- 摘要中融合任务、支出、采购清单统计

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

辅助账号：

- 用户名：`parent`
- 密码：`123456`

你也可以在前端直接注册新账号。

---

## 本地启动方式

### 1）启动后端

```bash
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

接口文档：

- [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

手动初始化数据库：

```bash
.\.venv\Scripts\python.exe -m app.db.init_db
```

### 2）启动前端

```bash
cd frontend
npm install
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

## 前端使用流程

### 老用户

1. 打开前端页面
2. 登录账号
3. 进入已有家庭
4. 管理任务、支出、采购清单

### 新用户

1. 打开前端页面
2. 切换到“注册”
3. 注册成功后自动登录
4. 如果尚未加入家庭，系统自动进入“创建家庭”页面
5. 创建家庭后进入主界面
6. 可以在总览页按用户名添加家庭成员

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
- `POST /api/v1/families/{family_id}/members`
- `DELETE /api/v1/families/{family_id}/members/{member_id}`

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

### 采购

- `GET /api/v1/shopping`
- `GET /api/v1/shopping/{item_id}`
- `POST /api/v1/shopping`
- `PATCH /api/v1/shopping/{item_id}`
- `DELETE /api/v1/shopping/{item_id}`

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
- 新用户完整首登流程
- 家庭协作基础能力
- 可继续扩展的模块边界

---

## 下一步建议

建议后续优先扩展以下模块：

1. 家庭资产模块
2. 账单提醒模块
3. 家庭成员移除与角色修改
4. 采购项状态切换
5. 权限与鉴权完善
6. OCR 与自然语言记账
7. 测试与部署文档
