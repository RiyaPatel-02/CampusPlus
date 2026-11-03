from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from . import config
from .database import Base, engine
from .routers import admin, announcements, auth, complaints, dashboard, directory, profile

app = FastAPI(title="CampusPlus API", version="2.0.0",
              description="Backend for the CampusPlus Smart Campus Management System")

# Login uses a token header (no cookies), so the site also works when opened from Live Server
# or by double-clicking an HTML file.
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=False,
                   allow_methods=["*"], allow_headers=["*"])

for module in (auth, profile, complaints, announcements, directory, dashboard, admin):
    app.include_router(module.router)


@app.on_event("startup")
def create_missing_tables():
    # Safety net: creates any table that is missing. The real schema is Database/campusplus.sql
    Base.metadata.create_all(bind=engine)


@app.get("/health")
def health_check():
    return {"status": "ok"}


config.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads/complaints", StaticFiles(directory=str(config.UPLOAD_DIR)), name="uploads")
# The website itself - open http://127.0.0.1:8000
app.mount("/", StaticFiles(directory=str(config.FRONTEND_DIR), html=True), name="frontend")
