from sqlalchemy import Column, Integer, String, Float, DateTime, MetaData
from sqlalchemy.sql import func
from geoalchemy2 import Geometry
from .database import Base

class CityModel(Base):
    __tablename__ = "cities"

    id = Column(String, primary_key=True, index=True) # E.g., 'delhi', 'new-york'
    name = Column(String, nullable=False)
    population = Column(String, nullable=True) # e.g. "4.2M" or int
    area = Column(String, nullable=True)
    status = Column(String, default="Running")
    health = Column(Integer, default=100)
    districts_count = Column(Integer, default=0)

    # Core geospatial properties to store the city bounds
    # Using EPSG:4326 (standard WGS84 lat/lon)
    center_pt = Column(Geometry(geometry_type="POINT", srid=4326), nullable=True)
    bounds = Column(Geometry(geometry_type="POLYGON", srid=4326), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class AgentModel(Base):
    __tablename__ = "agents"

    id = Column(Integer, primary_key=True, index=True)
    city_id = Column(String, index=True)
    agent_type = Column(String) # 'car', 'pedestrian', etc.
    
    # Current location
    location = Column(Geometry(geometry_type="POINT", srid=4326))
    
    # Destination
    destination = Column(Geometry(geometry_type="POINT", srid=4326), nullable=True)
