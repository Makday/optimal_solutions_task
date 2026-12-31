from fastapi import APIRouter, HTTPException, status

from app.schemas import AccountRead

router = APIRouter(prefix="/api/accounts", tags=["accounts"])


@router.get("", response_model=list[AccountRead])
def list_accounts():
    raise HTTPException(status.HTTP_501_NOT_IMPLEMENTED)
