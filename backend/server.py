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
from pydantic import BaseModel, EmailStr, Field, ConfigDict, field_validator
from typing import List, Optional
from datetime import datetime, timezone, timedelta


# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_ALGORITHM = "HS256"
JWT_EXPIRY_HOURS = 24

app = FastAPI(title="Arkan2 PvP API")
api_router = APIRouter(prefix="/api")


# ============ Helpers ============
def mysql_password_hash(password: str) -> str:
    """MySQL OLD-style PASSWORD() hash: *SHA1(SHA1(password)) uppercase hex."""
    first = hashlib.sha1(password.encode("utf-8")).digest()
    second = hashlib.sha1(first).hexdigest().upper()
    return "*" + second


def verify_password(plain: str, hashed: str) -> bool:
    return mysql_password_hash(plain) == hashed


def create_access_token(user_id: str, login: str) -> str:
    payload = {
        "sub": user_id,
        "login": login,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRY_HOURS),
        "type": "access",
    }
    return jwt.encode(payload, os.environ["JWT_SECRET"], algorithm=JWT_ALGORITHM)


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
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password": 0})
        if not user:
            raise HTTPException(status_code=401, detail="Felhasználó nem található")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="A token lejárt")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Érvénytelen token")


# ============ Models ============
class RegisterIn(BaseModel):
    login: str = Field(min_length=4, max_length=16)
    real_name: str = Field(min_length=2, max_length=64)
    email: EmailStr
    social_id: str = Field(min_length=7, max_length=7)
    password: str = Field(min_length=6, max_length=128)
    confirm_password: str = Field(alias="confirmPassword", min_length=6, max_length=128)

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
    id: str
    login: str
    real_name: str
    email: EmailStr
    social_id: str
    coins: int = 0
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


# ============ Seed data ============
async def seed_data():
    # Admin user
    admin_login = "admin"
    admin_password = os.environ.get("ADMIN_PASSWORD", "Admin123!")
    existing = await db.users.find_one({"login": admin_login})
    if existing is None:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "login": admin_login,
            "real_name": "Adminisztrátor",
            "email": os.environ.get("ADMIN_EMAIL", "admin@arkan2.hu"),
            "social_id": "0000000",
            "password": mysql_password_hash(admin_password),
            "coins": 999999,
            "role": "admin",
            "status": "OK",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
    else:
        # Refresh hash if env changed
        if not verify_password(admin_password, existing["password"]):
            await db.users.update_one(
                {"login": admin_login},
                {"$set": {"password": mysql_password_hash(admin_password)}},
            )

    # Rankings (top 5)
    if await db.rankings.count_documents({}) == 0:
        rankings = [
            {"rank": 1, "name": "DragonSlayer", "char_class": "Harcos", "level": 105, "pk_score": 12847, "guild": "Sárkány Klán"},
            {"rank": 2, "name": "ShadowNinja", "char_class": "Nindzsa", "level": 105, "pk_score": 11203, "guild": "Árnyék Rend"},
            {"rank": 3, "name": "MysticSura", "char_class": "Sura", "level": 104, "pk_score": 9876, "guild": "Sárkány Klán"},
            {"rank": 4, "name": "DivineShaman", "char_class": "Sámán", "level": 104, "pk_score": 9120, "guild": "Égi Liga"},
            {"rank": 5, "name": "WarLord", "char_class": "Harcos", "level": 103, "pk_score": 8432, "guild": "Árnyék Rend"},
        ]
        await db.rankings.insert_many(rankings)

    # News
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

    # Downloads
    if await db.downloads.count_documents({}) == 0:
        downloads = [
            {
                "id": "mega",
                "title": "Kliens (Mega)",
                "description": "Töltsd le a játék kliensét a Mega tárhelyről. Gyors letöltés, megbízható szerver.",
                "size": "2.65 GB",
                "url": "https://mega.nz/file/qNlSjTIK#-nva2-xKpw0T8iv7ByjhR1ZU8QKD1RPq7Dx9AeiwblM",
                "provider": "Mega",
                "version": "05.08",
            },
            {
                "id": "drive",
                "title": "Kliens (Google Drive)",
                "description": "Töltsd le a játék kliensét a Google Drive tárhelyről.",
                "size": "2.65 GB",
                "url": "https://drive.google.com/file/d/10R511xyPgPIQZo2omkDS0UMQId4t6Pah/view?usp=sharing",
                "provider": "Google Drive",
                "version": "05.08",
            },
            {
                "id": "patcher",
                "title": "Patcher",
                "description": "Töltsd le a Patcher programot, hogy mindig naprakész legyen a kliensed.",
                "size": "12 MB",
                "url": "https://mega.nz/file/TNMz0CDC#GiCH6VXYOm-aOggBmSzeArpdDsDhWiJA3yFtOmAAMpw",
                "provider": "Mega",
                "version": "05.08",
            },
        ]
        await db.downloads.insert_many(downloads)

    # SMS packages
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
    await db.users.create_index("login", unique=True)
    await db.users.create_index("email", unique=True)
    await db.users.create_index("id", unique=True)
    await seed_data()


@app.on_event("shutdown")
async def shutdown():
    client.close()


# ============ Auth Routes ============
@api_router.post("/auth/register", response_model=AuthResponse)
async def register(payload: RegisterIn):
    if payload.password != payload.confirm_password:
        raise HTTPException(status_code=400, detail="A két jelszó nem egyezik")

    login = payload.login.lower()
    email = payload.email.lower()

    if await db.users.find_one({"login": login}):
        raise HTTPException(status_code=400, detail="Ez a felhasználónév már foglalt")
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Ez az email cím már regisztrálva van")

    user_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    user_doc = {
        "id": user_id,
        "login": login,
        "real_name": payload.real_name.strip(),
        "email": email,
        "social_id": payload.social_id,
        "password": mysql_password_hash(payload.password),
        "coins": 0,
        "role": "user",
        "status": "OK",
        "created_at": now,
    }
    await db.users.insert_one(user_doc)
    token = create_access_token(user_id, login)
    return AuthResponse(
        access_token=token,
        user=UserOut(
            id=user_id, login=login, real_name=user_doc["real_name"], email=email,
            social_id=payload.social_id, coins=0, role="user", status="OK", created_at=now,
        ),
    )


@api_router.post("/auth/login", response_model=AuthResponse)
async def login(payload: LoginIn):
    ident = payload.login.lower().strip()
    user = await db.users.find_one({"$or": [{"login": ident}, {"email": ident}]})
    if not user or not verify_password(payload.password, user["password"]):
        raise HTTPException(status_code=401, detail="Hibás felhasználónév vagy jelszó")
    if user.get("status") == "BLOCK":
        raise HTTPException(status_code=403, detail="A fiók le van tiltva")

    token = create_access_token(user["id"], user["login"])
    return AuthResponse(
        access_token=token,
        user=UserOut(
            id=user["id"], login=user["login"], real_name=user["real_name"],
            email=user["email"], social_id=user["social_id"], coins=user.get("coins", 0),
            role=user.get("role", "user"), status=user.get("status", "OK"),
            created_at=user["created_at"],
        ),
    )


@api_router.get("/auth/me", response_model=UserOut)
async def me(current_user: dict = Depends(get_current_user)):
    return UserOut(**current_user)


@api_router.post("/auth/logout")
async def logout(current_user: dict = Depends(get_current_user)):
    return {"message": "Sikeres kijelentkezés"}


@api_router.post("/auth/change-password")
async def change_password(payload: ChangePasswordIn, current_user: dict = Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user["id"]})
    if not user or not verify_password(payload.old_password, user["password"]):
        raise HTTPException(status_code=400, detail="A jelenlegi jelszó hibás")
    await db.users.update_one(
        {"id": current_user["id"]},
        {"$set": {"password": mysql_password_hash(payload.new_password)}},
    )
    return {"message": "Jelszó sikeresen módosítva"}


# ============ User Panel ============
@api_router.get("/me/characters", response_model=List[CharacterOut])
async def my_characters(current_user: dict = Depends(get_current_user)):
    """Demo character list - in production this queries MySQL player.player WHERE account_id."""
    classes = ["Harcos", "Nindzsa", "Sura", "Sámán"]
    seed = sum(ord(c) for c in current_user["login"])
    chars = []
    count = (seed % 3) + 1
    for i in range(count):
        chars.append(CharacterOut(
            name=f"{current_user['login'].capitalize()}{['', '_2', '_3'][i]}",
            char_class=classes[(seed + i) % 4],
            level=30 + ((seed + i * 7) % 75),
            playtime_hours=(seed + i * 13) % 500,
            last_play=(datetime.now(timezone.utc) - timedelta(hours=(seed + i) % 72)).isoformat(),
        ))
    return chars


# ============ Public Data Routes ============
@api_router.get("/server-stats", response_model=ServerStats)
async def server_stats():
    registered = await db.users.count_documents({})
    total_chars = max(registered * 2, 1547)
    # Demo realistic numbers (later: live from MySQL: last_play >= NOW() - INTERVAL 10 MINUTE)
    online_now = 87
    last_24h = 412
    return ServerStats(
        registered_accounts=max(registered, 1547),
        total_characters=total_chars,
        online_now=online_now,
        last_24h=last_24h,
    )


@api_router.get("/rankings", response_model=List[PlayerRanking])
async def rankings():
    docs = await db.rankings.find({}, {"_id": 0}).sort("rank", 1).to_list(10)
    return [PlayerRanking(**d) for d in docs]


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
    return {"message": "Arkan2 PvP API", "status": "ok"}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)
