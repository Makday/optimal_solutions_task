from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.routers import accounts, expenses

app = FastAPI(title="Expense Tracker API")

app.include_router(accounts.router)
app.include_router(expenses.router)


@app.exception_handler(RequestValidationError)
async def validation_error(request: Request, error: RequestValidationError):
    """The default 422 repeats the user's input, which fails with 500
    when the input cannot be written as JSON (NaN, broken Unicode)."""
    detail = [{key: item[key] for key in ("type", "loc", "msg")} for item in error.errors()]
    return JSONResponse({"detail": detail}, status.HTTP_422_UNPROCESSABLE_CONTENT)
