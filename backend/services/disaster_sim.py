import numpy as np
import random
import math


DISASTER_PARAMS = {
    "earthquake": {"spread_rate": 0, "radius_km": 0, "infrastructure_dmg": 0.45, "casualty_rate": 0.008},
    "flood":      {"spread_rate": 2.0, "radius_km": 15, "infrastructure_dmg": 0.30, "casualty_rate": 0.003},
    "fire":       {"spread_rate": 5.0, "radius_km": 8,  "infrastructure_dmg": 0.55, "casualty_rate": 0.005},
    "cyclone":    {"spread_rate": 3.0, "radius_km": 25, "infrastructure_dmg": 0.65, "casualty_rate": 0.012},
    "pandemic":   {"spread_rate": 8.0, "radius_km": 0,  "infrastructure_dmg": 0.05, "casualty_rate": 0.025},
}


def run(city_id: str, params: dict) -> dict:
    """
    Disaster simulation engine.
    Models disaster spread, damage zones, evacuation, and recovery.
    """
    disaster_type = params.get("disaster_type", "flood")
    intensity = params.get("intensity", 6)  # 1–10
    affected_area_pct = params.get("affected_area_pct", 0.45)
    response_level = params.get("emergency_response_level", 0.80)

    dp = DISASTER_PARAMS.get(disaster_type, DISASTER_PARAMS["flood"])

    # Scale by intensity
    scale = intensity / 10.0
    infra_damage = min(0.95, dp["infrastructure_dmg"] * scale * (1 - response_level * 0.4))
    casualty_rate = dp["casualty_rate"] * scale * (1 - response_level * 0.6)

    population = 4_200_000
    affected_pop = int(population * affected_area_pct)
    casualties = int(affected_pop * casualty_rate)
    displaced = int(affected_pop * 0.35 * scale)

    # Damage zones (concentric)
    damage_zones = _compute_damage_zones(disaster_type, intensity, dp)

    # Evacuation routes
    evacuation_routes = _compute_evacuation_routes(disaster_type, damage_zones)

    # Recovery timeline (months)
    recovery_months = int(infra_damage * 30 * scale / response_level)

    # Infrastructure failure points
    failures = _compute_failures(disaster_type, infra_damage)

    return {
        "city_id": city_id,
        "sim_type": "disaster",
        "disaster_type": disaster_type,
        "intensity": intensity,
        "affected_population": affected_pop,
        "casualties_estimated": casualties,
        "displaced_persons": displaced,
        "infrastructure_damage_pct": round(infra_damage * 100, 1),
        "damage_zones": damage_zones,
        "evacuation_routes": evacuation_routes,
        "infrastructure_failures": failures,
        "recovery_timeline_months": recovery_months,
        "emergency_response_level": response_level,
        "immediate_actions": _get_immediate_actions(disaster_type),
        "risk_assessment": _risk_score(intensity, response_level),
    }


def _compute_damage_zones(disaster_type: str, intensity: int, dp: dict) -> list:
    """Generate concentric damage zones."""
    zones = []
    levels = [("Critical", 0.9), ("High", 0.6), ("Medium", 0.35), ("Low", 0.15)]
    for name, radius_factor in levels:
        radius = dp["radius_km"] * radius_factor * (intensity / 7)
        zones.append({
            "zone": name,
            "radius_km": round(radius, 2),
            "damage_pct": round(radius_factor * intensity * 10, 1),
            "buildings_affected": int(radius ** 2 * 150),
        })
    return zones


def _compute_evacuation_routes(disaster_type: str, damage_zones: list) -> list:
    """Generate evacuation route recommendations."""
    routes = []
    directions = ["North Highway A1", "East Expressway E4", "South Bridge Route", "West Coastal Road"]
    for i, direction in enumerate(directions):
        zone_damage = damage_zones[i % len(damage_zones)]["damage_pct"] if damage_zones else 0
        routes.append({
            "name": direction,
            "status": "open" if zone_damage < 50 else "compromised",
            "capacity_vehicles_hr": random.randint(2000, 8000),
            "distance_to_safe_zone_km": random.randint(8, 35),
            "estimated_clearance_hr": random.randint(6, 48),
        })
    return routes


def _compute_failures(disaster_type: str, damage: float) -> list:
    """Identify infrastructure failure points."""
    all_failures = [
        "Power Grid — District 4", "Water Treatment Plant 2", "Hospital Road Access",
        "Metro Line 1 — East Section", "Sewage Infrastructure — Northern Zone",
        "Communications Tower C", "Bridge K7 — River Crossing"
    ]
    count = max(1, int(damage * len(all_failures)))
    return random.sample(all_failures, count)


def _get_immediate_actions(disaster_type: str) -> list:
    actions = {
        "earthquake": ["Deploy search & rescue teams", "Assess structural integrity of bridges", "Open emergency shelters"],
        "flood": ["Activate flood barriers", "Evacuate low-lying zones", "Pre-position rescue boats"],
        "fire": ["Establish firebreaks", "Evacuate downwind zones", "Deploy aerial water assets"],
        "cyclone": ["Issue evacuation orders", "Secure loose infrastructure", "Open inland shelters"],
        "pandemic": ["Activate quarantine zones", "Deploy mobile medical units", "Initiate contact tracing"],
    }
    return actions.get(disaster_type, ["Activate emergency response", "Alert citizens"])


def _risk_score(intensity: int, response_level: float) -> str:
    score = intensity - (response_level * 5)
    if score > 7: return "Catastrophic"
    if score > 5: return "Severe"
    if score > 3: return "Moderate"
    return "Manageable"
