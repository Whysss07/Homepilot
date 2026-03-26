from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload

from app.core.database import get_db
from app.models import Family, FamilyMember, User
from app.schemas.family import (
    FamilyCreate,
    FamilyDetail,
    FamilyMemberCreate,
    FamilyMemberRead,
    FamilySummary,
    FamilyUpdate,
)

router = APIRouter()


def _family_to_detail(family: Family) -> FamilyDetail:
    members = [
        FamilyMemberRead(
            id=member.id,
            family_id=member.family_id,
            user_id=member.user_id,
            role=member.role,
            nickname=member.user.nickname,
            username=member.user.username,
        )
        for member in family.members
    ]
    return FamilyDetail(
        id=family.id,
        name=family.name,
        description=family.description,
        owner_id=family.owner_id,
        created_at=family.created_at,
        members=members,
    )


@router.get('', response_model=list[FamilySummary])
def list_families(
    user_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[FamilySummary]:
    stmt = select(Family).options(selectinload(Family.members))
    if user_id is not None:
        stmt = (
            stmt.join(FamilyMember, FamilyMember.family_id == Family.id, isouter=True)
            .where(or_(Family.owner_id == user_id, FamilyMember.user_id == user_id))
            .distinct()
        )

    families = db.scalars(stmt).all()
    return [
        FamilySummary(
            id=family.id,
            name=family.name,
            description=family.description,
            owner_id=family.owner_id,
            member_count=len(family.members),
            created_at=family.created_at,
        )
        for family in families
    ]


@router.get('/{family_id}', response_model=FamilyDetail)
def get_family(family_id: int, db: Session = Depends(get_db)) -> FamilyDetail:
    family = db.scalar(
        select(Family)
        .where(Family.id == family_id)
        .options(selectinload(Family.members).selectinload(FamilyMember.user))
    )
    if family is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='家庭不存在')
    return _family_to_detail(family)


@router.post('', response_model=FamilyDetail, status_code=status.HTTP_201_CREATED)
def create_family(payload: FamilyCreate, db: Session = Depends(get_db)) -> FamilyDetail:
    owner = db.get(User, payload.owner_id)
    if owner is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='家庭创建者不存在')

    family = Family(
        name=payload.name,
        description=payload.description or '',
        owner_id=payload.owner_id,
    )
    db.add(family)
    db.flush()
    db.add(FamilyMember(family_id=family.id, user_id=payload.owner_id, role='owner'))
    db.commit()

    created_family = db.scalar(
        select(Family)
        .where(Family.id == family.id)
        .options(selectinload(Family.members).selectinload(FamilyMember.user))
    )
    return _family_to_detail(created_family)


@router.patch('/{family_id}', response_model=FamilyDetail)
def update_family(family_id: int, payload: FamilyUpdate, db: Session = Depends(get_db)) -> FamilyDetail:
    family = db.scalar(
        select(Family)
        .where(Family.id == family_id)
        .options(selectinload(Family.members).selectinload(FamilyMember.user))
    )
    if family is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='家庭不存在')

    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(family, field, value)

    db.commit()
    db.refresh(family)
    return _family_to_detail(family)


@router.delete('/{family_id}', status_code=status.HTTP_204_NO_CONTENT)
def delete_family(family_id: int, db: Session = Depends(get_db)) -> None:
    family = db.get(Family, family_id)
    if family is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='家庭不存在')

    db.delete(family)
    db.commit()


@router.post('/{family_id}/members', response_model=FamilyDetail, status_code=status.HTTP_201_CREATED)
def add_family_member(family_id: int, payload: FamilyMemberCreate, db: Session = Depends(get_db)) -> FamilyDetail:
    family = db.scalar(
        select(Family)
        .where(Family.id == family_id)
        .options(selectinload(Family.members).selectinload(FamilyMember.user))
    )
    if family is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='家庭不存在')

    user = None
    if payload.user_id is not None:
        user = db.get(User, payload.user_id)
    elif payload.username:
        user = db.scalar(select(User).where(User.username == payload.username))
    else:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='请提供 user_id 或 username')

    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='用户不存在')

    exists = db.scalar(
        select(FamilyMember).where(
            FamilyMember.family_id == family_id,
            FamilyMember.user_id == user.id,
        )
    )
    if exists is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail='该用户已在家庭中')

    db.add(FamilyMember(family_id=family_id, user_id=user.id, role=payload.role))
    db.commit()

    family = db.scalar(
        select(Family)
        .where(Family.id == family_id)
        .options(selectinload(Family.members).selectinload(FamilyMember.user))
    )
    return _family_to_detail(family)


@router.delete('/{family_id}/members/{member_id}', response_model=FamilyDetail)
def remove_family_member(family_id: int, member_id: int, db: Session = Depends(get_db)) -> FamilyDetail:
    family_member = db.scalar(
        select(FamilyMember).where(
            FamilyMember.id == member_id,
            FamilyMember.family_id == family_id,
        )
    )
    if family_member is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='家庭成员不存在')

    if family_member.role == 'owner':
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='家庭创建者不能直接移除')

    db.delete(family_member)
    db.commit()

    family = db.scalar(
        select(Family)
        .where(Family.id == family_id)
        .options(selectinload(Family.members).selectinload(FamilyMember.user))
    )
    return _family_to_detail(family)
