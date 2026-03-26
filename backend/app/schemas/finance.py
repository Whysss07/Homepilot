from datetime import datetime

from pydantic import BaseModel, Field


class ExpenseCreate(BaseModel):
    family_id: int = Field(..., description='所属家庭 ID')
    user_id: int | None = Field(default=None, description='记录人用户 ID')
    category: str = Field(..., description='支出类别')
    amount: float = Field(..., gt=0, description='金额')
    payment_method: str = Field(default='微信', description='支付方式')
    note: str | None = Field(default='', description='备注')
    occurred_at: datetime | None = Field(default=None, description='支出发生时间')


class ExpenseUpdate(BaseModel):
    category: str | None = None
    amount: float | None = Field(default=None, gt=0)
    payment_method: str | None = None
    note: str | None = None
    occurred_at: datetime | None = None


class ExpenseRead(BaseModel):
    id: int
    family_id: int
    user_id: int | None
    category: str
    amount: float
    payment_method: str
    note: str
    occurred_at: datetime
    created_at: datetime


class BudgetCreate(BaseModel):
    family_id: int = Field(..., description='所属家庭 ID')
    month: str = Field(..., pattern=r'^\d{4}-\d{2}$', description='预算月份，例如 2026-03')
    total_limit: float = Field(..., gt=0, description='预算额度')


class BudgetUpdate(BaseModel):
    total_limit: float = Field(..., gt=0, description='预算额度')


class BudgetRead(BaseModel):
    id: int
    family_id: int
    month: str
    total_limit: float
    created_at: datetime


class MonthlyBudgetOverview(BaseModel):
    month: str
    family_id: int
    total_budget: float
    used_budget: float
    remaining_budget: float
    expense_count: int
