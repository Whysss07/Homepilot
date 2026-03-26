from datetime import UTC, datetime

from sqlalchemy import DateTime, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


def utc_now() -> datetime:
    return datetime.now(UTC).replace(tzinfo=None)


class Family(Base):
    __tablename__ = 'families'

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    description: Mapped[str] = mapped_column(String(255), default='')
    owner_id: Mapped[int] = mapped_column(ForeignKey('users.id'))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)

    owner: Mapped['User'] = relationship(back_populates='owned_families')
    members: Mapped[list['FamilyMember']] = relationship(back_populates='family', cascade='all, delete-orphan')
    tasks: Mapped[list['Task']] = relationship(back_populates='family', cascade='all, delete-orphan')
    expenses: Mapped[list['ExpenseRecord']] = relationship(back_populates='family', cascade='all, delete-orphan')
    budgets: Mapped[list['Budget']] = relationship(back_populates='family', cascade='all, delete-orphan')
    shopping_items: Mapped[list["ShoppingItem"]] = relationship(
        back_populates="family",
        cascade="all, delete-orphan",
    )


class FamilyMember(Base):
    __tablename__ = 'family_members'

    id: Mapped[int] = mapped_column(primary_key=True)
    family_id: Mapped[int] = mapped_column(ForeignKey('families.id'))
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id'))
    role: Mapped[str] = mapped_column(String(30), default='member')

    family: Mapped['Family'] = relationship(back_populates='members')
    user: Mapped['User'] = relationship(back_populates='memberships')
