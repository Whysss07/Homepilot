from fastapi import APIRouter

from app.schemas.ai import SummaryRequest, SummaryResponse
from app.services.ai_service import build_household_summary

router = APIRouter()


@router.post("/summary", response_model=SummaryResponse)
def generate_summary(payload: SummaryRequest) -> SummaryResponse:
    return SummaryResponse(content=build_household_summary(payload.period))

