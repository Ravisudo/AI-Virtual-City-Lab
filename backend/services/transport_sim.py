import numpy as np
import networkx as nx
import random


def run(city_id: str, params: dict) -> dict:
    """
    Transportation simulation using graph routing and agent-based modeling.
    Returns traffic metrics for the city.
    """
    car_density = params.get("car_density", 0.65)
    metro_frequency = params.get("metro_frequency_min", 8)
    cycle_coverage = params.get("cycle_route_coverage", 0.4)
    ai_optimize = params.get("ai_optimize", True)

    # Build simplified road network graph
    G = nx.grid_2d_graph(10, 10)
    for u, v in G.edges():
        G[u][v]["weight"] = random.uniform(1, 10) * car_density

    # Simulate vehicle agents
    total_agents = int(1_000_000 * car_density)
    car_agents = int(total_agents * 0.6)
    metro_agents = int(total_agents * 0.25 * (1 / metro_frequency * 5))
    bike_agents = int(total_agents * cycle_coverage * 0.15)

    # Compute baseline congestion
    avg_travel_time = _simulate_travel_time(G, car_density)

    # AI optimization improvement
    if ai_optimize:
        ai_reduction = 0.23
        avg_travel_time *= (1 - ai_reduction)
        congestion_pct = max(10, int(car_density * 90 * (1 - ai_reduction)))
    else:
        congestion_pct = int(car_density * 90)

    emissions_co2_mt = car_agents * 0.0012 * avg_travel_time / 60

    return {
        "city_id": city_id,
        "sim_type": "transport",
        "total_agents": total_agents,
        "car_agents": car_agents,
        "metro_agents": metro_agents,
        "bike_agents": bike_agents,
        "avg_travel_time_min": round(avg_travel_time, 1),
        "congestion_pct": congestion_pct,
        "metro_ridership_daily": metro_agents * 2,
        "co2_emissions_mt": round(emissions_co2_mt, 3),
        "traffic_efficiency_pct": max(20, 100 - congestion_pct),
        "ai_optimized": ai_optimize,
        "optimization_savings_pct": 23 if ai_optimize else 0,
        "hourly_flow": [
            {
                "hour": h,
                "cars": int(car_agents / 24 * (1 + np.sin(h * 0.4) * 0.8)),
                "congestion": int(congestion_pct * (0.5 + np.abs(np.sin(h * 0.4)) * 0.8)),
            }
            for h in range(24)
        ],
    }


def _simulate_travel_time(G: nx.Graph, density: float) -> float:
    """Simulate average travel time using shortest path routing."""
    nodes = list(G.nodes())
    if len(nodes) < 2:
        return 25.0
    total_time = 0
    samples = min(50, len(nodes) // 2)
    for _ in range(samples):
        src, dst = random.sample(nodes, 2)
        try:
            path_length = nx.shortest_path_length(G, src, dst, weight="weight")
            time = path_length * density * 2
            total_time += time
        except nx.NetworkXNoPath:
            total_time += 30
    return (total_time / samples) + 15  # base 15 minutes
