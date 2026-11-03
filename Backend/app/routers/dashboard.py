from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from ..database import get_db
from ..dependencies import require_admin, require_student
from ..models import Announcement, Complaint, Student, SystemStatus
from .announcements import to_dict as announcement_dict

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


def counts(db: Session, student_id: int | None = None) -> dict:
    q = db.query(Complaint.status, func.count(Complaint.id))
    if student_id is not None:
        q = q.filter(Complaint.student_id == student_id)
    rows = dict(q.group_by(Complaint.status).all())
    return {"total": sum(rows.values()), "pending": rows.get("Pending", 0),
            "in_progress": rows.get("In Progress", 0), "resolved": rows.get("Resolved", 0),
            "rejected": rows.get("Rejected", 0)}


@router.get("/student")
def student_dashboard(current_user=Depends(require_student), db: Session = Depends(get_db)):
    s = current_user["user"]
    recent = (db.query(Complaint).filter(Complaint.student_id == s.id)
                .order_by(Complaint.created_at.desc(), Complaint.id.desc()).limit(3).all())
    latest = db.query(Announcement).order_by(Announcement.created_at.desc(), Announcement.id.desc()).limit(3).all()
    return {"name": s.name, "stats": counts(db, s.id),
            "recent_complaints": [{"id": c.complaint_code, "subject": c.subject, "location": c.location_name,
                                   "status": c.status} for c in recent],
            "announcements": [announcement_dict(a) for a in latest]}


@router.get("/admin")
def admin_dashboard(current_user=Depends(require_admin), db: Session = Depends(get_db)):
    recent = db.query(Complaint).order_by(Complaint.created_at.desc(), Complaint.id.desc()).limit(4).all()
    services = db.query(SystemStatus).order_by(SystemStatus.id).all()
    return {"name": current_user["user"].name, "stats": counts(db),
            "recent_complaints": [{"id": c.complaint_code, "subject": c.subject, "location": c.location_name,
                                   "student": c.student.name, "status": c.status} for c in recent],
            "services": [{"name": x.service_name, "status": x.status} for x in services]}
