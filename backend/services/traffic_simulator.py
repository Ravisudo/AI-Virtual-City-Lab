import uuid
import random
import networkx as nx
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

def simulate_traffic(city_id: str, vehicle_count: int = 1000):
    """
    Simulates traffic flow across a given city's road network using NetworkX.
    Generates vehicle agents, routes them using shortest paths, and calculates
    congestion levels based on vehicle density per edge.
    """
    logger.info(f"Starting traffic simulation for city {city_id} with {vehicle_count} vehicles.")
    
    # 1. Load road network graph
    # In a real environment, we'd pull the NetworkX graph or edges from the database.
    # We will generate a mock graph here representing the city if real graph isn't loaded.
    G = nx.grid_2d_graph(10, 10)
    
    # Give all edges a 'length' attribute
    for u, v, d in G.edges(data=True):
        d['length'] = random.uniform(50.0, 500.0)
        d['vehicles'] = 0
        d['capacity'] = random.randint(10, 50)  # Max vehicles before heavy congestion
    
    nodes = list(G.nodes())
    
    # 2. Generate vehicle agents & 3. Assign nodes
    agents = []
    for i in range(vehicle_count):
        source = random.choice(nodes)
        target = random.choice(nodes)
        while target == source:
            target = random.choice(nodes)
        agents.append({"id": i, "source": source, "target": target})
        
    # 4. Compute routes & 5. Simulate vehicle movement
    for agent in agents:
        try:
            path = nx.shortest_path(G, agent["source"], agent["target"], weight="length")
            # For this static simulation, we assume vehicles occupy all edges on their path
            # at some point during the simulation window.
            for i in range(len(path) - 1):
                u, v = path[i], path[i+1]
                if G.has_edge(u, v):
                    G[u][v]['vehicles'] += 1
                elif G.has_edge(v, u):
                    G[v][u]['vehicles'] += 1 # undirected fallback
        except nx.NetworkXNoPath:
            pass

    # 6. Detect congestion & 7. Generate congestion score
    simulation_results = []
    for u, v, d in G.edges(data=True):
        v_count = d['vehicles']
        capacity = d['capacity']
        
        ratio = v_count / capacity if capacity > 0 else 0
        
        if ratio < 0.5:
            level = "Green"
        elif ratio < 1.0:
            level = "Yellow"
        else:
            level = "Red"
            
        simulation_results.append({
            "road_id": f"road_{u}_{v}",
            "from_node": str(u),
            "to_node": str(v),
            "vehicle_count": v_count,
            "congestion_level": level,
            "average_speed": max(5, int(50 * (1 - min(ratio, 0.9)))), # Speed drops as congestion goes up
            "length": d['length']
        })
        
    logger.info(f"Traffic simulation {city_id} complete. Analyzed {len(simulation_results)} road segments.")
    
    return {
        "city_id": city_id,
        "sim_id": str(uuid.uuid4()),
        "timestamp": datetime.utcnow().isoformat(),
        "total_vehicles": vehicle_count,
        "results": simulation_results
    }
