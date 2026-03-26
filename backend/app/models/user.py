from datetime import UTC, datetime

from sqlalchemy import DateTime, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


def utc_now() -> datetime:
    return datetime.now(UTC).replace(tzinfo=None)


class User(Base):
    __tablename__ = 'users'

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    username: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    nickname: Mapped[str] = mapped_column(String(50))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)

    owned_families: Mapped[list['Family']] = relationship(back_populates='owner')
    memberships: Mapped[list['FamilyMember']] = relationship(back_populates='user', cascade='all, delete-orphan')
    tasks: Mapped[list['Task']] = relationship(back_populates='assignee')
    expenses: Mapped[list['ExpenseRecord']] = relationship(back_populates='user')
    shopping_items: Mapped[list["ShoppingItem"]] = relationship(back_populates="purchaser")
