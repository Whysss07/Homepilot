from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.ai import SummaryRequest, SummaryResponse
from app.services.ai_service import build_household_summary

router = APIRouter()


@router.post('/summary', response_model=SummaryResponse)
def generate_summary(payload: SummaryRequest, db: Session = Depends(get_db)) -> SummaryResponse:
    return SummaryResponse(content=build_household_summary(db, payload.family_id, payload.period))
