from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import DbSession
from app.dependencies import CurrentAccountId
from app.models import Expense
from app.schemas import ExpenseRead, ExpenseWrite

router = APIRouter(prefix="/api/expenses", tags=["expenses"])


def get_own_expense(db: Session, expense_id: int, account_id: int) -> Expense:
    """Return the account's expense, or 404 if it is missing or belongs to another account."""
    expense = db.scalar(
        select(Expense).where(
            Expense.id == expense_id,
            Expense.account_id == account_id,
        )
    )
    if expense is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Expense not found")
    return expense


@router.get("", response_model=list[ExpenseRead])
def list_expenses(db: DbSession, account_id: CurrentAccountId):
    return db.scalars(
        select(Expense)
        .where(Expense.account_id == account_id)
        .order_by(Expense.date.desc(), Expense.id.desc())
    ).all()


@router.post("", response_model=ExpenseRead, status_code=status.HTTP_201_CREATED)
def create_expense(db: DbSession, data: ExpenseWrite, account_id: CurrentAccountId):
    expense = Expense(
        account_id=account_id,
        date=data.date,
        vendor=data.vendor,
        amount=data.amount,
        note=data.note,
    )
    db.add(expense)
    db.commit()
    return expense


@router.get("/{expense_id}", response_model=ExpenseRead)
def get_expense(db: DbSession, expense_id: int, account_id: CurrentAccountId):
    return get_own_expense(db, expense_id, account_id)


@router.put("/{expense_id}", response_model=ExpenseRead)
def update_expense(db: DbSession, expense_id: int, data: ExpenseWrite, account_id: CurrentAccountId):
    expense = get_own_expense(db, expense_id, account_id)
    for field, value in data.model_dump().items():
        setattr(expense, field, value)
    db.commit()
    return expense


@router.delete("/{expense_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_expense(db: DbSession, expense_id: int, account_id: CurrentAccountId):
    expense = get_own_expense(db, expense_id, account_id)
    db.delete(expense)
    db.commit()
