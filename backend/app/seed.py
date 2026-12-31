import datetime as dt
from decimal import Decimal

from sqlalchemy import select

from app.database import SessionLocal
from app.models import Account, Expense

ACCOUNTS = [
    {"id": 1, "name": "Oak Street LLC"},
    {"id": 2, "name": "Riverside Homes LLC"},
]

EXPENSES = [
    {"id": 1, "account_id": 1, "date": dt.date(2026, 11, 5), "vendor": "Acme Plumbing", "amount": Decimal("1250.00")},
    {"id": 2, "account_id": 1, "date": dt.date(2026, 11, 10), "vendor": "City Electric", "amount": Decimal("320.45")},
    {"id": 3, "account_id": 1, "date": dt.date(2026, 11, 15), "vendor": "GreenLawn Care", "amount": Decimal("480.00")},
    {"id": 4, "account_id": 2, "date": dt.date(2026, 11, 20), "vendor": "SafeHome Insurance", "amount": Decimal("2100.00")},
    {"id": 5, "account_id": 2, "date": dt.date(2026, 12, 1), "vendor": "City Electric", "amount": Decimal("298.10")},
]


def seed() -> None:
    with SessionLocal() as db:
        # Check accounts, not single expenses: otherwise an expense deleted
        # by the user would come back on the next start.
        if db.scalar(select(Account.id).limit(1)) is not None:
            print("Seed: data already exists, skipping")
            return

        db.add_all([Account(**account) for account in ACCOUNTS])
        db.flush()

        db.add_all([Expense(**expense) for expense in EXPENSES])
        db.commit()
        
        print("Seed: initial data loaded")


if __name__ == "__main__":
    seed()
