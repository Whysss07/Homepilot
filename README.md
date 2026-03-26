# HomePilot

基于 AI 的家庭事务与财务管家系统代码骨架。

## 默认技术栈

- 前端：React + TypeScript + Vite
- 后端：FastAPI + SQLAlchemy
- 数据层：PostgreSQL + Redis
- AI 层：预留大模型编排与 OCR 接口

## 目录结构

```text
.
├── backend/          # FastAPI 服务
├── frontend/         # React 前端
├── docs/             # 架构与设计文档
└── docker-compose.yml
```

## 当前已完成

- 家庭管家系统整体目录骨架
- 后端 API 模块划分
- 前端页面骨架与示例数据
- Docker 部署骨架
- 系统架构说明文档

## 后续建议优先级

1. 完成数据库迁移与实体关系
2. 接入真实登录/注册与家庭邀请流程
3. 落地事务、记账、账单、资产模块 CRUD
4. 接入 AI 总结、自然语言记账、票据 OCR
5. 增加测试、权限、消息提醒

## 快速启动思路

### 后端

```bash
cd backend
python -m venv .venv
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### 前端

```bash
cd frontend
npm install
npm run dev
```

## 说明

这是一套可继续扩展的“工程骨架”，重点是先把模块边界、目录结构、接口组织和页面分层搭好，方便你后续继续完善为课程项目。

