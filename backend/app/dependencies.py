from typing import Annotated

from fastapi import Depends, Header, HTTPException, status

from app.database import DbSession
from app.models import Account


def get_current_account_id(
    db: DbSession,
    x_account_id: Annotated[str | None, Header()] = None,
) -> int:

    unauthorized = HTTPException(
        status.HTTP_401_UNAUTHORIZED, "Missing or invalid X-Account-Id header"
    )

    if x_account_id is None:
        raise unauthorized
        
    try:
        account_id = int(x_account_id)
    except ValueError:
        raise unauthorized

    if db.get(Account, account_id) is None:
        raise unauthorized

    return account_id


CurrentAccountId = Annotated[int, Depends(get_current_account_id)]
