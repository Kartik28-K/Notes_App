import os
from datetime import datetime, timedelta
from fastapi import APIRouter, HTTPException, Depends, Header
from pydantic import BaseModel
from google.oauth2 import id_token
from google.auth.transport import requests
from jose import jwt, JWTError
from database import users_collection

auth_router = APIRouter(prefix="/auth", tags=["Auth"])

GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
JWT_SECRET = os.getenv("JWT_SECRET_KEY", "change-this-in-production")
ALGORITHM = "HS256"

class GoogleTokenPayload(BaseModel):
    credential: str

def create_access_token(user_id: str, email: str):
    expire = datetime.utcnow() + timedelta(days=7)
    payload = {"sub": user_id, "email": email, "exp": expire}
    return jwt.encode(payload, JWT_SECRET, algorithm=ALGORITHM)

@auth_router.post("/google")
def google_login(data: GoogleTokenPayload):
    try:
        # Verify the token came directly from Google
        idinfo = id_token.verify_oauth2_token(
            data.credential,
            requests.Request(),
            GOOGLE_CLIENT_ID
        )
    except ValueError:
        raise HTTPException(status_code=401, detail="Invalid Google token")

    google_id = idinfo["sub"]
    email = idinfo.get("email")
    name = idinfo.get("name", "")
    picture = idinfo.get("picture", "")

    # Find existing user or create a new one
    user = users_collection.find_one({"google_id": google_id})
    if not user:
        new_user = {
            "google_id": google_id,
            "email": email,
            "name": name,
            "picture": picture,
            "created_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        }
        result = users_collection.insert_one(new_user)
        user_id = str(result.inserted_id)
    else:
        user_id = str(user["_id"])

    token = create_access_token(user_id, email)
    return {
        "access_token": token,
        "user": {"id": user_id, "email": email, "name": name, "picture": picture},
    }

def get_current_user(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = authorization.split(" ")[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[ALGORITHM])
        return payload["sub"]  # returns user_id
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")