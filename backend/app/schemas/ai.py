from pydantic import BaseModel, Field


class SummaryRequest(BaseModel):
    family_id: int = Field(..., description='家庭 ID')
    period: str = Field(default='weekly', description='摘要周期：weekly / monthly')


class SummaryResponse(BaseModel):
    content: str
