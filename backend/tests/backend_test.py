"""Backend tests for Arkan2 PvP API."""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://metin2-arena-3.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@arkan2.hu"
ADMIN_PASSWORD = "Admin123!"


@pytest.fixture(scope="session")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ---------- Public routes ----------
class TestPublicRoutes:
    def test_root(self, session):
        r = session.get(f"{API}/")
        assert r.status_code == 200
        data = r.json()
        assert data.get("message") == "Arkan2 PvP API"
        assert data.get("status") == "ok"

    def test_server_stats(self, session):
        r = session.get(f"{API}/server-stats")
        assert r.status_code == 200
        d = r.json()
        for k in ("registered_accounts", "total_characters", "online_now", "last_24h"):
            assert k in d
            assert isinstance(d[k], int)

    def test_rankings(self, session):
        r = session.get(f"{API}/rankings")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) == 5
        # Sorted ascending by rank
        ranks = [p["rank"] for p in data]
        assert ranks == sorted(ranks)
        for p in data:
            for k in ("rank", "name", "char_class", "level", "pk_score"):
                assert k in p

    def test_news(self, session):
        r = session.get(f"{API}/news")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) == 3
        for n in data:
            for k in ("id", "title", "excerpt", "body", "image", "category", "published_at"):
                assert k in n

    def test_downloads(self, session):
        r = session.get(f"{API}/downloads")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) == 3
        ids = {d["id"] for d in data}
        assert ids == {"mega", "drive", "patcher"}
        for d in data:
            assert d["url"].startswith("http")
            for k in ("title", "description", "size", "provider", "version"):
                assert k in d


# ---------- Auth routes ----------
class TestAuth:
    def test_login_admin_success(self, session):
        r = session.post(f"{API}/auth/login", json={
            "email": ADMIN_EMAIL, "password": ADMIN_PASSWORD,
        })
        assert r.status_code == 200, r.text
        d = r.json()
        assert "access_token" in d and isinstance(d["access_token"], str)
        assert d["user"]["email"] == ADMIN_EMAIL
        assert d["user"]["role"] == "admin"
        assert "password_hash" not in d["user"]
        assert "_id" not in d["user"]

    def test_login_wrong_password(self, session):
        r = session.post(f"{API}/auth/login", json={
            "email": ADMIN_EMAIL, "password": "WrongPass!",
        })
        assert r.status_code == 401
        assert r.json().get("detail") == "Hibás email vagy jelszó"

    def test_register_success_and_me(self, session):
        unique = uuid.uuid4().hex[:8]
        email = f"TEST_user_{unique}@example.com"
        username = f"TESTu{unique}"
        r = session.post(f"{API}/auth/register", json={
            "email": email, "password": "Password123!", "username": username,
        })
        assert r.status_code == 200, r.text
        d = r.json()
        token = d["access_token"]
        assert d["user"]["email"] == email.lower()
        assert d["user"]["username"] == username
        assert d["user"]["role"] == "user"
        assert "id" in d["user"] and "created_at" in d["user"]
        assert "password_hash" not in d["user"]

        # /auth/me
        r2 = session.get(f"{API}/auth/me", headers={"Authorization": f"Bearer {token}"})
        assert r2.status_code == 200
        me = r2.json()
        assert me["email"] == email.lower()
        assert "password_hash" not in me
        assert "_id" not in me

        # logout
        r3 = session.post(f"{API}/auth/logout", headers={"Authorization": f"Bearer {token}"})
        assert r3.status_code == 200

    def test_register_duplicate_email(self, session):
        unique = uuid.uuid4().hex[:8]
        email = f"TEST_dup_{unique}@example.com"
        username1 = f"TESTd1{unique}"
        username2 = f"TESTd2{unique}"
        r = session.post(f"{API}/auth/register", json={
            "email": email, "password": "Password123!", "username": username1,
        })
        assert r.status_code == 200
        r2 = session.post(f"{API}/auth/register", json={
            "email": email, "password": "Password123!", "username": username2,
        })
        assert r2.status_code == 400
        assert "regisztrálva" in r2.json().get("detail", "")

    def test_me_without_token(self, session):
        # Use a fresh session without Authorization
        s = requests.Session()
        r = s.get(f"{API}/auth/me")
        assert r.status_code == 401
