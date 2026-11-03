from typing import Optional
from pydantic import BaseModel, EmailStr, Field


class StudentCheck(BaseModel):
    prn: str = Field(min_length=1, max_length=50)
    email: EmailStr
    roll_number: int = Field(ge=1, le=9999)
    department: str = Field(min_length=1, max_length=20)      # department code, e.g. CSE-DS


class StudentRegister(StudentCheck):
    mobile: Optional[str] = Field(default=None, max_length=15)
    year: Optional[str] = Field(default=None, max_length=20)
    division: Optional[str] = Field(default=None, max_length=5)
    password: str = Field(min_length=6, max_length=72)


class OtpSend(BaseModel):
    prn: str
    email: EmailStr


class OtpVerify(BaseModel):
    prn: str
    otp: str = Field(min_length=6, max_length=6)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=72)
    role: str


class ForgotSend(BaseModel):
    email: EmailStr


class ForgotReset(BaseModel):
    email: EmailStr
    otp: str = Field(min_length=6, max_length=6)
    new_password: str = Field(min_length=6, max_length=72)


class ChangePassword(BaseModel):
    current_password: str
    new_password: str = Field(min_length=6, max_length=72)


class ProfileUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=100)
    mobile: Optional[str] = Field(default=None, max_length=15)


class ComplaintStatusUpdate(BaseModel):
    status: str
    admin_remark: Optional[str] = Field(default=None, max_length=500)


class AnnouncementIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    category: str
    description: str = Field(min_length=1, max_length=1000)


class LocationIn(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    location_type: str
    department: Optional[str] = Field(default=None, max_length=60)
    building: Optional[str] = Field(default=None, max_length=100)
    floor: Optional[str] = Field(default=None, max_length=50)
    block: Optional[str] = Field(default=None, max_length=50)
    description: Optional[str] = Field(default=None, max_length=300)


class SystemStatusUpdate(BaseModel):
    status: str
    description: Optional[str] = Field(default=None, max_length=300)
