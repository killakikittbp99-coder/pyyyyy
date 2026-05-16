"""Backend tests for Arkan2 PvP API (Iteration 2 schema)."""
import os
import uuid
import hashlib
import pytest
import requests

BASE_URL = os.environ["REACT_APP_BACKEND_URL"].rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_LOGIN = "admin"
ADMIN_EMAIL = "admin@arkan2.hu"
ADMIN_PASSWORD = "Admin123!"


def mysql_hash(pw: str) -> str:
    first = hashlib.sha1(pw.encode()).digest()
    return "*" + hashlib.sha1(first).hexdigest().upper()


@pytest.fixture(scope="session")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


def reg_payload(login=None, email=None, social_id="1234567"):
    u = uuid.uuid4().hex[:6]
    return {
        "login": login or f"TESTu{u}",
        "real_name": "Teszt Janos",
        "email": email or f"TEST_{u}@example.com",
        "social_id": social_id,
        "password": "Password123!",
        "confirmPassword": "Password123!",
    }


# ---------- Public routes ----------
class TestPublic:
    def test_root(self, session):
        r = session.get(f"{API}/")
        assert r.status_code == 200
        assert r.json().get("status") == "ok"

    def test_server_stats(self, session):
        r = session.get(f"{API}/server-stats")
        assert r.status_code == 200
        d = r.json()
        for k in ("registered_accounts", "total_characters", "online_now", "last_24h"):
            assert isinstance(d[k], int)

    def test_rankings(self, session):
        r = session.get(f"{API}/rankings")
        assert r.status_code == 200
        data = r.json()
        assert len(data) == 5
        assert [p["rank"] for p in data] == [1, 2, 3, 4, 5]

    def test_news(self, session):
        r = session.get(f"{API}/news")
        assert r.status_code == 200
        assert len(r.json()) == 3

    def test_downloads(self, session):
        r = session.get(f"{API}/downloads")
        assert r.status_code == 200
        assert {d["id"] for d in r.json()} == {"mega", "drive", "patcher"}

    def test_sms_packages(self, session):
        r = session.get(f"{API}/sms-packages")
        assert r.status_code == 200
        pkgs = r.json()
        assert len(pkgs) == 5
        coins = [p["coins"] for p in pkgs]
        assert coins == sorted(coins) == [50, 120, 280, 600, 1000]
        # Popular flag on 280
        popular = [p for p in pkgs if p["popular"]]
        assert len(popular) == 1 and popular[0]["coins"] == 280
        for p in pkgs:
            for k in ("id", "coins", "price_huf", "sms_keyword", "sms_number"):
                assert k in p


# ---------- Auth ----------
class TestAuth:
    def test_login_admin_by_login(self, session):
        r = session.post(f"{API}/auth/login", json={"login": ADMIN_LOGIN, "password": ADMIN_PASSWORD})
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["user"]["login"] == ADMIN_LOGIN
        assert d["user"]["email"] == ADMIN_EMAIL
        assert d["user"]["role"] == "admin"
        assert "password" not in d["user"]
        assert "_id" not in d["user"]

    def test_login_admin_by_email(self, session):
        r = session.post(f"{API}/auth/login", json={"login": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r.status_code == 200, r.text
        assert r.json()["user"]["login"] == ADMIN_LOGIN

    def test_login_wrong_password(self, session):
        r = session.post(f"{API}/auth/login", json={"login": ADMIN_LOGIN, "password": "WrongPass!"})
        assert r.status_code == 401
        assert r.json()["detail"] == "Hibás felhasználónév vagy jelszó"

    def test_register_success_me_characters(self, session):
        payload = reg_payload()
        r = session.post(f"{API}/auth/register", json=payload)
        assert r.status_code == 200, r.text
        d = r.json()
        token = d["access_token"]
        u = d["user"]
        assert u["login"] == payload["login"].lower()
        assert u["real_name"] == payload["real_name"]
        assert u["email"] == payload["email"].lower()
        assert u["social_id"] == payload["social_id"]
        assert u["coins"] == 0
        assert u["role"] == "user"
        assert u["status"] == "OK"
        assert "created_at" in u
        assert "password" not in u

        # /auth/me
        h = {"Authorization": f"Bearer {token}"}
        r2 = session.get(f"{API}/auth/me", headers=h)
        assert r2.status_code == 200
        me = r2.json()
        assert me["login"] == payload["login"].lower()
        assert me["social_id"] == payload["social_id"]

        # /me/characters
        r3 = session.get(f"{API}/me/characters", headers=h)
        assert r3.status_code == 200
        chars = r3.json()
        assert 1 <= len(chars) <= 3
        for c in chars:
            for k in ("name", "char_class", "level", "playtime_hours"):
                assert k in c
            assert c["char_class"] in ("Harcos", "Nindzsa", "Sura", "Sámán")
            assert isinstance(c["level"], int)

        # Login with new user
        r4 = session.post(f"{API}/auth/login", json={"login": payload["login"], "password": payload["password"]})
        assert r4.status_code == 200

    def test_register_password_mismatch(self, session):
        p = reg_payload()
        p["confirmPassword"] = "Different123!"
        r = session.post(f"{API}/auth/register", json=p)
        assert r.status_code == 400
        assert r.json()["detail"] == "A két jelszó nem egyezik"

    def test_register_bad_social_id(self, session):
        p = reg_payload(social_id="12345")  # too short
        r = session.post(f"{API}/auth/register", json=p)
        assert r.status_code == 422

        p2 = reg_payload(social_id="ABCDEFG")  # not digits
        r2 = session.post(f"{API}/auth/register", json=p2)
        assert r2.status_code == 422

    def test_register_duplicate_login(self, session):
        p1 = reg_payload()
        r = session.post(f"{API}/auth/register", json=p1)
        assert r.status_code == 200
        p2 = reg_payload(login=p1["login"])  # same login, different email
        r2 = session.post(f"{API}/auth/register", json=p2)
        assert r2.status_code == 400
        assert r2.json()["detail"] == "Ez a felhasználónév már foglalt"

    def test_register_duplicate_email(self, session):
        p1 = reg_payload()
        r = session.post(f"{API}/auth/register", json=p1)
        assert r.status_code == 200
        p2 = reg_payload(email=p1["email"])
        r2 = session.post(f"{API}/auth/register", json=p2)
        assert r2.status_code == 400
        assert r2.json()["detail"] == "Ez az email cím már regisztrálva van"

    def test_me_without_token(self, session):
        s = requests.Session()
        r = s.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_change_password_flow(self, session):
        p = reg_payload()
        r = session.post(f"{API}/auth/register", json=p)
        token = r.json()["access_token"]
        h = {"Authorization": f"Bearer {token}"}

        # Wrong old
        rw = session.post(f"{API}/auth/change-password", json={"old_password": "wrong", "new_password": "NewPass123!"}, headers=h)
        assert rw.status_code == 400
        assert rw.json()["detail"] == "A jelenlegi jelszó hibás"

        # Correct
        rc = session.post(f"{API}/auth/change-password", json={"old_password": p["password"], "new_password": "NewPass123!"}, headers=h)
        assert rc.status_code == 200

        # Old password no longer works
        rold = session.post(f"{API}/auth/login", json={"login": p["login"], "password": p["password"]})
        assert rold.status_code == 401
        # New password works
        rnew = session.post(f"{API}/auth/login", json={"login": p["login"], "password": "NewPass123!"})
        assert rnew.status_code == 200

    def test_mysql_hash_format_verified(self):
        # Verify our local mysql_hash equals the format used (uppercase, starts with *)
        h = mysql_hash("Admin123!")
        assert h.startswith("*")
        assert h[1:] == h[1:].upper()
        assert len(h) == 41  # * + 40 hex
