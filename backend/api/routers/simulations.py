from fastapi import APIRouter, HTTPException, BackgroundTasks, Depends
from pydantic import BaseModel
from typing import Optional, Literal
import uuid
from datetime import datetime

from services import transport_sim, energy_sim, disaster_sim, traffic_simulator
from api.routers.auth import verify_token

router = APIRouter()

_simulations: dict = {}


class SimulationRequest(BaseModel):
    city_id: str
    sim_type: Literal["transport", "energy", "disaster", "urban"]
    parameters: dict = {}


class TrafficSimulationRequest(BaseModel):
    city_id: str
    vehicle_count: int = 1000


class TransportParams(BaseModel):
    car_density: float = 0.65
    metro_frequency_min: int = 8
    cycle_route_coverage: float = 0.4
    ai_optimize: bool = True


class EnergyParams(BaseModel):
    solar_share: float = 0.35
    wind_share: float = 0.25
    demand_load: float = 0.70
    enable_storage: bool = True


class DisasterParams(BaseModel):
    disaster_type: Literal["earthquake", "flood", "fire", "cyclone", "pandemic"]
    intensity: int = 6
    affected_area_pct: float = 0.45
    emergency_response_level: float = 0.80


@router.post("/traffic", status_code=201)
async def run_traffic_simulation(req: TrafficSimulationRequest, background_tasks: BackgroundTasks, payload: dict = Depends(verify_token)):
    """Run real-time traffic flow simulation using NetworkX."""
    sim_id = str(uuid.uuid4())[:8]
    simulation = {
        "id": sim_id,
        "city_id": req.city_id,
        "sim_type": "traffic",
        "parameters": req.dict(),
        "status": "running",
        "progress": 0,
        "started_by": payload.get("sub"),
        "started_at": datetime.utcnow().isoformat(),
        "results": None,
    }
    _simulations[sim_id] = simulation
    background_tasks.add_task(_run_traffic_background, sim_id, req)
    return {"simulation_id": sim_id, "status": "running"}

async def _run_traffic_background(sim_id: str, req: TrafficSimulationRequest):
    sim = _simulations[sim_id]
    try:
        results = traffic_simulator.simulate_traffic(req.city_id, req.vehicle_count)
        sim.update({
            "status": "completed",
            "progress": 100,
            "results": results,
            "completed_at": datetime.utcnow().isoformat(),
        })
    except Exception as e:
        sim.update({"status": "failed", "error": str(e)})


@router.post("/", status_code=201)
async def run_simulation(req: SimulationRequest, background_tasks: BackgroundTasks,
                          payload: dict = Depends(verify_token)):
    """Start a new simulation run."""
    sim_id = str(uuid.uuid4())[:8]
    simulation = {
        "id": sim_id,
        "city_id": req.city_id,
        "sim_type": req.sim_type,
        "parameters": req.parameters,
        "status": "running",
        "progress": 0,
        "started_by": payload.get("sub"),
        "started_at": datetime.utcnow().isoformat(),
        "results": None,
    }
    _simulations[sim_id] = simulation
    background_tasks.add_task(_run_sim_background, sim_id, req)
    return {"simulation_id": sim_id, "status": "running"}


async def _run_sim_background(sim_id: str, req: SimulationRequest):
    """Execute simulation in background and store results."""
    import asyncio
    sim = _simulations[sim_id]

    try:
        if req.sim_type == "transport":
            results = transport_sim.run(req.city_id, req.parameters)
        elif req.sim_type == "energy":
            results = energy_sim.run(req.city_id, req.parameters)
        elif req.sim_type == "disaster":
            results = disaster_sim.run(req.city_id, req.parameters)
        else:
            results = {"message": "Urban planning simulation complete", "score_delta": 4}

        sim.update({
            "status": "completed",
            "progress": 100,
            "results": results,
            "completed_at": datetime.utcnow().isoformat(),
        })
    except Exception as e:
        sim.update({"status": "failed", "error": str(e)})


@router.get("/")
async def list_simulations(city_id: Optional[str] = None, payload: dict = Depends(verify_token)):
    """List simulations, optionally filtered by city."""
    sims = list(_simulations.values())
    if city_id:
        sims = [s for s in sims if s["city_id"] == city_id]
    return {"simulations": sims, "total": len(sims)}


@router.get("/{sim_id}")
async def get_simulation(sim_id: str, payload: dict = Depends(verify_token)):
    """Get the status and results of a simulation."""
    sim = _simulations.get(sim_id)
    if not sim:
        raise HTTPException(status_code=404, detail="Simulation not found")
    return sim


@router.post("/{sim_id}/cancel")
async def cancel_simulation(sim_id: str, payload: dict = Depends(verify_token)):
    """Cancel a running simulation."""
    sim = _simulations.get(sim_id)
    if not sim:
        raise HTTPException(status_code=404, detail="Simulation not found")
    if sim["status"] != "running":
        raise HTTPException(status_code=400, detail="Simulation is not running")
    sim["status"] = "cancelled"
    return {"message": "Simulation cancelled"}
