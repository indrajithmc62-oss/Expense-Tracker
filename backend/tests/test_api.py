from datetime import date


def register_and_login(client, email="user1@example.com", password="password123"):
    client.post("/auth/register", json={"email": email, "password": password})
    response = client.post("/auth/login", data={"username": email, "password": password})
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def expense(amount=120, category="Food", note="Lunch", day=None):
    return {
        "amount": amount,
        "category": category,
        "note": note,
        "date": (day or date.today()).isoformat(),
    }


def test_register_and_login(client):
    r = client.post("/auth/register", json={"email": "a@example.com", "password": "password123"})
    assert r.status_code == 201

    r = client.post("/auth/login", data={"username": "a@example.com", "password": "password123"})
    assert r.status_code == 200
    assert "access_token" in r.json()


def test_duplicate_email_is_rejected(client):
    body = {"email": "a@example.com", "password": "password123"}
    assert client.post("/auth/register", json=body).status_code == 201
    assert client.post("/auth/register", json=body).status_code == 400


def test_wrong_password_is_rejected(client):
    client.post("/auth/register", json={"email": "a@example.com", "password": "password123"})
    r = client.post("/auth/login", data={"username": "a@example.com", "password": "wrong-password"})
    assert r.status_code == 401


def test_expenses_require_login(client):
    assert client.get("/expenses").status_code == 401


def test_add_and_list_expense(client):
    headers = register_and_login(client)
    r = client.post("/expenses", json=expense(), headers=headers)
    assert r.status_code == 201

    r = client.get("/expenses", headers=headers)
    assert r.status_code == 200
    assert len(r.json()) == 1
    assert r.json()[0]["amount"] == 120


def test_negative_amount_is_rejected(client):
    headers = register_and_login(client)
    r = client.post("/expenses", json=expense(amount=-5), headers=headers)
    assert r.status_code == 422


def test_users_only_see_their_own_expenses(client):
    first = register_and_login(client, "first@example.com")
    second = register_and_login(client, "second@example.com")

    client.post("/expenses", json=expense(), headers=first)

    assert len(client.get("/expenses", headers=first).json()) == 1
    assert client.get("/expenses", headers=second).json() == []


def test_update_and_delete_expense(client):
    headers = register_and_login(client)
    created = client.post("/expenses", json=expense(), headers=headers).json()

    r = client.put(f"/expenses/{created['id']}", json=expense(amount=300), headers=headers)
    assert r.status_code == 200
    assert r.json()["amount"] == 300

    r = client.delete(f"/expenses/{created['id']}", headers=headers)
    assert r.status_code == 204
    assert client.get("/expenses", headers=headers).json() == []


def test_cannot_delete_someone_elses_expense(client):
    owner = register_and_login(client, "owner@example.com")
    other = register_and_login(client, "other@example.com")
    created = client.post("/expenses", json=expense(), headers=owner).json()

    r = client.delete(f"/expenses/{created['id']}", headers=other)
    assert r.status_code == 404


def test_summary_totals(client):
    headers = register_and_login(client)
    client.post("/expenses", json=expense(amount=100, category="Food"), headers=headers)
    client.post("/expenses", json=expense(amount=50, category="Travel"), headers=headers)

    r = client.get("/expenses/summary", headers=headers)
    assert r.status_code == 200

    data = r.json()
    assert data["month_total"] == 150
    assert {c["category"] for c in data["by_category"]} == {"Food", "Travel"}