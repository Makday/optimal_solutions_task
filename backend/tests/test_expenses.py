URL = "/api/expenses"
ACCOUNT_1 = {"X-Account-Id": "1"}
ACCOUNT_2 = {"X-Account-Id": "2"}
EXPENSE = {"date": "2026-12-01", "vendor": "Acme", "amount": "50.00", "note": None}


def create_expense(client, headers):
    response = client.post(URL, json=EXPENSE, headers=headers)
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
