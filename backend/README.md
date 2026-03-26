# Backend

HomePilot 后端服务，基于 FastAPI + SQLAlchemy。

当前版本已经完成家庭事务与财务管家系统的基础后端能力，支持真实 CRUD、数据库初始化和演示数据注入。

---

## 当前已实现功能

- 用户注册
- 用户登录
- 家庭列表查询
- 家庭详情查询
- 家庭创建、更新、删除
- 家庭成员新增、移除
- 任务 CRUD
- 支出记录 CRUD
- 采购清单 CRUD
- 月度预算查询 / 创建 / 更新
- AI 家庭摘要生成
- 启动自动建表
- 首次启动自动写入演示数据

---

## 目录结构

```text
backend/
├── app/
│   ├── api/              # 路由层
│   ├── core/             # 配置、数据库、安全
│   ├── db/               # 数据库初始化
│   ├── models/           # ORM 模型
│   ├── schemas/          # 请求 / 响应模型
│   └── services/         # 业务服务
├── requirements.txt
└── README.md
```

---

## 主要接口模块

### 认证模块

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`

### 家庭模块

- `GET /api/v1/families`
- `GET /api/v1/families/{family_id}`
- `POST /api/v1/families`
- `PATCH /api/v1/families/{family_id}`
- `DELETE /api/v1/families/{family_id}`
- `POST /api/v1/families/{family_id}/members`
- `DELETE /api/v1/families/{family_id}/members/{member_id}`

### 任务模块

- `GET /api/v1/tasks`
- `GET /api/v1/tasks/{task_id}`
- `POST /api/v1/tasks`
- `PATCH /api/v1/tasks/{task_id}`
- `DELETE /api/v1/tasks/{task_id}`

### 财务模块

- `GET /api/v1/finance/expenses`
- `GET /api/v1/finance/expenses/{expense_id}`
- `POST /api/v1/finance/expenses`
- `PATCH /api/v1/finance/expenses/{expense_id}`
- `DELETE /api/v1/finance/expenses/{expense_id}`
- `GET /api/v1/finance/budget`
- `GET /api/v1/finance/budgets`
- `POST /api/v1/finance/budgets`
- `PATCH /api/v1/finance/budgets/{budget_id}`

### 采购模块

- `GET /api/v1/shopping`
- `GET /api/v1/shopping/{item_id}`
- `POST /api/v1/shopping`
- `PATCH /api/v1/shopping/{item_id}`
- `DELETE /api/v1/shopping/{item_id}`

### AI 模块

- `POST /api/v1/ai/summary`

---

## 默认演示数据

首次初始化数据库后会自动生成：

- 用户：`demo / 123456`
- 用户：`parent / 123456`
- 家庭：`温馨之家`
- 示例任务、支出、预算、采购数据

---

## 启动方式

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

---

## 默认环境变量

参考：

- `backend/.env.example`

开发默认数据库：

```bash
DATABASE_URL=sqlite:///./homepilot.db
```

---

## 当前版本定位

这个后端版本适合作为：

- 课程设计中期版本
- 前后端联调版本
- 后续扩展家庭资产、提醒中心的基础服务层

---

## 下一步建议

建议继续补充：

1. Alembic 数据库迁移
2. JWT 鉴权
3. 权限控制
4. 单元测试 / 接口测试
5. 家庭资产与提醒模块
6. OCR 与自然语言记账
