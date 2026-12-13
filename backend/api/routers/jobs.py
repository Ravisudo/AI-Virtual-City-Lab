from fastapi import APIRouter
from typing import Dict, Any, Optional

router = APIRouter()

# In-memory store for background tasks
job_store: Dict[str, Any] = {}

def update_job(task_id: str, state: str, meta: Optional[dict] = None, result: Optional[dict] = None, error: Optional[str] = None):
    if task_id not in job_store:
        job_store[task_id] = {}
        
    job_store[task_id].update({
        "task_id": task_id,
        "status": state.lower(),
    })
    if meta:
        job_store[task_id]["meta"] = meta
    if result:
        job_store[task_id]["result"] = result
    if error:
        job_store[task_id]["error"] = error


@router.get("/{task_id}")
async def get_job_status(task_id: str):
    """
    Polling endpoint for in-memory task status.
    Returns: PENDING, PROCESSING, COMPLETED, FAILED.
    """
    if task_id not in job_store:
        return {"task_id": task_id, "status": "pending"}
        
    return job_store[task_id]
