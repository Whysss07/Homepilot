from fastapi import APIRouter

from app.schemas.task import TaskCreate, TaskSummary

router = APIRouter()


@router.get("", response_model=list[TaskSummary])
def list_tasks() -> list[TaskSummary]:
    return [
        TaskSummary(
            id=1,
            title="交电费",
            status="pending",
            priority="high",
            assignee_name="爸爸",
            due_date="2026-03-28 18:00",
        ),
        TaskSummary(
            id=2,
            title="购买牛奶和洗衣液",
            status="in_progress",
            priority="medium",
            assignee_name="我",
            due_date="2026-03-27 20:00",
        ),
    ]


@router.post("", response_model=TaskSummary)
def create_task(payload: TaskCreate) -> TaskSummary:
    return TaskSummary(
        id=99,
        title=payload.title,
        status="pending",
        priority=payload.priority,
        assignee_name=payload.assignee_name or "未分配",
        due_date=payload.due_date or "待定",
    )

