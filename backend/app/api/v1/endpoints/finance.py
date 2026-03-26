from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Budget, ExpenseRecord, Family, User
from app.schemas.finance import (
    BudgetCreate,
    BudgetRead,
    BudgetUpdate,
    ExpenseCreate,
    ExpenseRead,
    ExpenseUpdate,
    MonthlyBudgetOverview,
)

router = APIRouter()


def utc_now() -> datetime:
    return datetime.now(UTC).replace(tzinfo=None)


def _month_range(month: str) -> tuple[datetime, datetime]:
    start = datetime.strptime(f'{month}-01', '%Y-%m-%d')
    if start.month == 12:
        end = datetime(start.year + 1, 1, 1)
    else:
        end = datetime(start.year, start.month + 1, 1)
    return start, end


@router.get('/expenses', response_model=list[ExpenseRead])
def list_expenses(
    family_id: int | None = Query(default=None),
    category: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[ExpenseRead]:
    stmt = select(ExpenseRecord)
    if family_id is not None:
        stmt = stmt.where(ExpenseRecord.family_id == family_id)
    if category is not None:
        stmt = stmt.where(ExpenseRecord.category == category)

    expenses = db.scalars(stmt.order_by(ExpenseRecord.occurred_at.desc())).all()
    return [ExpenseRead.model_validate(expense, from_attributes=True) for expense in expenses]


@router.get('/expenses/{expense_id}', response_model=ExpenseRead)
def get_expense(expense_id: int, db: Session = Depends(get_db)) -> ExpenseRead:
    expense = db.get(ExpenseRecord, expense_id)
    if expense is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='支出记录不存在')
    return ExpenseRead.model_validate(expense, from_attributes=True)


@router.post('/expenses', response_model=ExpenseRead, status_code=status.HTTP_201_CREATED)
def create_expense(payload: ExpenseCreate, db: Session = Depends(get_db)) -> ExpenseRead:
    if db.get(Family, payload.family_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='所属家庭不存在')
    if payload.user_id is not None and db.get(User, payload.user_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='记录人不存在')

    expense = ExpenseRecord(
        family_id=payload.family_id,
        user_id=payload.user_id,
        category=payload.category,
        amount=payload.amount,
        payment_method=payload.payment_method,
        note=payload.note or '',
        occurred_at=payload.occurred_at or utc_now(),
    )
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return ExpenseRead.model_validate(expense, from_attributes=True)


@router.patch('/expenses/{expense_id}', response_model=ExpenseRead)
def update_expense(expense_id: int, payload: ExpenseUpdate, db: Session = Depends(get_db)) -> ExpenseRead:
    expense = db.get(ExpenseRecord, expense_id)
    if expense is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='支出记录不存在')

    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(expense, field, value)

    db.commit()
    db.refresh(expense)
    return ExpenseRead.model_validate(expense, from_attributes=True)


@router.delete('/expenses/{expense_id}', status_code=status.HTTP_204_NO_CONTENT)
def delete_expense(expense_id: int, db: Session = Depends(get_db)) -> None:
    expense = db.get(ExpenseRecord, expense_id)
    if expense is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='支出记录不存在')

    db.delete(expense)
    db.commit()


@router.get('/budgets', response_model=list[BudgetRead])
def list_budgets(family_id: int | None = Query(default=None), db: Session = Depends(get_db)) -> list[BudgetRead]:
    stmt = select(Budget).order_by(Budget.month.desc())
    if family_id is not None:
        stmt = stmt.where(Budget.family_id == family_id)

    budgets = db.scalars(stmt).all()
    return [BudgetRead.model_validate(budget, from_attributes=True) for budget in budgets]


@router.post('/budgets', response_model=BudgetRead, status_code=status.HTTP_201_CREATED)
def create_budget(payload: BudgetCreate, db: Session = Depends(get_db)) -> BudgetRead:
    if db.get(Family, payload.family_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='所属家庭不存在')

    existing_budget = db.scalar(
        select(Budget).where(
            Budget.family_id == payload.family_id,
            Budget.month == payload.month,
        )
    )
    if existing_budget is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail='该月份预算已存在')

    budget = Budget(**payload.model_dump())
    db.add(budget)
    db.commit()
    db.refresh(budget)
    return BudgetRead.model_validate(budget, from_attributes=True)


@router.patch('/budgets/{budget_id}', response_model=BudgetRead)
def update_budget(budget_id: int, payload: BudgetUpdate, db: Session = Depends(get_db)) -> BudgetRead:
    budget = db.get(Budget, budget_id)
    if budget is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='预算不存在')

    budget.total_limit = payload.total_limit
    db.commit()
    db.refresh(budget)
    return BudgetRead.model_validate(budget, from_attributes=True)


@router.get('/budget', response_model=MonthlyBudgetOverview)
def get_budget_overview(
    family_id: int = Query(...),
    month: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> MonthlyBudgetOverview:
    if db.get(Family, family_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='家庭不存在')

    month = month or utc_now().strftime('%Y-%m')
    start_at, end_at = _month_range(month)
    budget = db.scalar(
        select(Budget).where(
            Budget.family_id == family_id,
            Budget.month == month,
        )
    )
    used_budget = db.scalar(
        select(func.coalesce(func.sum(ExpenseRecord.amount), 0)).where(
            ExpenseRecord.family_id == family_id,
            ExpenseRecord.occurred_at >= start_at,
            ExpenseRecord.occurred_at < end_at,
        )
    ) or 0
    expense_count = db.scalar(
        select(func.count(ExpenseRecord.id)).where(
            ExpenseRecord.family_id == family_id,
            ExpenseRecord.occurred_at >= start_at,
            ExpenseRecord.occurred_at < end_at,
        )
    ) or 0
    total_budget = budget.total_limit if budget else 0

    return MonthlyBudgetOverview(
        month=month,
        family_id=family_id,
        total_budget=total_budget,
        used_budget=float(used_budget),
        remaining_budget=float(total_budget - used_budget),
        expense_count=expense_count,
    )
