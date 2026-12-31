from fastapi import APIRouter
from sqlalchemy import select

from app.database import DbSession
from app.models import Account
from app.schemas import AccountRead

router = APIRouter(prefix="/api/accounts", tags=["accounts"])


@router.get("", response_model=list[AccountRead])
def list_accounts(db: DbSession):
    return db.scalars(select(Account).order_by(Account.id)).all()
