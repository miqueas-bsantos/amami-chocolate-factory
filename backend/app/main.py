import sqlite3
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .admin.routes import router as admin_router
from .auth.config import AdminAuthConfigurationError, validate_cognito_settings
from .database import DATABASE_PATH, create_db_and_tables
from .public.routes import router as public_router
from .seed import seed_database


UPLOADS_DIR = Path(__file__).resolve().parents[1] / "uploads"


@asynccontextmanager
async def lifespan(_: FastAPI):
    create_db_and_tables()
    (UPLOADS_DIR / "products").mkdir(parents=True, exist_ok=True)
    app.state.product_uploads_dir = UPLOADS_DIR / "products"
    with sqlite3.connect(DATABASE_PATH) as connection:
        connection.row_factory = sqlite3.Row
        seed_database(connection)

    try:
        validate_cognito_settings()
        app.state.admin_auth_config_error = None
    except AdminAuthConfigurationError as exc:
        app.state.admin_auth_config_error = str(exc)

    yield


app = FastAPI(title="Amami Chocolate Factory API", lifespan=lifespan)
app.mount("/uploads", StaticFiles(directory=UPLOADS_DIR), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(public_router)
app.include_router(admin_router)
