from pydantic import BaseModel, Field


class ExpenseCreate(BaseModel):
    category: str = Field(..., description="支出类别")
    amount: float = Field(..., description="金额")
    payment_method: str = Field(default="微信", description="支付方式")
    note: str | None = Field(default=None, description="备注")


class ExpenseSummary(BaseModel):
    id: int
    category: str
    amount: float
    payment_method: str
    note: str


class MonthlyBudgetOverview(BaseModel):
    month: str
    total_budget: float
    used_budget: float
    remaining_budget: float

