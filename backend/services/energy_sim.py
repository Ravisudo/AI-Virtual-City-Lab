import numpy as np
import random


def run(city_id: str, params: dict) -> dict:
    """
    Energy grid simulation.
    Models generation, consumption, grid stability, and carbon intensity.
    """
    solar_share = params.get("solar_share", 0.35)
    wind_share = params.get("wind_share", 0.25)
    demand_load = params.get("demand_load", 0.70)
    enable_storage = params.get("enable_storage", True)

    # Base generation capacity (MW)
    total_capacity_mw = 12_400
    solar_mw = int(total_capacity_mw * solar_share)
    wind_mw = int(total_capacity_mw * wind_share)
    nuclear_mw = 3_200
    coal_mw = max(0, int(total_capacity_mw - solar_mw - wind_mw - nuclear_mw))

    renewable_total = solar_mw + wind_mw + nuclear_mw
    renewable_share_pct = round((renewable_total / total_capacity_mw) * 100, 1)

    # Consumption
    peak_demand_mw = int(total_capacity_mw * demand_load)
    base_demand_mw = int(peak_demand_mw * 0.65)

    # Grid balance
    surplus_mw = total_capacity_mw - peak_demand_mw
    if enable_storage:
        storage_capacity_mwh = 2_400
        surplus_mw += int(storage_capacity_mwh * 0.3)

    # Grid stability (0-100) depends on renewable intermittency
    stability = 100 - int((solar_share + wind_share) * 20) + (5 if enable_storage else 0)
    stability = max(60, min(99, stability))

    # Carbon intensity (kg CO2/kWh)
    coal_pct = coal_mw / total_capacity_mw
    co2_intensity = round(coal_pct * 0.82 + (1 - coal_pct) * 0.05, 3)

    # Hourly generation profile
    hourly = []
    for h in range(24):
        sun_factor = max(0, np.sin((h - 6) * np.pi / 12))
        wind_factor = 0.7 + 0.3 * np.sin(h * 0.3 + 1)
        demand_factor = 0.6 + 0.4 * np.abs(np.sin(h * 0.25 + 0.5))
        hourly.append({
            "hour": h,
            "solar_mw": int(solar_mw * sun_factor),
            "wind_mw": int(wind_mw * wind_factor),
            "nuclear_mw": nuclear_mw,
            "coal_mw": int(coal_mw * 0.9),
            "demand_mw": int(peak_demand_mw * demand_factor),
        })

    # Failure risk assessment
    failure_risk = "low"
    if stability < 75:
        failure_risk = "medium"
    if stability < 65:
        failure_risk = "high"

    return {
        "city_id": city_id,
        "sim_type": "energy",
        "total_capacity_mw": total_capacity_mw,
        "sources": {
            "solar_mw": solar_mw,
            "wind_mw": wind_mw,
            "nuclear_mw": nuclear_mw,
            "coal_mw": coal_mw,
        },
        "peak_demand_mw": peak_demand_mw,
        "surplus_mw": surplus_mw,
        "renewable_share_pct": renewable_share_pct,
        "grid_stability_pct": stability,
        "co2_intensity_kg_kwh": co2_intensity,
        "failure_risk": failure_risk,
        "storage_enabled": enable_storage,
        "hourly_profile": hourly,
        "optimization_suggestions": _get_energy_suggestions(coal_pct, stability),
    }


def _get_energy_suggestions(coal_pct: float, stability: int) -> list:
    suggestions = []
    if coal_pct > 0.3:
        suggestions.append("Reduce coal dependency — consider expanding nuclear or wind capacity.")
    if stability < 80:
        suggestions.append("Add battery storage to improve grid stability from renewable intermittency.")
    if coal_pct < 0.1:
        suggestions.append("Excellent renewable portfolio. Consider smart grid upgrades for efficiency.")
    return suggestions
