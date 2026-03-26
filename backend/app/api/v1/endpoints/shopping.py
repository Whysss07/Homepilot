from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.database import get_db
from app.models import Family, ShoppingItem, User
from app.schemas.shopping import ShoppingItemCreate, ShoppingItemRead, ShoppingItemUpdate

router = APIRouter()


def _shopping_item_to_read(item: ShoppingItem) -> ShoppingItemRead:
    return ShoppingItemRead(
        id=item.id,
        family_id=item.family_id,
        name=item.name,
        quantity=item.quantity,
        estimated_price=item.estimated_price,
        category=item.category,
        status=item.status,
        purchaser_id=item.purchaser_id,
        purchaser_name=item.purchaser.nickname if item.purchaser else None,
        note=item.note,
        created_at=item.created_at,
    )


@router.get("", response_model=list[ShoppingItemRead])
def list_shopping_items(
    family_id: int | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
) -> list[ShoppingItemRead]:
    stmt = select(ShoppingItem).options(selectinload(ShoppingItem.purchaser))
    if family_id is not None:
        stmt = stmt.where(ShoppingItem.family_id == family_id)
    if status_filter is not None:
        stmt = stmt.where(ShoppingItem.status == status_filter)

    items = db.scalars(stmt.order_by(ShoppingItem.created_at.desc())).all()
    return [_shopping_item_to_read(item) for item in items]


@router.get("/{item_id}", response_model=ShoppingItemRead)
def get_shopping_item(item_id: int, db: Session = Depends(get_db)) -> ShoppingItemRead:
    item = db.scalar(
        select(ShoppingItem).where(ShoppingItem.id == item_id).options(selectinload(ShoppingItem.purchaser))
    )
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="采购项不存在")
    return _shopping_item_to_read(item)


@router.post("", response_model=ShoppingItemRead, status_code=status.HTTP_201_CREATED)
def create_shopping_item(payload: ShoppingItemCreate, db: Session = Depends(get_db)) -> ShoppingItemRead:
    if db.get(Family, payload.family_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="所属家庭不存在")
    if payload.purchaser_id is not None and db.get(User, payload.purchaser_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="采购人不存在")

    item = ShoppingItem(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)

    item = db.scalar(
        select(ShoppingItem).where(ShoppingItem.id == item.id).options(selectinload(ShoppingItem.purchaser))
    )
    return _shopping_item_to_read(item)


@router.patch("/{item_id}", response_model=ShoppingItemRead)
def update_shopping_item(item_id: int, payload: ShoppingItemUpdate, db: Session = Depends(get_db)) -> ShoppingItemRead:
    item = db.scalar(
        select(ShoppingItem).where(ShoppingItem.id == item_id).options(selectinload(ShoppingItem.purchaser))
    )
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="采购项不存在")

    updates = payload.model_dump(exclude_unset=True)
    if "purchaser_id" in updates and updates["purchaser_id"] is not None and db.get(User, updates["purchaser_id"]) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="采购人不存在")

    for field, value in updates.items():
        setattr(item, field, value)

    db.commit()
    db.refresh(item)
    item = db.scalar(
        select(ShoppingItem).where(ShoppingItem.id == item_id).options(selectinload(ShoppingItem.purchaser))
    )
    return _shopping_item_to_read(item)


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_shopping_item(item_id: int, db: Session = Depends(get_db)) -> None:
    item = db.get(ShoppingItem, item_id)
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="采购项不存在")

    db.delete(item)
    db.commit()
