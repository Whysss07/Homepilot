from datetime import UTC, datetime

from sqlalchemy import DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


def utc_now() -> datetime:
    return datetime.now(UTC).replace(tzinfo=None)


class Task(Base):
    __tablename__ = 'tasks'

    id: Mapped[int] = mapped_column(primary_key=True)
    family_id: Mapped[int] = mapped_column(ForeignKey('families.id'))
    title: Mapped[str] = mapped_column(String(120))
    description: Mapped[str] = mapped_column(Text, default='')
    status: Mapped[str] = mapped_column(String(30), default='pending')
    priority: Mapped[str] = mapped_column(String(20), default='medium')
    assignee_id: Mapped[int | None] = mapped_column(ForeignKey('users.id'), nullable=True)
    due_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    repeat_rule: Mapped[str] = mapped_column(String(50), default='none')
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)

    family: Mapped['Family'] = relationship(back_populates='tasks')
    assignee: Mapped['User | None'] = relationship(back_populates='tasks')
