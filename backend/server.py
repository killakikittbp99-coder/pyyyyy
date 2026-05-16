from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI, APIRouter, HTTPException, Request, Depends
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import bcrypt
import jwt
import uuid
from pydantic import BaseModel, EmailStr, Field, ConfigDict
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
def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))


def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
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
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
        if not user:
            raise HTTPException(status_code=401, detail="Felhasználó nem található")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="A token lejárt")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Érvénytelen token")


# ============ Models ============
class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    username: str = Field(min_length=3, max_length=24)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: EmailStr
    username: str
    role: str = "user"
    created_at: str


class AuthResponse(BaseModel):
    access_token: str
    user: UserOut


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


# ============ Seed data ============
async def seed_data():
    # Admin user
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@arkan2.hu")
    admin_password = os.environ.get("ADMIN_PASSWORD", "Admin123!")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "username": "Admin",
            "password_hash": hash_password(admin_password),
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one(
            {"email": admin_email},
            {"$set": {"password_hash": hash_password(admin_password)}},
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


@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.users.create_index("id", unique=True)
    await seed_data()


@app.on_event("shutdown")
async def shutdown():
    client.close()


# ============ Auth Routes ============
@api_router.post("/auth/register", response_model=AuthResponse)
async def register(payload: RegisterIn):
    email = payload.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Ez az email cím már regisztrálva van")
    if await db.users.find_one({"username": payload.username}):
        raise HTTPException(status_code=400, detail="Ez a felhasználónév már foglalt")

    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": email,
        "username": payload.username,
        "password_hash": hash_password(payload.password),
        "role": "user",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(user_doc)
    token = create_access_token(user_id, email)
    return AuthResponse(
        access_token=token,
        user=UserOut(
            id=user_id, email=email, username=payload.username,
            role="user", created_at=user_doc["created_at"],
        ),
    )


@api_router.post("/auth/login", response_model=AuthResponse)
async def login(payload: LoginIn):
    email = payload.email.lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Hibás email vagy jelszó")
    token = create_access_token(user["id"], user["email"])
    return AuthResponse(
        access_token=token,
        user=UserOut(
            id=user["id"], email=user["email"], username=user["username"],
            role=user.get("role", "user"), created_at=user["created_at"],
        ),
    )


@api_router.get("/auth/me", response_model=UserOut)
async def me(current_user: dict = Depends(get_current_user)):
    return UserOut(**current_user)


@api_router.post("/auth/logout")
async def logout(current_user: dict = Depends(get_current_user)):
    return {"message": "Sikeres kijelentkezés"}


# ============ Public Data Routes ============
@api_router.get("/server-stats", response_model=ServerStats)
async def server_stats():
    registered = await db.users.count_documents({})
    # Demo: derive characters/online from registered accounts
    total_chars = max(registered * 2, 1247)
    online_now = 87
    last_24h = 312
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
