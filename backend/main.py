from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
import uvicorn

from api.routers import cities, simulations, analytics, auth, policy, jobs
from database import engine, Base
import models # Ensure models are loaded before creating tables

from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Create tables if they don't exist
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        print("Successfully connected to PostGIS database and initialized tables.")
    except Exception as e:
        print(f"WARNING: Could not connect to PostgreSQL/PostGIS at startup. Database features will be disabled. Error: {e}")
    yield
    # Shutdown: Clean up if needed
    try:
        await engine.dispose()
    except:
        pass

app = FastAPI(
    title="AI Virtual City Lab API",
    description="Backend API for the AI Virtual City Lab digital twin simulation platform",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# Middleware
app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://aivirtualcitylab.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(cities.router, prefix="/cities", tags=["Cities"])
app.include_router(simulations.router, prefix="/simulations", tags=["Simulations"])
app.include_router(analytics.router, prefix="/analytics", tags=["Analytics"])
app.include_router(policy.router, prefix="/policy", tags=["AI Policy"])
app.include_router(jobs.router, prefix="/jobs", tags=["Background Jobs"])


@app.get("/", tags=["Health"])
async def root():
    return {
        "service": "AI Virtual City Lab API",
        "version": "1.0.0",
        "status": "online",
    }


@app.get("/health", tags=["Health"])
async def health():
    return {"status": "healthy", "simulation_engine": "online", "ai_models": "loaded"}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
