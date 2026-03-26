from pydantic import BaseModel, Field


class TaskCreate(BaseModel):
    title: str = Field(..., description="任务标题")
    priority: str = Field(default="medium", description="优先级")
    assignee_name: str | None = Field(default=None, description="负责人名称")
    due_date: str | None = Field(default=None, description="截止日期")


class TaskSummary(BaseModel):
    id: int
    title: str
    status: str
    priority: str
    assignee_name: str
    due_date: str

