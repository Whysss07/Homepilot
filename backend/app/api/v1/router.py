from fastapi import APIRouter

from app.api.v1.endpoints import ai, auth, families, finance, health, shopping, tasks

router = APIRouter()
router.include_router(health.router, prefix="/health", tags=["health"])
router.include_router(auth.router, prefix="/auth", tags=["auth"])
router.include_router(families.router, prefix="/families", tags=["families"])
router.include_router(tasks.router, prefix="/tasks", tags=["tasks"])
router.include_router(finance.router, prefix="/finance", tags=["finance"])
router.include_router(shopping.router, prefix="/shopping", tags=["shopping"])
router.include_router(ai.router, prefix="/ai", tags=["ai"])
