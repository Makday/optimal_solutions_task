import datetime as dt
from decimal import Decimal
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

Vendor = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=255)
]

Amount = Annotated[Decimal, Field(gt=0, max_digits=12, decimal_places=2)]


class AccountRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str


class ExpenseWrite(BaseModel):
    """Body for POST and PUT. account_id is deliberately absent: it comes from the header."""

    date: dt.date
    vendor: Vendor
    amount: Amount
    note: Annotated[str, StringConstraints(max_length=1000)] | None = None


class ExpenseRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    account_id: int
    date: dt.date
    vendor: str
    amount: Decimal
    note: str | None
