from fastapi import APIRouter, HTTPException, Depends
from api.routers.auth import verify_token
import numpy as np

router = APIRouter()


@router.get("/overview/{city_id}")
async def city_overview(city_id: str, payload: dict = Depends(verify_token)):
    """High-level city performance metrics."""
    return {
        "city_id": city_id,
        "population": 4_200_000,
        "growth_rate": 2.3,
        "area_km2": 850,
        "districts": 12,
        "health_score": 87,
        "livability_index": 8.2,
        "green_coverage_pct": 28,
        "carbon_emissions_mt": 2.1,
        "energy_surplus_mw": 580,
        "traffic_efficiency_pct": 74,
    }


@router.get("/traffic/{city_id}")
async def traffic_analytics(city_id: str, hours: int = 24, payload: dict = Depends(verify_token)):
    """Hourly traffic data for a city."""
    data = []
    for h in range(hours):
        data.append({
            "hour": f"{h}:00",
            "cars": int(2000 + np.sin(h * 0.4 + 1) * 2000 + np.random.randint(0, 500)),
            "buses": int(400 + np.sin(h * 0.35) * 300 + np.random.randint(0, 100)),
            "metro": int(800 + np.abs(np.sin(h * 0.3)) * 1200),
            "bikes": int(100 + np.abs(np.sin(h * 0.5)) * 400),
            "pedestrians": int(500 + np.abs(np.sin(h * 0.3 + 2)) * 1500),
            "congestion_pct": int(10 + np.abs(np.sin(h * 0.4 + 1)) * 60),
        })
    return {"city_id": city_id, "hours": hours, "traffic_data": data}


@router.get("/energy/{city_id}")
async def energy_analytics(city_id: str, payload: dict = Depends(verify_token)):
    """Monthly energy generation and consumption."""
    months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
    data = [{
        "month": months[i],
        "solar_gwh": int(200 + np.sin(i * 0.5) * 150 + np.random.randint(0, 50)),
        "wind_gwh": int(180 + np.cos(i * 0.4) * 100 + np.random.randint(0, 40)),
        "coal_gwh": int(450 - i * 15 + np.random.randint(0, 30)),
        "nuclear_gwh": 800,
        "demand_gwh": int(820 + np.sin(i * 0.3) * 100 + np.random.randint(0, 50)),
        "renewable_share_pct": int(40 + i * 1.5),
    } for i in range(12)]
    return {"city_id": city_id, "energy_data": data}


@router.get("/population/{city_id}")
async def population_analytics(city_id: str, payload: dict = Depends(verify_token)):
    """Population growth trend."""
    data = [{
        "year": 2015 + i,
        "population": int(2_800_000 + i * 150_000 + np.random.randint(0, 80_000)),
        "density_per_km2": int(3200 + i * 180),
        "growth_rate_pct": round(1.8 + np.sin(i * 0.4) * 0.8, 2),
    } for i in range(10)]
    return {"city_id": city_id, "population_data": data}


@router.get("/districts/{city_id}")
async def district_analytics(city_id: str, payload: dict = Depends(verify_token)):
    """Per-district analytics."""
    districts = [
        {"name": "CBD Core", "type": "commercial", "population": 245_000, "traffic_load": 89, "energy_mw": 240, "health": 94},
        {"name": "N. Residential", "type": "residential", "population": 890_000, "traffic_load": 56, "energy_mw": 680, "health": 88},
        {"name": "Industrial Zone", "type": "industrial", "population": 45_000, "traffic_load": 72, "energy_mw": 420, "health": 71},
        {"name": "Medical District", "type": "civic", "population": 32_000, "traffic_load": 45, "energy_mw": 180, "health": 96},
        {"name": "University Quarter", "type": "education", "population": 65_000, "traffic_load": 61, "energy_mw": 130, "health": 90},
        {"name": "E. Residential", "type": "residential", "population": 680_000, "traffic_load": 48, "energy_mw": 520, "health": 85},
    ]
    return {"city_id": city_id, "districts": districts}


@router.get("/heatmap/{city_id}")
async def heatmap_data(city_id: str, metric: str = "traffic", payload: dict = Depends(verify_token)):
    """Grid heatmap data for a given metric."""
    grid_size = 20
    data = np.random.rand(grid_size, grid_size).tolist()
    return {
        "city_id": city_id,
        "metric": metric,
        "grid_size": grid_size,
        "heatmap": data,
    }
