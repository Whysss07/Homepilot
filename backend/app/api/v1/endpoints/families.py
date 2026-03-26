from fastapi import APIRouter

from app.schemas.family import FamilyCreate, FamilyDetail, FamilyMember, FamilySummary

router = APIRouter()


@router.get("", response_model=list[FamilySummary])
def list_families() -> list[FamilySummary]:
    return [
        FamilySummary(id=1, name="温馨之家", member_count=3),
        FamilySummary(id=2, name="合租小队", member_count=4),
    ]


@router.post("", response_model=FamilyDetail)
def create_family(payload: FamilyCreate) -> FamilyDetail:
    return FamilyDetail(
        id=1,
        name=payload.name,
        description=payload.description,
        members=[
            FamilyMember(id=1, nickname="管理员", role="owner"),
        ],
    )

