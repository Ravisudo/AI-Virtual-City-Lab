from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from pydantic import BaseModel
from typing import Optional
import uuid
from datetime import datetime

from services.city_generator import generate_city
from api.routers.auth import verify_token

from workers.osm_worker import import_real_city_task
from api.routers.jobs import update_job

router = APIRouter()


class CityConfig(BaseModel):
    name: str
    population: int = 1_000_000
    land_area_km2: float = 500.0
    density: str = "medium"        # low, medium, high, ultra
    climate: str = "temperate"     # tropical, arid, temperate, cold, polar
    geography: str = "flatlands"   # flatlands, coastal, hilly, mountainous, island
    economy_level: str = "mixed"   # developing, mixed, advanced, smart
    transport_model: str = "multi" # car_dominant, public_transit, multi, green


class CityUpdateRequest(BaseModel):
    name: Optional[str] = None
    population: Optional[int] = None


class RealCityRequest(BaseModel):
    city_name: str


# In-memory store (replace with PostgreSQL in production)
_cities: dict = {}


@router.post("/import-real", status_code=202)
async def import_real(request: RealCityRequest, background_tasks: BackgroundTasks, payload: dict = Depends(verify_token)):
    """Trigger a background task to fetch a real city's layout from OSMnx."""
    
    # Feature 4 - Performance Caching
    # Instead of an actual DB query `SELECT * FROM cities WHERE name = city_name`, 
    # we mock it here against the in-memory array for local development/testing.
    existing_city = next((c for c in _cities.values() if c.get("name").lower() == request.city_name.lower()), None)
    
    if existing_city and existing_city.get("status") == "ready":
        return {"message": "City already processed", "city_id": existing_city["id"]}
        
    # Generate job ID and update store
    task_id = str(uuid.uuid4())
    update_job(task_id, state="PENDING", meta={"step": "Queued"})
    
    # Submit Background Task
    background_tasks.add_task(import_real_city_task, task_id, request.city_name)
    
    # Store pending record
    city_id = str(uuid.uuid4())[:8]
    _cities[city_id] = {
        "id": city_id,
        "name": request.city_name,
        "status": "processing",
        "created_by": payload.get("sub"),
        "created_at": datetime.utcnow().isoformat(),
        "task_id": task_id
    }
    
    return {"task_id": task_id, "status": "processing"}



class CityConfig(BaseModel):
    name: str
    population: int = 1_000_000
    land_area_km2: float = 500.0
    density: str = "medium"        # low, medium, high, ultra
    climate: str = "temperate"     # tropical, arid, temperate, cold, polar
    geography: str = "flatlands"   # flatlands, coastal, hilly, mountainous, island
    economy_level: str = "mixed"   # developing, mixed, advanced, smart
    transport_model: str = "multi" # car_dominant, public_transit, multi, green


class CityUpdateRequest(BaseModel):
    name: Optional[str] = None
    population: Optional[int] = None


# In-memory store (replace with PostgreSQL in production)
_cities: dict = {}


@router.post("/", status_code=201)
async def create_city(config: CityConfig, background_tasks: BackgroundTasks,
                       payload: dict = Depends(verify_token)):
    """Generate a new AI city based on the provided configuration."""
    city_id = str(uuid.uuid4())[:8]
    city = {
        "id": city_id,
        "name": config.name,
        "config": config.dict(),
        "status": "generating",
        "created_by": payload.get("sub"),
        "created_at": datetime.utcnow().isoformat(),
        "districts": [],
        "roads": [],
        "buildings": 0,
        "health_score": 0,
    }
    _cities[city_id] = city

    # Generate in background
    background_tasks.add_task(_finalize_city, city_id, config)
    return {"city_id": city_id, "status": "generating", "message": "City generation started"}


async def _finalize_city(city_id: str, config: CityConfig):
    """Background task: run AI city generation."""
    result = generate_city(config.dict())
    _cities[city_id].update({
        "status": "ready",
        "districts": result["districts"],
        "roads": result["roads"],
        "buildings": result["buildings"],
        "utilities": result["utilities"],
        "health_score": result["health_score"],
        "generated_at": datetime.utcnow().isoformat(),
    })


@router.get("/")
async def list_cities(payload: dict = Depends(verify_token)):
    """List all cities for the authenticated user."""
    user_cities = [c for c in _cities.values() if c.get("created_by") == payload.get("sub")]
    return {"cities": user_cities, "total": len(user_cities)}


@router.get("/{city_id}")
async def get_city(city_id: str, payload: dict = Depends(verify_token)):
    """Get a specific city by ID."""
    city = _cities.get(city_id)
    if not city:
        raise HTTPException(status_code=404, detail="City not found")
    return city


@router.post("/{city_id}/edit")
async def edit_city(city_id: str, update: CityUpdateRequest, payload: dict = Depends(verify_token)):
    """Update city configuration."""
    city = _cities.get(city_id)
    if not city:
        raise HTTPException(status_code=404, detail="City not found")
    if update.name:
        city["name"] = update.name
    if update.population:
        city["config"]["population"] = update.population
    return {"message": "City updated", "city": city}


@router.delete("/{city_id}")
async def delete_city(city_id: str, payload: dict = Depends(verify_token)):
    """Delete a city."""
    if city_id not in _cities:
        raise HTTPException(status_code=404, detail="City not found")
    del _cities[city_id]
    return {"message": "City deleted"}
