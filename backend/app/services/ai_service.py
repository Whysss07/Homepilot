from datetime import UTC, datetime, timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import ExpenseRecord, Family, ShoppingItem, Task


def utc_now() -> datetime:
    return datetime.now(UTC).replace(tzinfo=None)


def build_household_summary(db: Session, family_id: int, period: str) -> str:
    """基于数据库中的真实数据生成家庭摘要。"""
    family = db.get(Family, family_id)
    if family is None:
        return '未找到对应家庭，暂时无法生成摘要。'

    now = utc_now()
    start_at = now - timedelta(days=30 if period == 'monthly' else 7)

    task_total = db.scalar(
        select(func.count(Task.id)).where(
            Task.family_id == family_id,
            Task.created_at >= start_at,
        )
    ) or 0
    pending_total = db.scalar(
        select(func.count(Task.id)).where(
            Task.family_id == family_id,
            Task.status != 'done',
        )
    ) or 0
    expense_total = db.scalar(
        select(func.coalesce(func.sum(ExpenseRecord.amount), 0)).where(
            ExpenseRecord.family_id == family_id,
            ExpenseRecord.occurred_at >= start_at,
        )
    ) or 0
    shopping_total = db.scalar(
        select(func.count(ShoppingItem.id)).where(
            ShoppingItem.family_id == family_id,
            ShoppingItem.status != "purchased",
        )
    ) or 0

    period_label = '本月' if period == 'monthly' else '本周'
    return (
        f'{family.name}{period_label}新增任务 {task_total} 项，'
        f'当前仍有 {pending_total} 项未完成；'
        f'记录支出 {expense_total:.2f} 元；'
        f'采购清单中还有 {shopping_total} 项待处理。'
        '建议优先处理临近截止的事务，并合并采购高频生活用品。'
    )
