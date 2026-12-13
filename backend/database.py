import os
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import declarative_base

# Use environment variable or default to the docker-compose setup
DATABASE_URL = os.getenv(
    "DATABASE_URL", 
    "postgresql+asyncpg://citylab:citylab_pass@localhost:5432/citylab"
)

# For running locally outside docker against the docker container port 5432
if "postgres" in DATABASE_URL and "localhost" not in DATABASE_URL:
    # If the default from docker-compose is used but we're running locally, replace host
    # Assuming FastAPI bounds to localhost:8000 and DB is exposed on 5432
    pass # we'll keep the connection string as-is from env. If running locally, you must specify DATABASE_URL='postgresql+asyncpg://citylab:citylab_pass@localhost:5432/citylab'

engine = create_async_engine(
    DATABASE_URL,
    echo=False,  # Set to true for debugging SQL queries
)

AsyncSessionLocal = async_sessionmaker(
    engine, expire_on_commit=False, class_=AsyncSession
)

Base = declarative_base()

async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()
