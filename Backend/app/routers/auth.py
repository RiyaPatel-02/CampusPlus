import re

from email_validator import EmailNotValidError, validate_email
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy import func
from sqlalchemy.orm import Session

from .. import config
from ..database import get_db
from ..id_card import MAX_IMAGE_BYTES, verify_prn_on_id_card
from ..dependencies import get_current_user
from ..models import Admin, Department, Student
from ..otp_service import check_otp, issue_otp
from ..schemas import ChangePassword, ForgotReset, ForgotSend, LoginRequest, OtpSend, OtpVerify
from ..security import create_access_token, hash_password, utcnow, verify_password

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


def mask_email(email: str) -> str:
    name, _, domain = email.partition("@")
    return (name[:2] + "*" * max(len(name) - 2, 1)) + "@" + domain


def clean_text(value: str) -> str:
    return " ".join((value or "").split())


@router.post("/register")
def register_student(full_name: str = Form(...), email: str = Form(...), mobile: str = Form(""),
                     prn: str = Form(...), department: str = Form(...), year: str = Form(""),
                     division: str = Form(""), roll_number: int = Form(...), password: str = Form(...),
                     id_card: UploadFile = File(...), db: Session = Depends(get_db)):
    """Open registration: the PRN printed on the ID card must match the PRN typed in the form.
    No student list is needed in the database."""
    full_name, prn = clean_text(full_name), prn.strip()
    mobile, year, division = mobile.strip(), year.strip(), division.strip()

    try:
        email = validate_email(email.strip(), check_deliverability=False).normalized.lower()
    except EmailNotValidError:
        raise HTTPException(status_code=400, detail="Enter a valid email address.")
    if config.ALLOWED_EMAIL_DOMAIN and not email.endswith("@" + config.ALLOWED_EMAIL_DOMAIN):
        raise HTTPException(status_code=400,
                            detail=f"Please use your college email (@{config.ALLOWED_EMAIL_DOMAIN}).")
    if len(full_name) < 2:
        raise HTTPException(status_code=400, detail="Enter your full name.")
    if not re.fullmatch(r"[A-Za-z0-9\-/]{6,30}", prn):
        raise HTTPException(status_code=400, detail="Enter a valid PRN (6-30 letters or digits).")
    if mobile and not re.fullmatch(r"\d{10}", mobile):
        raise HTTPException(status_code=400, detail="Enter a valid 10-digit mobile number.")
    if len(password) < 8 or len(password) > 72:
        raise HTTPException(status_code=400, detail="Password must be 8 to 72 characters.")
    if not 1 <= roll_number <= 9999:
        raise HTTPException(status_code=400, detail="Enter a valid roll number.")
    dept = db.query(Department).filter(func.lower(Department.code) == department.strip().lower()).first()
    if not dept:
        raise HTTPException(status_code=400, detail="Please select a valid department.")
    if id_card.content_type not in {"image/jpeg", "image/png", "image/webp"}:
        raise HTTPException(status_code=400, detail="ID card must be a JPG, PNG or WEBP image.")

    existing = db.query(Student).filter(Student.prn == prn).first()
    if existing and existing.is_registered:
        raise HTTPException(status_code=409, detail="This PRN is already registered. Please log in.")
    owner = db.query(Student).filter(Student.email == email).first()
    if owner and (not existing or owner.id != existing.id):
        if owner.is_registered:
            raise HTTPException(status_code=409, detail="This email is already registered. Please log in.")
        db.delete(owner)                       # abandoned, unfinished registration
        db.flush()

    # The check that matters: PRN on the ID card == PRN typed in the form
    verify_prn_on_id_card(id_card.file.read(MAX_IMAGE_BYTES + 1), prn)

    student = existing or Student(prn=prn)
    student.name, student.email, student.mobile = full_name, email, mobile or None
    student.roll_number, student.department_id = roll_number, dept.id
    student.year_of_study, student.division = year or None, division or None
    student.password_hash = hash_password(password)      # activated only after the email OTP
    student.is_registered = False
    db.add(student)
    db.commit()
    return {"message": "ID card verified. Continue to OTP verification.", "name": student.name,
            "department": dept.name}


@router.post("/verify-student")
def verify_student(data: OtpSend, db: Session = Depends(get_db)):
    """Confirms that this PRN + email completed the ID-card step and is waiting for the OTP."""
    student = db.query(Student).filter(Student.prn == data.prn.strip()).first()
    if not student or student.email.lower() != data.email.lower() or not student.password_hash:
        raise HTTPException(status_code=404, detail="Registration details not found. Please register again.")
    if student.is_registered:
        raise HTTPException(status_code=409, detail="This student is already registered. Please log in.")
    return {"verified": True, "name": student.name, "prn": student.prn,
            "department": student.department.name, "email_masked": mask_email(student.email)}


@router.post("/send-otp")
def send_registration_otp(data: OtpSend, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.prn == data.prn.strip()).first()
    if not student or student.email.lower() != data.email.lower():
        raise HTTPException(status_code=404, detail="Student record not found.")
    if student.is_registered:
        raise HTTPException(status_code=409, detail="This student is already registered. Please log in.")
    if not student.password_hash:
        raise HTTPException(status_code=400, detail="Please complete the registration form first.")
    issue_otp(db, student, "registration", "account verification")
    return {"message": "OTP sent to your college email.", "email_masked": mask_email(student.email)}


@router.post("/verify-otp")
def verify_registration_otp(data: OtpVerify, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.prn == data.prn.strip()).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student record not found.")
    if student.is_registered:
        raise HTTPException(status_code=409, detail="This student is already registered. Please log in.")
    check_otp(db, student, "registration", data.otp)
    student.is_registered = True
    student.registered_at = utcnow()
    db.commit()
    return {"message": "Account verified successfully. You can now log in."}


@router.post("/login")
def login(data: LoginRequest, db: Session = Depends(get_db)):
    role = data.role.lower()
    email = data.email.lower()
    if role == "student":
        user = db.query(Student).filter(Student.email == email).first()
        if user and not user.is_registered and user.password_hash:
            raise HTTPException(status_code=403, detail="Please complete OTP verification before logging in.")
        if not user or not user.is_registered or not verify_password(data.password, user.password_hash):
            raise HTTPException(status_code=401, detail="Invalid student email or password.")
    elif role == "admin":
        user = db.query(Admin).filter(Admin.email == email).first()
        if not user or not verify_password(data.password, user.password_hash):
            raise HTTPException(status_code=401, detail="Invalid admin email or password.")
    else:
        raise HTTPException(status_code=400, detail="Invalid login role.")
    return {"access_token": create_access_token(user.id, role), "token_type": "bearer",
            "role": role, "name": user.name}


@router.get("/me")
def me(current_user=Depends(get_current_user)):
    u = current_user["user"]
    return {"role": current_user["role"], "name": u.name, "email": u.email}


@router.post("/change-password")
def change_password(data: ChangePassword, current_user=Depends(get_current_user),
                    db: Session = Depends(get_db)):
    u = current_user["user"]
    if not verify_password(data.current_password, u.password_hash):
        raise HTTPException(status_code=400, detail="Current password is incorrect.")
    if data.current_password == data.new_password:
        raise HTTPException(status_code=400, detail="New password must be different from the current one.")
    u.password_hash = hash_password(data.new_password)
    db.commit()
    return {"message": "Password changed successfully."}


# ---------------- Forgot password (students, OTP by e-mail) ----------------
@router.post("/forgot-password/send")
def forgot_send(data: ForgotSend, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.email == data.email.lower(),
                                       Student.is_registered.is_(True)).first()
    if student:                       # same reply either way, so e-mails cannot be guessed
        issue_otp(db, student, "password_reset", "password reset")
    return {"message": "If this email is registered, an OTP has been sent."}


@router.post("/forgot-password/reset")
def forgot_reset(data: ForgotReset, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.email == data.email.lower(),
                                       Student.is_registered.is_(True)).first()
    if not student:
        raise HTTPException(status_code=400, detail="Invalid email or OTP.")
    check_otp(db, student, "password_reset", data.otp)
    student.password_hash = hash_password(data.new_password)
    db.commit()
    return {"message": "Password reset successful. You can now log in."}
