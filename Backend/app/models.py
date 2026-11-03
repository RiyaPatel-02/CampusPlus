from sqlalchemy import (Boolean, Column, DateTime, Enum, ForeignKey, Integer,
                        String, UniqueConstraint)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from .database import Base


class Department(Base):
    __tablename__ = "departments"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False, unique=True)
    code = Column(String(20), nullable=False, unique=True)
    students = relationship("Student", back_populates="department")


class Student(Base):
    """Official college record. Filled by the college; completed by the student at registration."""
    __tablename__ = "students"
    id = Column(Integer, primary_key=True, index=True)
    prn = Column(String(50), nullable=False, unique=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), nullable=False, unique=True)
    mobile = Column(String(15), nullable=True)
    roll_number = Column(Integer, nullable=False)
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=False)
    year_of_study = Column(String(20), nullable=True)
    division = Column(String(5), nullable=True)
    password_hash = Column(String(255), nullable=True)
    is_registered = Column(Boolean, default=False, nullable=False)
    registered_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    department = relationship("Department", back_populates="students")
    complaints = relationship("Complaint", back_populates="student")


class OtpCode(Base):
    __tablename__ = "otp_codes"
    id = Column(Integer, primary_key=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False)
    purpose = Column(String(30), nullable=False)
    otp_hash = Column(String(128), nullable=False)
    expires_at = Column(DateTime, nullable=False)
    attempts = Column(Integer, default=0, nullable=False)
    is_used = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, nullable=False)


class Admin(Base):
    __tablename__ = "admins"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), nullable=False, unique=True)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, server_default=func.now())


class Location(Base):
    __tablename__ = "locations"
    __table_args__ = (UniqueConstraint("name", "location_type", name="uq_location"),)
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    location_type = Column(Enum("LAB", "CLASSROOM", "OTHER"), nullable=False)
    department = Column(String(60), nullable=True)
    building = Column(String(100), nullable=True)
    floor = Column(String(50), nullable=True)
    block = Column(String(50), nullable=True)
    description = Column(String(300), nullable=True)


class Complaint(Base):
    __tablename__ = "complaints"
    id = Column(Integer, primary_key=True, index=True)
    complaint_code = Column(String(20), unique=True, nullable=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    category = Column(String(100), nullable=False)
    issue = Column(String(150), nullable=True)
    subject = Column(String(200), nullable=False)
    location_name = Column(String(150), nullable=False)
    department = Column(String(60), nullable=True)
    description = Column(String(300), nullable=False)
    image_path = Column(String(255), nullable=True)
    status = Column(Enum("Pending", "In Progress", "Resolved", "Rejected"),
                    default="Pending", nullable=False)
    admin_remark = Column(String(500), nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    student = relationship("Student", back_populates="complaints")


class Announcement(Base):
    __tablename__ = "announcements"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    category = Column(Enum("important", "maintenance", "complaint-update"), nullable=False)
    description = Column(String(1000), nullable=False)
    created_by = Column(Integer, ForeignKey("admins.id"), nullable=False)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())


class SystemStatus(Base):
    __tablename__ = "system_status"
    id = Column(Integer, primary_key=True, index=True)
    service_name = Column(String(100), nullable=False, unique=True)
    status = Column(Enum("Operational", "Maintenance", "Unavailable"),
                    default="Operational", nullable=False)
    description = Column(String(300), nullable=True)
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
