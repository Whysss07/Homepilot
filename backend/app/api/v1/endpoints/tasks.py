from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.database import get_db
from app.models import Family, Task, User
from app.schemas.task import TaskCreate, TaskRead, TaskUpdate

router = APIRouter()


def _task_to_read(task: Task) -> TaskRead:
    return TaskRead(
        id=task.id,
        family_id=task.family_id,
        title=task.title,
        description=task.description,
        status=task.status,
        priority=task.priority,
        assignee_id=task.assignee_id,
        assignee_name=task.assignee.nickname if task.assignee else None,
        due_at=task.due_at,
        repeat_rule=task.repeat_rule,
        created_at=task.created_at,
    )


@router.get('', response_model=list[TaskRead])
def list_tasks(
    family_id: int | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias='status'),
    db: Session = Depends(get_db),
) -> list[TaskRead]:
    stmt = select(Task).options(selectinload(Task.assignee))
    if family_id is not None:
        stmt = stmt.where(Task.family_id == family_id)
    if status_filter is not None:
        stmt = stmt.where(Task.status == status_filter)

    tasks = db.scalars(stmt.order_by(Task.created_at.desc())).all()
    return [_task_to_read(task) for task in tasks]


@router.get('/{task_id}', response_model=TaskRead)
def get_task(task_id: int, db: Session = Depends(get_db)) -> TaskRead:
    task = db.scalar(select(Task).where(Task.id == task_id).options(selectinload(Task.assignee)))
    if task is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='任务不存在')
    return _task_to_read(task)


@router.post('', response_model=TaskRead, status_code=status.HTTP_201_CREATED)
def create_task(payload: TaskCreate, db: Session = Depends(get_db)) -> TaskRead:
    family = db.get(Family, payload.family_id)
    if family is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='所属家庭不存在')

    if payload.assignee_id is not None and db.get(User, payload.assignee_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='负责人不存在')

    task = Task(**payload.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)

    task = db.scalar(select(Task).where(Task.id == task.id).options(selectinload(Task.assignee)))
    return _task_to_read(task)


@router.patch('/{task_id}', response_model=TaskRead)
def update_task(task_id: int, payload: TaskUpdate, db: Session = Depends(get_db)) -> TaskRead:
    task = db.scalar(select(Task).where(Task.id == task_id).options(selectinload(Task.assignee)))
    if task is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='任务不存在')

    updates = payload.model_dump(exclude_unset=True)
    if 'assignee_id' in updates and updates['assignee_id'] is not None and db.get(User, updates['assignee_id']) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='负责人不存在')

    for field, value in updates.items():
        setattr(task, field, value)

    db.commit()
    db.refresh(task)
    task = db.scalar(select(Task).where(Task.id == task_id).options(selectinload(Task.assignee)))
    return _task_to_read(task)


@router.delete('/{task_id}', status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: int, db: Session = Depends(get_db)) -> None:
    task = db.get(Task, task_id)
    if task is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='任务不存在')

    db.delete(task)
    db.commit()
