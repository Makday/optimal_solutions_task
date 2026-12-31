# Expense Tracker

## Run

```
cp .env.example .env
docker compose up --build
```

- App: http://localhost:3000
- Swagger: http://localhost:8000/docs

## Tests

While the app is running:

```
docker compose exec backend python -m pytest
```

The tests use an in-memory SQLite database and never touch the main one.
