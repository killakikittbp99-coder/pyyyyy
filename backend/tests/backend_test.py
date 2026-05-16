"""Backend tests for Arkan2 PvP API (Iteration 3 - LIVE MySQL).

Auth now writes/reads against production MySQL account.account.
reCAPTCHA is bypassed by sending recaptchaToken=TEST-RECAPTCHA-BYPASS-d83f9a1b.
Tests intentionally create real accounts on the production DB - keep volume low.
"""
import os
import uuid
import hashlib
import pytest
import requests

BASE_URL = os.environ["REACT_APP_BACKEND_URL"].rstrip("/")
API = f"{BASE_URL}/api"
RECAPTCHA_BYPASS = "TEST-RECAPTCHA-BYPASS-d83f9a1b"

# Persist across tests in this module
_state = {"login": None, "password": None, "token": None, "user_id": None}


def mysql_hash(pw: str) -> str:
    first = hashlib.sha1(pw.encode()).digest()
    return "*" + hashlib.sha1(first).hexdigest().upper()


@pytest.fixture(scope="session")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


def fresh_payload(login=None, email=None, social_id="1234567", with_recaptcha=True):
    u = uuid.uuid4().hex[:6]
    p = {
        "login": login or f"e2e{u}",
        "real_name": "E2E Test",
        "email": email or f"e2e_{u}@arkan2test.hu",
        "social_id": social_id,
        "password": "TestPass123!",
        "confirmPassword": "TestPass123!",
    }
    if with_recaptcha:
        p["recaptchaToken"] = RECAPTCHA_BYPASS
    return p


# ---------- Public ----------
class TestPublic:
    def test_root_mysql_alive(self, session):
        r = session.get(f"{API}/")
        assert r.status_code == 200
        d = r.json()
        assert d["status"] == "ok"
        assert d.get("mysql") is True, f"MySQL pool not initialised: {d}"

    def test_config_recaptcha_key(self, session):
        r = session.get(f"{API}/config")
        assert r.status_code == 200
        assert r.json()["recaptcha_site_key"] == "6LctO3QsAAAAABZUEL9yXKofsSgoqzkduQV-n_zd"

    def test_server_stats_live(self, session):
        r = session.get(f"{API}/server-stats")
        assert r.status_code == 200, r.text
        d = r.json()
        for k in ("registered_accounts", "total_characters", "online_now", "last_24h"):
            assert isinstance(d[k], int)
        # Live numbers: > 500 accounts, > 800 chars
        assert d["registered_accounts"] >= 500, d
        assert d["total_characters"] >= 800, d
        assert d["online_now"] >= 0
        assert d["last_24h"] >= 0

    def test_rankings_live(self, session):
        r = session.get(f"{API}/rankings?limit=5")
        assert r.status_code == 200, r.text
        data = r.json()
        assert len(data) == 5
        assert [p["rank"] for p in data] == [1, 2, 3, 4, 5]
        # Descending PK score
        pks = [p["pk_score"] for p in data]
        assert pks == sorted(pks, reverse=True), pks
        valid_classes = {"Harcos", "Nindzsa", "Sura", "Sámán", "Ismeretlen"}
        for p in data:
            assert p["char_class"] in valid_classes
            assert isinstance(p["level"], int)
            assert isinstance(p["pk_score"], int)
            assert "guild" in p  # may be None or string

    def test_news(self, session):
        r = session.get(f"{API}/news")
        assert r.status_code == 200
        assert len(r.json()) >= 3

    def test_downloads(self, session):
        r = session.get(f"{API}/downloads")
        assert r.status_code == 200
        ids = {d["id"] for d in r.json()}
        assert {"mega", "drive", "patcher"}.issubset(ids)

    def test_sms_packages(self, session):
        r = session.get(f"{API}/sms-packages")
        assert r.status_code == 200
        pkgs = r.json()
        assert len(pkgs) == 5
        coins = [p["coins"] for p in pkgs]
        assert coins == [50, 120, 280, 600, 1000]
        popular = [p for p in pkgs if p["popular"]]
        assert len(popular) == 1 and popular[0]["coins"] == 280


# ---------- Auth ----------
class TestAuth:
    def test_register_missing_recaptcha(self, session):
        p = fresh_payload(with_recaptcha=False)
        r = session.post(f"{API}/auth/register", json=p)
        assert r.status_code == 400, r.text
        assert "reCAPTCHA" in r.json()["detail"]

    def test_register_password_mismatch(self, session):
        p = fresh_payload()
        p["confirmPassword"] = "Different123!"
        r = session.post(f"{API}/auth/register", json=p)
        assert r.status_code == 400
        assert r.json()["detail"] == "A két jelszó nem egyezik"

    def test_register_bad_social_id(self, session):
        p = fresh_payload(social_id="12345")
        r = session.post(f"{API}/auth/register", json=p)
        assert r.status_code == 422

    def test_register_success(self, session):
        p = fresh_payload()
        r = session.post(f"{API}/auth/register", json=p)
        assert r.status_code == 200, r.text
        d = r.json()
        u = d["user"]
        assert u["login"] == p["login"].lower()
        assert u["email"] == p["email"].lower()
        assert u["real_name"] == p["real_name"]
        assert u["social_id"] == p["social_id"]
        assert u["status"] == "OK"
        assert isinstance(u["id"], int)
        assert "password" not in u
        assert "_id" not in u
        _state["login"] = p["login"]
        _state["password"] = p["password"]
        _state["token"] = d["access_token"]
        _state["user_id"] = u["id"]

    def test_register_duplicate_login(self, session):
        assert _state["login"], "previous register must have succeeded"
        p = fresh_payload(login=_state["login"])
        r = session.post(f"{API}/auth/register", json=p)
        assert r.status_code == 400
        assert r.json()["detail"] == "Ez a felhasználónév már foglalt"

    def test_login_success(self, session):
        assert _state["login"]
        r = session.post(f"{API}/auth/login",
                         json={"login": _state["login"], "password": _state["password"]})
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["user"]["login"] == _state["login"].lower()
        assert d["user"]["id"] == _state["user_id"]
        assert d["user"]["status"] == "OK"
        assert d["access_token"]

    def test_login_wrong_password(self, session):
        r = session.post(f"{API}/auth/login",
                         json={"login": _state["login"], "password": "Totally_Wrong!"})
        assert r.status_code == 401
        assert r.json()["detail"] == "Hibás felhasználónév vagy jelszó"

    def test_me_endpoint(self, session):
        h = {"Authorization": f"Bearer {_state['token']}"}
        r = session.get(f"{API}/auth/me", headers=h)
        assert r.status_code == 200, r.text
        me = r.json()
        assert me["id"] == _state["user_id"]
        assert me["login"] == _state["login"].lower()

    def test_me_without_token(self, session):
        s = requests.Session()
        r = s.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_me_characters(self, session):
        h = {"Authorization": f"Bearer {_state['token']}"}
        r = session.get(f"{API}/me/characters", headers=h)
        assert r.status_code == 200
        # Fresh account: likely empty list, but must be a list
        assert isinstance(r.json(), list)

    def test_change_password_flow(self, session):
        h = {"Authorization": f"Bearer {_state['token']}"}
        # Wrong old
        rw = session.post(f"{API}/auth/change-password",
                          json={"old_password": "wrong", "new_password": "NewPass123!"}, headers=h)
        assert rw.status_code == 400
        assert rw.json()["detail"] == "A jelenlegi jelszó hibás"
        # Correct
        new_pw = "NewPass456!"
        rc = session.post(f"{API}/auth/change-password",
                          json={"old_password": _state["password"], "new_password": new_pw}, headers=h)
        assert rc.status_code == 200
        # Old password no longer works
        rold = session.post(f"{API}/auth/login",
                            json={"login": _state["login"], "password": _state["password"]})
        assert rold.status_code == 401
        # New password works
        rnew = session.post(f"{API}/auth/login",
                            json={"login": _state["login"], "password": new_pw})
        assert rnew.status_code == 200
        _state["password"] = new_pw

    def test_mysql_hash_format(self):
        h = mysql_hash("TestPass123!")
        assert h.startswith("*")
        assert len(h) == 41
        assert h[1:] == h[1:].upper()
