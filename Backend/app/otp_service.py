import hmac
import secrets
from datetime import timedelta

from fastapi import HTTPException
from sqlalchemy.orm import Session

from . import config
from .emailer import send_otp_email
from .models import OtpCode, Student
from .security import hash_otp, utcnow


def issue_otp(db: Session, student: Student, purpose: str, purpose_text: str) -> None:
    """Generate a 6-digit OTP, store only its hash, and e-mail it."""
    now = utcnow()
    last = (db.query(OtpCode)
              .filter(OtpCode.student_id == student.id, OtpCode.purpose == purpose)
              .order_by(OtpCode.id.desc()).first())
    if last and (now - last.created_at).total_seconds() < config.OTP_RESEND_SECONDS:
        wait = config.OTP_RESEND_SECONDS - int((now - last.created_at).total_seconds())
        raise HTTPException(status_code=429, detail=f"Please wait {wait} seconds before requesting a new OTP.")

    # invalidate older codes
    db.query(OtpCode).filter(OtpCode.student_id == student.id, OtpCode.purpose == purpose,
                             OtpCode.is_used.is_(False)).update({"is_used": True})
    otp = f"{secrets.randbelow(1_000_000):06d}"
    db.add(OtpCode(student_id=student.id, purpose=purpose, otp_hash=hash_otp(otp),
                   expires_at=now + timedelta(minutes=config.OTP_EXPIRY_MINUTES), created_at=now))
    db.commit()
    try:
        send_otp_email(student.email, student.name, otp, purpose_text)
    except Exception as exc:                      # e-mail server problem
        print("OTP e-mail failed:", exc)
        raise HTTPException(status_code=503, detail="Could not send the OTP e-mail. Please try again later.")


def check_otp(db: Session, student: Student, purpose: str, otp: str) -> None:
    """Raises HTTPException unless the OTP is valid. Marks it used on success."""
    record = (db.query(OtpCode)
                .filter(OtpCode.student_id == student.id, OtpCode.purpose == purpose,
                        OtpCode.is_used.is_(False))
                .order_by(OtpCode.id.desc()).first())
    if not record:
        raise HTTPException(status_code=400, detail="No active OTP. Please request a new one.")
    if record.expires_at < utcnow():
        record.is_used = True
        db.commit()
        raise HTTPException(status_code=400, detail="OTP has expired. Please request a new one.")
    if record.attempts >= config.OTP_MAX_ATTEMPTS:
        record.is_used = True
        db.commit()
        raise HTTPException(status_code=429, detail="Too many wrong attempts. Please request a new OTP.")
    if not hmac.compare_digest(record.otp_hash, hash_otp(otp)):
        record.attempts += 1
        db.commit()
        left = config.OTP_MAX_ATTEMPTS - record.attempts
        raise HTTPException(status_code=400, detail=f"Incorrect OTP. {left} attempt(s) left.")
    record.is_used = True
    db.commit()
