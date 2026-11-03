from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from ..database import get_db
from ..dependencies import require_admin, require_student
from ..models import Announcement, Complaint, Student
from ..schemas import ProfileUpdate

router = APIRouter(prefix="/api", tags=["Profile"])


@router.get("/student/profile")
def student_profile(current_user=Depends(require_student), db: Session = Depends(get_db)):
    s = current_user["user"]
    rows = dict(db.query(Complaint.status, func.count(Complaint.id))
                  .filter(Complaint.student_id == s.id).group_by(Complaint.status).all())
    return {"name": s.name, "prn": s.prn, "email": s.email, "mobile": s.mobile,
            "roll_number": s.roll_number, "department": s.department.name,
            "department_code": s.department.code, "year": s.year_of_study,
            "division": s.division,
            "registered_on": s.registered_at.date().isoformat() if s.registered_at else None,
            "complaints": {"total": sum(rows.values()), "pending": rows.get("Pending", 0),
                           "in_progress": rows.get("In Progress", 0),
                           "resolved": rows.get("Resolved", 0), "rejected": rows.get("Rejected", 0)}}


@router.put("/student/profile")
def update_student_profile(data: ProfileUpdate, current_user=Depends(require_student),
                           db: Session = Depends(get_db)):
    s = current_user["user"]
    if data.mobile is not None:
        mobile = data.mobile.strip()
        if mobile and (not mobile.isdigit() or len(mobile) != 10):
            raise HTTPException(status_code=400, detail="Enter a valid 10-digit mobile number.")
        s.mobile = mobile or None
    db.commit()
    return {"message": "Profile updated successfully."}


@router.get("/admin/profile")
def admin_profile(current_user=Depends(require_admin), db: Session = Depends(get_db)):
    a = current_user["user"]
    return {"name": a.name, "email": a.email, "role": "Administrator",
            "since": a.created_at.date().isoformat() if a.created_at else None,
            "announcements_posted": db.query(func.count(Announcement.id))
                                       .filter(Announcement.created_by == a.id).scalar() or 0,
            "students_registered": db.query(func.count(Student.id))
                                     .filter(Student.is_registered.is_(True)).scalar() or 0}


@router.put("/admin/profile")
def update_admin_profile(data: ProfileUpdate, current_user=Depends(require_admin),
                         db: Session = Depends(get_db)):
    if data.name:
        current_user["user"].name = data.name.strip()
        db.commit()
    return {"message": "Profile updated successfully."}
