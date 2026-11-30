"""
Demo-grade JWT auth for the JanSeva Voice backend.

IMPORTANT: this is DEMONSTRATION AUTH ONLY, not government identity.
- /auth/demo-login hands out a token for the role the caller asks for, so anyone
  who can reach the API can request an "officer" token. Its purpose is to show
  that officer endpoints are guarded on the SERVER, not to prove who someone is.
- Tokens are HS256 JWTs signed and VERIFIED with the Python standard library
  (no extra dependency). The signature and the expiry are always checked.
- The signing secret comes from the JWT_SECRET environment variable. If it is
  not set, a random secret is generated for this process, so there is no known
  default secret; tokens simply stop working when the server restarts.
"""
import base64
import hashlib
import hmac
import json
import os
import secrets
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer

JWT_SECRET = os.getenv("JWT_SECRET") or secrets.token_urlsafe(48)
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 8  # 8-hour demo session

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/demo-login", auto_error=False)

_HEADER = {"alg": "HS256", "typ": "JWT"}


def _b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def _unb64(text: str) -> bytes:
    return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))


def _sign(signing_input: str) -> str:
    return _b64(hmac.new(JWT_SECRET.encode(), signing_input.encode(), hashlib.sha256).digest())


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    payload = dict(data)
    expire = datetime.now(timezone.utc) + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    payload["exp"] = int(expire.timestamp())
    header = _b64(json.dumps(_HEADER, separators=(",", ":")).encode())
    body = _b64(json.dumps(payload, separators=(",", ":"), default=str).encode())
    signing_input = f"{header}.{body}"
    return f"{signing_input}.{_sign(signing_input)}"


def decode_access_token(token: str) -> Optional[dict]:
    """Return the payload only if the signature and expiry are valid, else None."""
    try:
        header_b64, body_b64, sig = token.split(".")
        if not hmac.compare_digest(_sign(f"{header_b64}.{body_b64}"), sig):
            return None
        if json.loads(_unb64(header_b64)).get("alg") != "HS256":
            return None
        payload = json.loads(_unb64(body_b64))
        if int(payload.get("exp", 0)) < int(datetime.now(timezone.utc).timestamp()):
            return None
        return payload
    except Exception:
        return None


def get_current_user(token: str = Depends(oauth2_scheme)) -> Optional[dict]:
    if not token:
        return None
    return decode_access_token(token)


def require_officer(current_user: Optional[dict] = Depends(get_current_user)):
    if not current_user or current_user.get("role") != "officer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Officer / Admin role required. Citizens cannot perform this action.",
        )
    return current_user
