from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from passlib.context import CryptContext
from jose import jwt, JWTError
from datetime import datetime, timedelta
import os

router = APIRouter()
security = HTTPBearer()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

SECRET_KEY = os.getenv("JWT_SECRET", "ai-city-lab-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours


class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    role: str = "user"


class LoginRequest(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    to_encode["exp"] = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


@router.post("/register", response_model=TokenResponse)
async def register(req: RegisterRequest):
    """Register a new user account."""
    hashed_password = pwd_context.hash(req.password)
    # In production: save to PostgreSQL
    user = {
        "id": "usr_001",
        "name": req.name,
        "email": req.email,
        "role": req.role,
        "plan": "Free",
        "created_at": datetime.utcnow().isoformat(),
    }
    token = create_access_token({"sub": req.email, "role": req.role, "name": req.name})
    return TokenResponse(access_token=token, user=user)


@router.post("/login", response_model=TokenResponse)
async def login(req: LoginRequest):
    """Authenticate and return a JWT token."""
    # In production: verify against PostgreSQL
    if not req.email or not req.password:
        raise HTTPException(status_code=400, detail="Email and password required")
    user = {
        "id": "usr_001",
        "name": "Alex Chen",
        "email": req.email,
        "role": "researcher",
        "plan": "Researcher Pro",
    }
    token = create_access_token({"sub": req.email, "role": "researcher", "name": "Alex Chen"})
    return TokenResponse(access_token=token, user=user)


@router.get("/me")
async def get_me(payload: dict = Depends(verify_token)):
    """Get the current authenticated user."""
    return {
        "email": payload.get("sub"),
        "role": payload.get("role"),
        "name": payload.get("name"),
    }


@router.post("/refresh")
async def refresh_token(payload: dict = Depends(verify_token)):
    """Refresh the access token."""
    new_token = create_access_token({"sub": payload["sub"], "role": payload["role"], "name": payload["name"]})
    return {"access_token": new_token, "token_type": "bearer"}
