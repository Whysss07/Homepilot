from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.core.config import get_settings
from app.db.init_db import initialize_database


@asynccontextmanager
async def lifespan(_: FastAPI):
    """应用启动时初始化数据库与种子数据。"""
    initialize_database()
    yield


def create_app() -> FastAPI:
    """创建 FastAPI 应用并挂载中间件与路由。"""
    settings = get_settings()
    app = FastAPI(
        title=settings.app_name,
        version='0.2.0',
        description='HomePilot 家庭管家系统后端服务',
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=['*'],
        allow_headers=['*'],
    )

    app.include_router(api_router, prefix=settings.api_prefix)

    @app.get('/', tags=['root'])
    def read_root() -> dict[str, str]:
        return {'message': 'HomePilot backend is running.'}

    return app


app = create_app()
