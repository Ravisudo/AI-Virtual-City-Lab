import os
import json
import logging
import osmnx as ox

logger = logging.getLogger(__name__)

# Basic OSMnx configuration
ox.settings.use_cache = True
ox.settings.log_console = False

def import_real_city_task(task_id: str, city_name: str):
    """
    Background task to fetch a real city's road network using OSMnx.
    """
    # Import inside the function to avoid circular imports
    from api.routers.jobs import update_job
    
    try:
        update_job(task_id, state="PROCESSING", meta={"step": "Fetching boundary..."})
        logger.info(f"Starting import for real city: {city_name}")

        # 1. Fetch Boundary
        boundary_gdf = ox.geocode_to_gdf(city_name)
        if boundary_gdf.empty:
            raise ValueError(f"Could not find boundary for {city_name}")

        update_job(task_id, state="PROCESSING", meta={"step": "Fetching road network, this takes 30-90s..."})
        
        # 2. Fetch Road Network
        G = ox.graph_from_place(city_name, network_type="drive")

        update_job(task_id, state="PROCESSING", meta={"step": "Processing graph geometries"})
        
        # 3. Convert graph to GeoDataFrames
        nodes, edges = ox.graph_to_gdfs(G)

        # 4. Extract metrics
        num_nodes = len(nodes)
        num_edges = len(edges)
        logger.info(f"Successfully processed {city_name}. Nodes: {num_nodes}, Edges: {num_edges}")

        update_job(task_id, state="COMPLETED", result={
            "status": "completed",
            "city_name": city_name,
            "metrics": {
                "nodes": num_nodes,
                "edges": num_edges
            }
        })
    except Exception as e:
        logger.error(f"Error importing city {city_name}: {str(e)}")
        update_job(task_id, state="FAILED", error=str(e))
