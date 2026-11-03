import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from .database import get_db
from .models import Admin, Student
from .security import decode_access_token

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
                     db: Session = Depends(get_db)):
    error = HTTPException(status_code=401, detail="Your session has expired. Please log in again.")
    if credentials is None:
        raise error
    try:
        payload = decode_access_token(credentials.credentials)
        user_id = int(payload.get("sub"))
        role = payload.get("role")
    except (jwt.PyJWTError, TypeError, ValueError):
        raise error

    if role == "student":
        user = db.query(Student).filter(Student.id == user_id, Student.is_registered.is_(True)).first()
    elif role == "admin":
        user = db.query(Admin).filter(Admin.id == user_id).first()
    else:
        raise error
    if not user:
        raise error
    return {"id": user.id, "role": role, "user": user}


def require_student(current_user=Depends(get_current_user)):
    if current_user["role"] != "student":
        raise HTTPException(status_code=403, detail="Student access required")
    return current_user


def require_admin(current_user=Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user
