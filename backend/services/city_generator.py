import numpy as np
import networkx as nx
import random
import math


def generate_city(config: dict) -> dict:
    """
    Procedural AI city generator.
    Generates districts, road networks, buildings, and utilities.
    """
    population = config.get("population", 1_000_000)
    land_area = config.get("land_area_km2", 500)
    density = config.get("density", "medium")
    geography = config.get("geography", "flatlands")
    economy_level = config.get("economy_level", "mixed")
    transport_model = config.get("transport_model", "multi")

    # Step 1: Generate terrain grid
    grid_size = int(math.sqrt(land_area)) + 1
    terrain = _generate_terrain(grid_size, geography)

    # Step 2: Determine district count based on population
    district_count = max(5, int(population / 300_000) + 3)
    districts = _generate_districts(district_count, grid_size, terrain, density, economy_level)

    # Step 3: Generate road network using NetworkX
    road_graph, roads = _generate_road_network(districts, grid_size, transport_model)

    # Step 4: Generate buildings
    buildings = _generate_buildings(districts, terrain, density)

    # Step 5: Generate utilities
    utilities = _generate_utilities(districts, population, economy_level)

    # Step 6: Transport network
    transport = _generate_transport(districts, road_graph, transport_model, population)

    # Step 7: Compute city health score
    health_score = _compute_health(districts, utilities, transport, economy_level)

    return {
        "terrain": terrain[:10],  # truncated for response
        "districts": districts,
        "roads": roads[:50],       # top 50 roads for response
        "buildings": buildings["total"],
        "utilities": utilities,
        "transport": transport,
        "health_score": health_score,
    }


def _generate_terrain(grid_size: int, geography: str) -> list:
    """Generate height map for the city terrain."""
    terrain = []
    for row in range(grid_size):
        terrain_row = []
        for col in range(grid_size):
            if geography == "flatlands":
                elevation = random.uniform(0.0, 0.1)
            elif geography == "coastal":
                elevation = max(0, (col / grid_size) * 0.8 + random.uniform(-0.1, 0.1))
            elif geography == "hilly":
                elevation = abs(math.sin(row * 0.4) * math.cos(col * 0.3)) * 0.6
            elif geography == "mountainous":
                elevation = abs(math.sin(row * 0.3) * math.sin(col * 0.3)) * 1.2
            else:
                elevation = random.uniform(0, 0.3)
            terrain_row.append(round(elevation, 3))
        terrain.append(terrain_row)
    return terrain


def _generate_districts(count: int, grid_size: int, terrain: list, density: str, economy: str) -> list:
    """Generate city districts with land use types."""
    district_types = ["residential", "commercial", "industrial", "civic", "education", "medical", "park", "port"]
    density_map = {"low": (50, 200), "medium": (200, 800), "high": (800, 2000), "ultra": (2000, 5000)}
    d_range = density_map.get(density, (200, 800))

    districts = []
    for i in range(count):
        dtype = district_types[i % len(district_types)]
        pop_density = random.randint(*d_range)
        area = random.uniform(20, 100)
        district = {
            "id": f"d_{i:03d}",
            "name": f"{dtype.title()} District {i + 1}",
            "type": dtype,
            "area_km2": round(area, 2),
            "population": int(pop_density * area / 10),
            "density": density,
            "grid_x": random.randint(5, grid_size - 5),
            "grid_y": random.randint(5, grid_size - 5),
            "width": random.randint(8, 18),
            "height": random.randint(6, 14),
            "health_score": random.randint(70, 98),
            "economy_level": economy,
            "zoning": _get_zoning(dtype),
        }
        districts.append(district)
    return districts


def _get_zoning(dtype: str) -> dict:
    """Return zoning parameters for a district type."""
    z = {
        "residential": {"max_height": 12, "green_ratio": 0.25, "road_width": "narrow"},
        "commercial": {"max_height": 60, "green_ratio": 0.10, "road_width": "wide"},
        "industrial": {"max_height": 25, "green_ratio": 0.05, "road_width": "wide"},
        "civic": {"max_height": 20, "green_ratio": 0.20, "road_width": "medium"},
        "park": {"max_height": 4, "green_ratio": 0.90, "road_width": "narrow"},
    }
    return z.get(dtype, {"max_height": 15, "green_ratio": 0.15, "road_width": "medium"})


def _generate_road_network(districts: list, grid_size: int, transport_model: str) -> tuple:
    """Use NetworkX to generate a grid-based road network."""
    G = nx.grid_2d_graph(grid_size // 2, grid_size // 2)

    # Add district connections
    for d in districts:
        node = (d["grid_x"] // 2, d["grid_y"] // 2)
        if node not in G:
            G.add_node(node)

    roads = []
    for (u, v) in G.edges():
        road_type = "arterial" if random.random() > 0.7 else "local"
        if transport_model in ["multi", "public_transit"]:
            has_bus = random.random() > 0.5
        else:
            has_bus = False
        roads.append({
            "from": u,
            "to": v,
            "type": road_type,
            "lanes": 4 if road_type == "arterial" else 2,
            "has_bus_lane": has_bus,
            "speed_limit_kmh": 60 if road_type == "arterial" else 30,
        })

    # Compute shortest paths between districts for transport routing
    try:
        avg_path = nx.average_shortest_path_length(G)
    except Exception:
        avg_path = 0

    return G, roads


def _generate_buildings(districts: list, terrain: list, density: str) -> dict:
    """Generate building counts and types per district."""
    total = 0
    breakdown = {"residential": 0, "commercial": 0, "civic": 0, "industrial": 0}
    for d in districts:
        count = int(d["area_km2"] * {
            "low": 15, "medium": 50, "high": 120, "ultra": 300
        }.get(density, 50))
        total += count
        if d["type"] in breakdown:
            breakdown[d["type"]] += count
        elif d["type"] == "residential":
            breakdown["residential"] += count
    return {"total": total, "breakdown": breakdown}


def _generate_utilities(districts: list, population: int, economy: str) -> dict:
    """Generate utility infrastructure for the city."""
    return {
        "power_plants": [
            {"type": "solar", "capacity_mw": int(population / 5000), "location": "north"},
            {"type": "wind", "capacity_mw": int(population / 8000), "location": "coastal"},
            {"type": "nuclear" if economy == "smart" else "coal", "capacity_mw": int(population / 3000), "location": "industrial"},
        ],
        "water_treatment_plants": max(2, population // 500_000),
        "hospitals": max(3, population // 200_000),
        "schools": max(10, population // 50_000),
        "fire_stations": max(5, population // 100_000),
        "police_stations": max(8, population // 80_000),
    }


def _generate_transport(districts: list, G, transport_model: str, population: int) -> dict:
    """Generate transport network (metro, bus, cycling)."""
    metro_lines = []
    if transport_model in ["multi", "public_transit", "green"]:
        line_count = max(2, len(districts) // 4)
        for i in range(line_count):
            metro_lines.append({
                "id": f"metro_{i + 1}",
                "name": f"Line {i + 1}",
                "stations": random.randint(8, 20),
                "length_km": random.randint(15, 50),
                "daily_ridership": random.randint(80_000, 400_000),
            })
    return {
        "metro_lines": metro_lines,
        "bus_routes": max(20, len(districts) * 3),
        "cycle_paths_km": int(population / 10000),
        "ev_charging_stations": int(population / 5000),
        "daily_trips": int(population * 2.4),
    }


def _compute_health(districts: list, utilities: dict, transport: dict, economy: str) -> int:
    """Compute overall city health score (0–100)."""
    base = np.mean([d["health_score"] for d in districts]) if districts else 70
    economy_bonus = {"developing": 0, "mixed": 5, "advanced": 10, "smart": 15}.get(economy, 5)
    metro_bonus = min(10, len(transport.get("metro_lines", [])) * 3)
    score = int(base + economy_bonus + metro_bonus)
    return min(100, max(0, score))
    

