import pytest

URL = "/api/expenses"
ACCOUNT_1 = {"X-Account-Id": "1"}
ACCOUNT_2 = {"X-Account-Id": "2"}
JSON = {"Content-Type": "application/json"}  # needed when a test sends raw text
EXPENSE = {"date": "2026-12-01", "vendor": "Acme", "amount": "50.00", "note": None}


def create_expense(client, headers, **changes):
    response = client.post(URL, json={**EXPENSE, **changes}, headers=headers)
    assert response.status_code == 201
    return response.json()


def test_created_expense_appears_in_list(client):
    expense = create_expense(client, ACCOUNT_1)

    assert expense == {**EXPENSE, "id": expense["id"], "account_id": 1}
    assert client.get(URL, headers=ACCOUNT_1).json() == [expense]


def test_list_contains_only_own_expenses(client):
    first = create_expense(client, ACCOUNT_1)
    second = create_expense(client, ACCOUNT_2)

    assert client.get(URL, headers=ACCOUNT_1).json() == [first]
    assert client.get(URL, headers=ACCOUNT_2).json() == [second]


def test_reading_foreign_expense_returns_404(client):
    expense = create_expense(client, ACCOUNT_1)

    assert client.get(f"{URL}/{expense['id']}", headers=ACCOUNT_2).status_code == 404


def test_changing_foreign_expense_returns_404_and_keeps_it(client):
    expense = create_expense(client, ACCOUNT_1)
    url = f"{URL}/{expense['id']}"

    update = client.put(url, json={**EXPENSE, "vendor": "Hacked"}, headers=ACCOUNT_2)
    assert update.status_code == 404
    assert client.delete(url, headers=ACCOUNT_2).status_code == 404

    assert client.get(url, headers=ACCOUNT_1).json() == expense


def test_negative_amount_returns_422(client):
    response = client.post(URL, json={**EXPENSE, "amount": "-5"}, headers=ACCOUNT_1)

    assert response.status_code == 422
    assert client.get(URL, headers=ACCOUNT_1).json() == []


@pytest.mark.parametrize("headers", [{}, {"X-Account-Id": "999"}, {"X-Account-Id": "abc"}])
@pytest.mark.parametrize(
    ("method", "path"),
    [("GET", ""), ("POST", ""), ("GET", "/1"), ("PUT", "/1"), ("DELETE", "/1")],
)
def test_missing_or_unknown_account_returns_401(client, method, path, headers):
    create_expense(client, ACCOUNT_1)
    body = EXPENSE if method in ("POST", "PUT") else None

    assert client.request(method, URL + path, json=body, headers=headers).status_code == 401


def test_account_id_in_body_is_ignored(client):
    expense = create_expense(client, ACCOUNT_1, account_id=2)
    assert expense["account_id"] == 1

    body = {**EXPENSE, "account_id": 2}
    updated = client.put(f"{URL}/{expense['id']}", json=body, headers=ACCOUNT_1)
    assert updated.json()["account_id"] == 1
    assert client.get(URL, headers=ACCOUNT_2).json() == []


def test_update_own_expense(client):
    expense = create_expense(client, ACCOUNT_1)
    url = f"{URL}/{expense['id']}"
    changes = {"date": "2026-12-05", "vendor": "New", "amount": "7.25", "note": "Paid"}

    response = client.put(url, json=changes, headers=ACCOUNT_1)

    assert response.status_code == 200
    assert response.json() == {**expense, **changes}
    assert client.get(url, headers=ACCOUNT_1).json() == {**expense, **changes}


def test_delete_own_expense(client):
    expense = create_expense(client, ACCOUNT_1)
    url = f"{URL}/{expense['id']}"

    assert client.delete(url, headers=ACCOUNT_1).status_code == 204
    assert client.get(url, headers=ACCOUNT_1).status_code == 404


def test_list_shows_newest_first(client):
    middle = create_expense(client, ACCOUNT_1, date="2026-12-02")
    newest = create_expense(client, ACCOUNT_1, date="2026-12-03")
    oldest = create_expense(client, ACCOUNT_1, date="2026-12-01")
    same_day_but_later = create_expense(client, ACCOUNT_1, date="2026-12-02")

    expected = [newest, same_day_but_later, middle, oldest]
    assert client.get(URL, headers=ACCOUNT_1).json() == expected


@pytest.mark.parametrize(
    ("field", "json_value"),
    [
        ("amount", "0"),
        ("amount", "1.234"),
        ("amount", "NaN"),
        ("amount", "Infinity"),
        ("vendor", '""'),
        ("vendor", '"   "'),
        ("vendor", r'"\ud800"'),  # broken Unicode
        ("note", r'"\ud800"'),
    ],
)
def test_invalid_field_returns_422(client, field, json_value):
    # Raw JSON, because the client itself refuses to send NaN.
    fields = {"date": '"2026-12-01"', "vendor": '"Acme"', "amount": "50", field: json_value}
    body = "{" + ", ".join(f'"{name}": {value}' for name, value in fields.items()) + "}"

    response = client.post(URL, content=body, headers={**JSON, **ACCOUNT_1})

    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"] == ["body", field]
