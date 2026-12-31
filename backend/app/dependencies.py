from typing import Annotated

from fastapi import Depends, Header, HTTPException, status


def get_current_account_id(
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

    # TODO: return 401 if the account does not exist in the database.
    return account_id


CurrentAccountId = Annotated[int, Depends(get_current_account_id)]
