from fastapi import APIRouter

from app.schemas.finance import ExpenseCreate, ExpenseSummary, MonthlyBudgetOverview

router = APIRouter()


@router.get("/expenses", response_model=list[ExpenseSummary])
def list_expenses() -> list[ExpenseSummary]:
    return [
        ExpenseSummary(id=1, category="餐饮", amount=86.5, payment_method="微信", note="家庭聚餐"),
        ExpenseSummary(id=2, category="日用品", amount=45.0, payment_method="支付宝", note="洗衣液"),
    ]


@router.post("/expenses", response_model=ExpenseSummary)
def create_expense(payload: ExpenseCreate) -> ExpenseSummary:
    return ExpenseSummary(
        id=100,
        category=payload.category,
        amount=payload.amount,
        payment_method=payload.payment_method,
        note=payload.note or "",
    )


@router.get("/budget", response_model=MonthlyBudgetOverview)
def get_budget() -> MonthlyBudgetOverview:
    return MonthlyBudgetOverview(month="2026-03", total_budget=5000, used_budget=3120.6, remaining_budget=1879.4)

