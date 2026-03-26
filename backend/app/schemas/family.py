from pydantic import BaseModel, Field


class FamilyCreate(BaseModel):
    name: str = Field(..., description="家庭名称")
    description: str | None = Field(default=None, description="家庭描述")


class FamilyMember(BaseModel):
    id: int
    nickname: str
    role: str


class FamilySummary(BaseModel):
    id: int
    name: str
    member_count: int


class FamilyDetail(BaseModel):
    id: int
    name: str
    description: str | None = None
    members: list[FamilyMember]

