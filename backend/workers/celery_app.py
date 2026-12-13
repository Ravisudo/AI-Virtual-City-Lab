import os
from celery import Celery

# Use environment variables for flexibility in Docker vs. local
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")

celery_app = Celery(
    "citylab_worker",
    broker=REDIS_URL,
    backend=REDIS_URL,
    include=["workers.osm_worker"]
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
)
