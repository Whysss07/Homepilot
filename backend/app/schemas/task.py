from datetime import datetime

from pydantic import BaseModel, Field


class TaskCreate(BaseModel):
    family_id: int = Field(..., description='所属家庭 ID')
    title: str = Field(..., description='任务标题')
    description: str | None = Field(default='', description='任务描述')
    priority: str = Field(default='medium', description='优先级')
    status: str = Field(default='pending', description='任务状态')
    assignee_id: int | None = Field(default=None, description='负责人用户 ID')
    due_at: datetime | None = Field(default=None, description='截止时间')
    repeat_rule: str = Field(default='none', description='重复规则')


class TaskUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    priority: str | None = None
    status: str | None = None
    assignee_id: int | None = None
    due_at: datetime | None = None
    repeat_rule: str | None = None


class TaskRead(BaseModel):
    id: int
    family_id: int
    title: str
    description: str
    status: str
    priority: str
    assignee_id: int | None
    assignee_name: str | None
    due_at: datetime | None
    repeat_rule: str
    created_at: datetime
