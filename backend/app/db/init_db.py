from datetime import UTC, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import SessionLocal, create_db_and_tables
from app.core.security import hash_password
from app.models import Budget, ExpenseRecord, Family, FamilyMember, ShoppingItem, Task, User


def utc_now() -> datetime:
    return datetime.now(UTC).replace(tzinfo=None)


def initialize_database() -> None:
    """创建数据库表，并在首次启动时注入演示数据。"""
    create_db_and_tables()
    with SessionLocal() as db:
        seed_demo_data(db)


def seed_demo_data(db: Session) -> None:
    """在数据库为空时生成一套基础演示数据。"""
    existing_user = db.scalar(select(User).limit(1))
    if existing_user is not None:
        return

    demo_user = User(
        username='demo',
        password_hash=hash_password('123456'),
        nickname='演示管理员',
    )
    parent_user = User(
        username='parent',
        password_hash=hash_password('123456'),
        nickname='家庭成员',
    )
    db.add_all([demo_user, parent_user])
    db.flush()

    family = Family(
        name='温馨之家',
        description='用于演示家庭事务、记账与提醒功能的示例家庭。',
        owner_id=demo_user.id,
    )
    db.add(family)
    db.flush()

    db.add_all(
        [
            FamilyMember(family_id=family.id, user_id=demo_user.id, role='owner'),
            FamilyMember(family_id=family.id, user_id=parent_user.id, role='member'),
        ]
    )

    now = utc_now()
    db.add_all(
        [
            Task(
                family_id=family.id,
                title='交电费',
                description='本月电费将在周五前截止，请及时完成缴费。',
                status='pending',
                priority='high',
                assignee_id=demo_user.id,
                due_at=now + timedelta(days=2),
                repeat_rule='monthly',
            ),
            Task(
                family_id=family.id,
                title='采购牛奶和洗衣液',
                description='补充日用品库存。',
                status='in_progress',
                priority='medium',
                assignee_id=parent_user.id,
                due_at=now + timedelta(days=1),
                repeat_rule='weekly',
            ),
        ]
    )

    db.add_all(
        [
            ExpenseRecord(
                family_id=family.id,
                user_id=demo_user.id,
                category='餐饮',
                amount=86.5,
                payment_method='微信',
                note='家庭聚餐',
                occurred_at=now - timedelta(days=3),
            ),
            ExpenseRecord(
                family_id=family.id,
                user_id=parent_user.id,
                category='日用品',
                amount=45.0,
                payment_method='支付宝',
                note='洗衣液',
                occurred_at=now - timedelta(days=1),
            ),
        ]
    )

    db.add_all(
        [
            ShoppingItem(
                family_id=family.id,
                name="牛奶",
                quantity=2,
                estimated_price=12.5,
                category="食品",
                status="pending",
                purchaser_id=parent_user.id,
                note="早餐常备",
            ),
            ShoppingItem(
                family_id=family.id,
                name="洗衣液",
                quantity=1,
                estimated_price=45.0,
                category="日用品",
                status="pending",
                purchaser_id=demo_user.id,
                note="库存不足",
            ),
        ]
    )

    current_month = now.strftime('%Y-%m')
    db.add(Budget(family_id=family.id, month=current_month, total_limit=5000))
    db.commit()


if __name__ == '__main__':
    initialize_database()
    print('Database initialized successfully.')
