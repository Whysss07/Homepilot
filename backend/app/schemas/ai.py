from pydantic import BaseModel, Field


class SummaryRequest(BaseModel):
    period: str = Field(default="weekly", description="摘要周期：weekly / monthly")


class SummaryResponse(BaseModel):
    content: str

