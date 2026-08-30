from pydantic import BaseModel
from typing import Optional


class RegisterRequest(BaseModel):

    full_name: str
    username: str
    role: str
    gmail: str
    password: str


class LoginRequest(BaseModel):

    identifier: str
    role: str
    password: str


class TokenResponse(BaseModel):

    access_token: str
    role: str


class AdminUserRequest(BaseModel):

    full_name: str
    username: str
    role: str
    gmail: str
    password: str


class SubjectRequest(BaseModel):

    name: str
    code: Optional[str] = ""
    units: int = 0
    enabled: bool = True


class SyllabusRequest(BaseModel):

    subject: str
    title: str
    description: Optional[str] = ""
