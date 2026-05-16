from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI, APIRouter, HTTPException, Request, Depends
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import hashlib
import jwt
import uuid
import re
import asyncio
import aiomysql
import httpx
from pydantic import BaseModel, EmailStr, Field, ConfigDict, field_validator
from typing import List, Optional, Any
from datetime import datetime, timezone, timedelta


# --- MongoDB (for site-only data: news, sms_packages, downloads) ---
mongo_url = os.environ['MONGO_URL']
mongo_client = AsyncIOMotorClient(mongo_url)
db = mongo_client[os.environ['DB_NAME']]

# --- MySQL pool (Metin2 game DB) ---
mysql_pool: Optional[aiomysql.Pool] = None

JWT_ALGORITHM = "HS256"
JWT_EXPIRY_HOURS = 24
JOB_NAMES = {0: "Harcos", 1: "Nindzsa", 2: "Sura", 3: "Sámán",
             4: "Harcos", 5: "Nindzsa", 6: "Sura", 7: "Sámán"}

app = FastAPI(title="Arkan2 PvP API")
api_router = APIRouter(prefix="/api")

logger = logging.getLogger("arkan2")


# ============ Helpers ============
def mysql_password_hash(password: str) -> str:
    """MySQL OLD-style PASSWORD() hash: *SHA1(SHA1(password)) uppercase hex (Metin2 compatible)."""
    first = hashlib.sha1(password.encode("utf-8")).digest()
    second = hashlib.sha1(first).hexdigest().upper()
    return "*" + second


def create_access_token(user_id: int, login: str) -> str:
    payload = {
        "sub": str(user_id),
        "login": login,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRY_HOURS),
        "type": "access",
    }
    return jwt.encode(payload, os.environ["JWT_SECRET"], algorithm=JWT_ALGORITHM)


async def get_mysql():
    global mysql_pool
    if mysql_pool is None:
        raise HTTPException(status_code=503, detail="Adatbázis kapcsolat nem elérhető")
    return mysql_pool


async def fetch_account_by_id(account_id: int) -> Optional[dict]:
    pool = await get_mysql()
    async with pool.acquire() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cur:
            await cur.execute(
                "SELECT id, login, real_name, email, social_id, status, coins, jcoins, "
                "web_admin, create_time FROM account.account WHERE id = %s",
                (account_id,),
            )
            return await cur.fetchone()


async def get_current_user(request: Request) -> dict:
    auth_header = request.headers.get("Authorization", "")
    token = None
    if auth_header.startswith("Bearer "):
        token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Nincs hitelesítve")
    try:
        payload = jwt.decode(token, os.environ["JWT_SECRET"], algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Érvénytelen token")
        user = await fetch_account_by_id(int(payload["sub"]))
        if not user:
            raise HTTPException(status_code=401, detail="Felhasználó nem található")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="A token lejárt")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Érvénytelen token")


def serialize_account(row: dict) -> dict:
    return {
        "id": int(row["id"]),
        "login": row["login"],
        "real_name": row.get("real_name") or "",
        "email": row.get("email") or "",
        "social_id": row.get("social_id") or "",
        "coins": int(row.get("coins") or 0),
        "jcoins": int(row.get("jcoins") or 0),
        "status": row.get("status") or "OK",
        "role": "admin" if int(row.get("web_admin") or 0) > 0 else "user",
        "created_at": row["create_time"].isoformat() if row.get("create_time") else "",
    }


async def verify_recaptcha(token: str, remote_ip: Optional[str] = None) -> bool:
    secret = os.environ.get("RECAPTCHA_SECRET")
    bypass = os.environ.get("RECAPTCHA_BYPASS_TOKEN")
    if bypass and token and token == bypass:
        return True
    if not secret or not token:
        return False
    data = {"secret": secret, "response": token}
    if remote_ip:
        data["remoteip"] = remote_ip
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post("https://www.google.com/recaptcha/api/siteverify", data=data)
            j = resp.json()
            return bool(j.get("success"))
    except Exception as e:
        logger.warning(f"reCAPTCHA verify failed: {e}")
        return False


# ============ Models ============
class RegisterIn(BaseModel):
    login: str = Field(min_length=4, max_length=16)
    real_name: str = Field(min_length=2, max_length=16)
    email: EmailStr = Field(max_length=100)
    social_id: str = Field(min_length=7, max_length=7)
    password: str = Field(min_length=6, max_length=128)
    confirm_password: str = Field(alias="confirmPassword", min_length=6, max_length=128)
    recaptcha_token: Optional[str] = Field(default=None, alias="recaptchaToken")

    @field_validator("social_id")
    @classmethod
    def social_id_digits(cls, v: str) -> str:
        if not re.fullmatch(r"[0-9]{7}", v):
            raise ValueError("A személyi szám pontosan 7 számjegyből állhat")
        return v

    @field_validator("login")
    @classmethod
    def login_alnum(cls, v: str) -> str:
        if not re.fullmatch(r"[a-zA-Z0-9_]+", v):
            raise ValueError("A login csak betűket, számokat és _ karaktert tartalmazhat")
        return v


class LoginIn(BaseModel):
    login: str
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: int
    login: str
    real_name: str
    email: str
    social_id: str
    coins: int = 0
    jcoins: int = 0
    role: str = "user"
    status: str = "OK"
    created_at: str


class AuthResponse(BaseModel):
    access_token: str
    user: UserOut


class ChangePasswordIn(BaseModel):
    old_password: str
    new_password: str = Field(min_length=6, max_length=128)


class CharacterOut(BaseModel):
    name: str
    char_class: str
    level: int
    playtime_hours: int
    last_play: Optional[str] = None


class PlayerRanking(BaseModel):
    rank: int
    name: str
    char_class: str
    level: int
    pk_score: int
    guild: Optional[str] = None
    playtime_hours: int = 0


class NewsItem(BaseModel):
    id: str
    title: str
    excerpt: str
    body: str
    image: str
    category: str
    published_at: str


class DownloadItem(BaseModel):
    id: str
    title: str
    description: str
    size: str
    url: str
    provider: str
    version: str


class ServerStats(BaseModel):
    registered_accounts: int
    total_characters: int
    online_now: int
    last_24h: int


class SmsPackage(BaseModel):
    id: str
    coins: int
    price_huf: int
    sms_keyword: str
    sms_number: str
    popular: bool = False


class PublicConfig(BaseModel):
    recaptcha_site_key: str


# ============ MongoDB Seed (only site-only data) ============
async def seed_mongo():
    if await db.news.count_documents({}) == 0:
        news_items = [
            {
                "id": str(uuid.uuid4()),
                "title": "Új PvP Aréna Indul",
                "excerpt": "Készülj fel az új 5v5-ös csapat aréna megnyitására, ahol valódi dicsőség vár rád.",
                "body": "Az új PvP Aréna 2026 márciusában nyílik meg, csapatonként 5 fős összecsapásokkal, ranglistával és exkluzív jutalmakkal. Minden szezonban a top 3 csapat egyedi kosztümöt és címet kap.",
                "image": "https://static.prod-images.emergentagent.com/jobs/8da81b08-1dd3-48dc-bcf3-36088d367032/images/4d4b939373918dd84549157a39c1908e293d9aac358f121b23b4f3166dca22ec.png",
                "category": "Esemény",
                "published_at": (datetime.now(timezone.utc) - timedelta(days=2)).isoformat(),
            },
            {
                "id": str(uuid.uuid4()),
                "title": "Tavaszi Kosztüm Frissítés",
                "excerpt": "Több mint 20 új, limitált kiadású kosztüm érkezik a boltba és az eseményekbe.",
                "body": "A tavaszi frissítés keretében új, kézzel rajzolt kosztümök jelennek meg, beleértve a 'Holdfény Harcos', 'Sárkány Lovag' és 'Égi Tanítvány' sorozatokat.",
                "image": "https://static.prod-images.emergentagent.com/jobs/8da81b08-1dd3-48dc-bcf3-36088d367032/images/d1317d2a0a406597a2de7dd7fda441eed86259960ff25de877174c04399a3269.png",
                "category": "Frissítés",
                "published_at": (datetime.now(timezone.utc) - timedelta(days=5)).isoformat(),
            },
            {
                "id": str(uuid.uuid4()),
                "title": "Patch 05.08 - Egyensúly Frissítés",
                "excerpt": "Karakter osztály egyensúly és új skillrendszer érkezik a legújabb patchhel.",
                "body": "A 05.08 patch jelentős változásokat hoz a Sura és Sámán osztályoknál, valamint új P-szinteket vezet be 105-ös szint felett.",
                "image": "https://static.prod-images.emergentagent.com/jobs/8da81b08-1dd3-48dc-bcf3-36088d367032/images/8b2ac2b8d0ea7f93ef9776772aea1438d0bde9b7b238502076d5d82759422d65.png",
                "category": "Patch",
                "published_at": (datetime.now(timezone.utc) - timedelta(days=10)).isoformat(),
            },
        ]
        await db.news.insert_many(news_items)

    if await db.downloads.count_documents({}) == 0:
        downloads = [
            {"id": "mega", "title": "Kliens (Mega)", "description": "Töltsd le a játék kliensét a Mega tárhelyről. Gyors letöltés, megbízható szerver.", "size": "2.65 GB", "url": "https://mega.nz/file/qNlSjTIK#-nva2-xKpw0T8iv7ByjhR1ZU8QKD1RPq7Dx9AeiwblM", "provider": "Mega", "version": "05.08"},
            {"id": "drive", "title": "Kliens (Google Drive)", "description": "Töltsd le a játék kliensét a Google Drive tárhelyről.", "size": "2.65 GB", "url": "https://drive.google.com/file/d/10R511xyPgPIQZo2omkDS0UMQId4t6Pah/view?usp=sharing", "provider": "Google Drive", "version": "05.08"},
            {"id": "patcher", "title": "Patcher", "description": "Töltsd le a Patcher programot, hogy mindig naprakész legyen a kliensed.", "size": "12 MB", "url": "https://mega.nz/file/TNMz0CDC#GiCH6VXYOm-aOggBmSzeArpdDsDhWiJA3yFtOmAAMpw", "provider": "Mega", "version": "05.08"},
        ]
        await db.downloads.insert_many(downloads)

    if await db.sms_packages.count_documents({}) == 0:
        packages = [
            {"id": "p1", "coins": 50, "price_huf": 250, "sms_keyword": "ARKAN2 50", "sms_number": "1234", "popular": False},
            {"id": "p2", "coins": 120, "price_huf": 500, "sms_keyword": "ARKAN2 120", "sms_number": "1234", "popular": False},
            {"id": "p3", "coins": 280, "price_huf": 1000, "sms_keyword": "ARKAN2 280", "sms_number": "1234", "popular": True},
            {"id": "p4", "coins": 600, "price_huf": 2000, "sms_keyword": "ARKAN2 600", "sms_number": "1234", "popular": False},
            {"id": "p5", "coins": 1000, "price_huf": 3000, "sms_keyword": "ARKAN2 1000", "sms_number": "1234", "popular": False},
        ]
        await db.sms_packages.insert_many(packages)


@app.on_event("startup")
async def startup():
    global mysql_pool
    try:
        mysql_pool = await aiomysql.create_pool(
            host=os.environ["MYSQL_HOST"],
            port=int(os.environ.get("MYSQL_PORT", 3306)),
            user=os.environ["MYSQL_USER"],
            password=os.environ["MYSQL_PASSWORD"],
            db=os.environ.get("MYSQL_DB_ACCOUNT", "account"),
            minsize=1,
            maxsize=8,
            autocommit=True,
            connect_timeout=10,
            charset="utf8",
        )
        logger.info("MySQL pool initialised")
    except Exception as e:
        logger.error(f"MySQL pool init failed: {e}")
        mysql_pool = None
    await seed_mongo()


@app.on_event("shutdown")
async def shutdown():
    global mysql_pool
    if mysql_pool is not None:
        mysql_pool.close()
        await mysql_pool.wait_closed()
    mongo_client.close()


# ============ Auth Routes ============
@api_router.post("/auth/register", response_model=AuthResponse)
async def register(payload: RegisterIn, request: Request):
    if payload.password != payload.confirm_password:
        raise HTTPException(status_code=400, detail="A két jelszó nem egyezik")

    # reCAPTCHA verify
    client_ip = request.client.host if request.client else None
    if not await verify_recaptcha(payload.recaptcha_token or "", client_ip):
        raise HTTPException(status_code=400, detail="Sikertelen reCAPTCHA ellenőrzés, próbáld újra")

    login = payload.login.lower()
    email = payload.email.lower()

    pool = await get_mysql()
    async with pool.acquire() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cur:
            await cur.execute("SELECT id FROM account.account WHERE login = %s", (login,))
            if await cur.fetchone():
                raise HTTPException(status_code=400, detail="Ez a felhasználónév már foglalt")
            await cur.execute("SELECT id FROM account.account WHERE email = %s", (email,))
            if await cur.fetchone():
                raise HTTPException(status_code=400, detail="Ez az email cím már regisztrálva van")

            hashed = mysql_password_hash(payload.password)
            await cur.execute(
                "INSERT INTO account.account (login, password, real_name, email, social_id, create_time, status) "
                "VALUES (%s, %s, %s, %s, %s, NOW(), 'OK')",
                (login, hashed, payload.real_name.strip(), email, payload.social_id),
            )
            new_id = cur.lastrowid

            row = await fetch_account_by_id(new_id)

    user = serialize_account(row)
    token = create_access_token(user["id"], user["login"])
    return AuthResponse(access_token=token, user=UserOut(**user))


@api_router.post("/auth/login", response_model=AuthResponse)
async def login(payload: LoginIn):
    ident = payload.login.lower().strip()
    hashed = mysql_password_hash(payload.password)
    pool = await get_mysql()
    async with pool.acquire() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cur:
            await cur.execute(
                "SELECT id FROM account.account WHERE (login = %s OR email = %s) AND password = %s LIMIT 1",
                (ident, ident, hashed),
            )
            row = await cur.fetchone()

    if not row:
        # Distinguish blocked vs wrong pwd
        async with pool.acquire() as conn:
            async with conn.cursor(aiomysql.DictCursor) as cur:
                await cur.execute(
                    "SELECT status FROM account.account WHERE login = %s OR email = %s LIMIT 1",
                    (ident, ident),
                )
                existing = await cur.fetchone()
                if existing and existing.get("status") == "BLOCK":
                    raise HTTPException(status_code=403, detail="A fiók le van tiltva")
        raise HTTPException(status_code=401, detail="Hibás felhasználónév vagy jelszó")

    acc = await fetch_account_by_id(int(row["id"]))
    if acc and acc.get("status") == "BLOCK":
        raise HTTPException(status_code=403, detail="A fiók le van tiltva")

    user = serialize_account(acc)
    token = create_access_token(user["id"], user["login"])
    return AuthResponse(access_token=token, user=UserOut(**user))


@api_router.get("/auth/me", response_model=UserOut)
async def me(current_user: dict = Depends(get_current_user)):
    return UserOut(**serialize_account(current_user))


@api_router.post("/auth/logout")
async def logout(current_user: dict = Depends(get_current_user)):
    return {"message": "Sikeres kijelentkezés"}


@api_router.post("/auth/change-password")
async def change_password(payload: ChangePasswordIn, current_user: dict = Depends(get_current_user)):
    old_hash = mysql_password_hash(payload.old_password)
    new_hash = mysql_password_hash(payload.new_password)
    pool = await get_mysql()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                "SELECT id FROM account.account WHERE id = %s AND password = %s",
                (int(current_user["id"]), old_hash),
            )
            if not await cur.fetchone():
                raise HTTPException(status_code=400, detail="A jelenlegi jelszó hibás")
            await cur.execute(
                "UPDATE account.account SET password = %s WHERE id = %s",
                (new_hash, int(current_user["id"])),
            )
    return {"message": "Jelszó sikeresen módosítva"}


# ============ User Panel ============
@api_router.get("/me/characters", response_model=List[CharacterOut])
async def my_characters(current_user: dict = Depends(get_current_user)):
    pool = await get_mysql()
    async with pool.acquire() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cur:
            await cur.execute(
                "SELECT name, job, level, playtime, last_play "
                "FROM player.player WHERE account_id = %s ORDER BY level DESC, playtime DESC",
                (int(current_user["id"]),),
            )
            rows = await cur.fetchall()

    out = []
    for r in rows:
        out.append(CharacterOut(
            name=r["name"],
            char_class=JOB_NAMES.get(int(r.get("job") or 0), "Ismeretlen"),
            level=int(r.get("level") or 0),
            playtime_hours=int((r.get("playtime") or 0) // 60),
            last_play=r["last_play"].isoformat() if r.get("last_play") else None,
        ))
    return out


# ============ Public Data Routes ============
@api_router.get("/config", response_model=PublicConfig)
async def public_config():
    return PublicConfig(recaptcha_site_key=os.environ.get("RECAPTCHA_SITE_KEY", ""))


@api_router.get("/server-stats", response_model=ServerStats)
async def server_stats():
    pool = await get_mysql()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute("SELECT COUNT(*) FROM account.account")
            registered = (await cur.fetchone())[0]
            await cur.execute("SELECT COUNT(*) FROM player.player")
            total_chars = (await cur.fetchone())[0]
            await cur.execute("SELECT COUNT(*) FROM player.player WHERE last_play >= NOW() - INTERVAL 10 MINUTE")
            online_now = (await cur.fetchone())[0]
            await cur.execute("SELECT COUNT(*) FROM player.player WHERE last_play >= NOW() - INTERVAL 1 DAY")
            last_24h = (await cur.fetchone())[0]

    return ServerStats(
        registered_accounts=int(registered),
        total_characters=int(total_chars),
        online_now=int(online_now),
        last_24h=int(last_24h),
    )


@api_router.get("/rankings", response_model=List[PlayerRanking])
async def rankings(limit: int = 100):
    limit = max(1, min(int(limit), 100))
    pool = await get_mysql()
    sql = (
        "SELECT p.name, p.job, p.level, p.allplayer_killed AS pk, p.playtime, g.name AS guild_name "
        "FROM player.player p "
        "LEFT JOIN player.guild_member gm ON gm.pid = p.id "
        "LEFT JOIN player.guild g ON g.id = gm.guild_id "
        "LEFT JOIN account.account a ON a.id = p.account_id "
        "WHERE p.name NOT LIKE '[%%]%%' "
        "AND (a.status IS NULL OR a.status <> 'BLOCK') "
        "ORDER BY p.allplayer_killed DESC LIMIT %s"
    )
    async with pool.acquire() as conn:
        async with conn.cursor(aiomysql.DictCursor) as cur:
            await cur.execute(sql, (limit,))
            rows = await cur.fetchall()

    out = []
    for i, r in enumerate(rows, start=1):
        out.append(PlayerRanking(
            rank=i,
            name=r["name"],
            char_class=JOB_NAMES.get(int(r.get("job") or 0), "Ismeretlen"),
            level=int(r.get("level") or 0),
            pk_score=int(r.get("pk") or 0),
            guild=r.get("guild_name"),
            playtime_hours=int((r.get("playtime") or 0) // 60),
        ))
    return out


@api_router.get("/news", response_model=List[NewsItem])
async def news():
    docs = await db.news.find({}, {"_id": 0}).sort("published_at", -1).to_list(50)
    return [NewsItem(**d) for d in docs]


@api_router.get("/news/{news_id}", response_model=NewsItem)
async def news_detail(news_id: str):
    doc = await db.news.find_one({"id": news_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Hír nem található")
    return NewsItem(**doc)


@api_router.get("/downloads", response_model=List[DownloadItem])
async def downloads():
    docs = await db.downloads.find({}, {"_id": 0}).to_list(20)
    return [DownloadItem(**d) for d in docs]


@api_router.get("/sms-packages", response_model=List[SmsPackage])
async def sms_packages():
    docs = await db.sms_packages.find({}, {"_id": 0}).sort("coins", 1).to_list(20)
    return [SmsPackage(**d) for d in docs]


@api_router.get("/")
async def root():
    return {"message": "Arkan2 PvP API", "status": "ok", "mysql": mysql_pool is not None}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
