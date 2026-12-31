from fastapi import APIRouter, HTTPException, status

from app.dependencies import CurrentAccountId
from app.schemas import ExpenseRead, ExpenseWrite

router = APIRouter(prefix="/api/expenses", tags=["expenses"])


@router.get("", response_model=list[ExpenseRead])
def list_expenses(account_id: CurrentAccountId):
    raise HTTPException(status.HTTP_501_NOT_IMPLEMENTED)


@router.post("", response_model=ExpenseRead, status_code=status.HTTP_201_CREATED)
def create_expense(data: ExpenseWrite, account_id: CurrentAccountId):
    raise HTTPException(status.HTTP_501_NOT_IMPLEMENTED)


@router.get("/{expense_id}", response_model=ExpenseRead)
def get_expense(expense_id: int, account_id: CurrentAccountId):
    raise HTTPException(status.HTTP_501_NOT_IMPLEMENTED)


@router.put("/{expense_id}", response_model=ExpenseRead)
def update_expense(expense_id: int, data: ExpenseWrite, account_id: CurrentAccountId):
    raise HTTPException(status.HTTP_501_NOT_IMPLEMENTED)


@router.delete("/{expense_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_expense(expense_id: int, account_id: CurrentAccountId):
    raise HTTPException(status.HTTP_501_NOT_IMPLEMENTED)
