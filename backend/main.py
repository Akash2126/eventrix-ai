"""
Eventrix AI – Smart Event Planning Platform
FastAPI Backend
"""
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from database import engine, get_db
import models
import schemas
from auth import get_current_user, require_auth
from routes.auth_routes import router as auth_router
from routes.events_routes import router as events_router
from routes.plans_routes import router as plans_router
from routes.pdf_routes import router as pdf_router
from seed_data import seed

# Create all tables
models.Base.metadata.create_all(bind=engine)

# Seed initial data
seed()

app = FastAPI(
    title="Eventrix AI",
    description="Smart Event Planning Platform powered by Google Gemini",
    version="1.0.0",
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router)
app.include_router(events_router)
app.include_router(plans_router)
app.include_router(pdf_router)


@app.get("/")
def root():
    return {
        "message": "✦ Eventrix AI API is running",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/auth/me", response_model=schemas.UserOut)
def me(current_user: models.User = Depends(require_auth)):
    return current_user


@app.get("/health")
def health():
    return {"status": "ok"}
