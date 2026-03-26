from datetime import datetime

from pydantic import BaseModel, Field


class FamilyCreate(BaseModel):
    name: str = Field(..., description='家庭名称')
    description: str | None = Field(default='', description='家庭描述')
    owner_id: int = Field(..., description='家庭创建者用户 ID')


class FamilyUpdate(BaseModel):
    name: str | None = Field(default=None, description='家庭名称')
    description: str | None = Field(default=None, description='家庭描述')


class FamilyMemberCreate(BaseModel):
    user_id: int | None = Field(default=None, description='用户 ID')
    username: str | None = Field(default=None, description='用户名')
    role: str = Field(default='member', description='家庭角色')


class FamilyMemberRead(BaseModel):
    id: int
    family_id: int
    user_id: int
    role: str
    nickname: str
    username: str


class FamilySummary(BaseModel):
    id: int
    name: str
    description: str
    owner_id: int
    member_count: int
    created_at: datetime


class FamilyDetail(BaseModel):
    id: int
    name: str
    description: str
    owner_id: int
    created_at: datetime
    members: list[FamilyMemberRead]
