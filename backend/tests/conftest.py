import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.database import get_db
from app.main import app
from app.models import Account, Base


@pytest.fixture
def client():
    """API client with a fresh in-memory SQLite database, so MariaDB is never touched."""
    engine = create_engine(
        "sqlite://",
        poolclass=StaticPool,  # one shared connection: each new one would be an empty database
        connect_args={"check_same_thread": False},
    )
    Base.metadata.create_all(engine)
    with Session(engine) as db:
        db.add_all([Account(id=1, name="First"), Account(id=2, name="Second")])
        db.commit()

    def get_test_db():
        with Session(engine) as db:
            yield db

    app.dependency_overrides[get_db] = get_test_db
    yield TestClient(app)
    app.dependency_overrides.clear()
    engine.dispose()
