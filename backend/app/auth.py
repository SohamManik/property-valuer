"""JWT authentication and password hashing helpers."""

from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.config import (
    DEFAULT_VALUER_EMAIL,
    DEFAULT_VALUER_NAME,
    DEFAULT_VALUER_PASSWORD,
    DEFAULT_VALUER_USERNAME,
    JWT_ALGORITHM,
    JWT_EXPIRE_MINUTES,
    SECRET_KEY,
)
from app.database import get_db
from app.models import User

bearer_scheme = HTTPBearer(auto_error=False)


def hash_password(password: str) -> str:
    """Hash a plain-text password using bcrypt."""
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def verify_password(plain_password: str, password_hash: str) -> bool:
    """Verify a plain-text password against a stored bcrypt hash."""
    try:
        return bcrypt.checkpw(plain_password.encode("utf-8"), password_hash.encode("utf-8"))
    except ValueError:
        return False


def create_access_token(user: User) -> str:
    """Create a signed JWT token containing the user's subject and username."""
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user.id),
        "username": user.username,
        "iat": now,
        "exp": now + timedelta(minutes=JWT_EXPIRE_MINUTES),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=JWT_ALGORITHM)


def authenticate_user(db: Session, identifier: str, password: str) -> User | None:
    """Look up user by username or email (case-insensitive) and verify password."""
    cleaned = identifier.strip().lower()
    if not cleaned:
        return None
    stmt = select(User).where(
        or_(
            func.lower(User.username) == cleaned,
            func.lower(User.email) == cleaned,
        )
    )
    user = db.scalars(stmt).first()
    if not user or not user.is_active:
        return None
    if not verify_password(password, user.password_hash):
        return None
    return user


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    """Validate Bearer JWT token and return the authenticated active User."""
    if not credentials or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[JWT_ALGORITHM])
        user_id = int(payload["sub"])
    except (jwt.PyJWTError, KeyError, ValueError) as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session token",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc

    user = db.get(User, user_id)
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account is inactive or no longer exists",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user


def ensure_default_user(db: Session) -> None:
    """Create the default firm valuer account on startup if no users exist."""
    count = db.scalar(select(func.count(User.id))) or 0
    if count > 0:
        return

    user = User(
        username=DEFAULT_VALUER_USERNAME,
        email=DEFAULT_VALUER_EMAIL,
        full_name=DEFAULT_VALUER_NAME,
        password_hash=hash_password(DEFAULT_VALUER_PASSWORD),
        is_active=True,
    )
    db.add(user)
    db.commit()
