from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, text
from sqlalchemy.orm import Session

from ..database import get_db
from ..dependencies import require_admin
from ..models import Announcement, Complaint, Location, Student, SystemStatus
from ..schemas import SystemStatusUpdate

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.get("/system-status")
def system_status(current_user=Depends(require_admin), db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        database_ok = True
    except Exception:
        database_ok = False
    items = db.query(SystemStatus).order_by(SystemStatus.id).all()
    count = lambda col: db.query(func.count(col)).scalar() or 0
    return {"database": "Operational" if database_ok else "Unavailable",
            "services": [{"id": i.id, "name": i.service_name, "status": i.status,
                          "description": i.description or "",
                          "updated_at": i.updated_at.strftime("%d %b %Y, %I:%M %p") if i.updated_at else ""}
                         for i in items],
            "totals": {"students_registered": db.query(func.count(Student.id)).filter(Student.is_registered.is_(True)).scalar() or 0,
                       "student_records": count(Student.id), "complaints": count(Complaint.id),
                       "announcements": count(Announcement.id), "locations": count(Location.id)}}


@router.put("/system-status/{status_id}")
def update_system_status(status_id: int, data: SystemStatusUpdate, current_user=Depends(require_admin),
                         db: Session = Depends(get_db)):
    if data.status not in {"Operational", "Maintenance", "Unavailable"}:
        raise HTTPException(status_code=400, detail="Invalid system status.")
    item = db.query(SystemStatus).filter(SystemStatus.id == status_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Service not found.")
    item.status = data.status
    item.description = (data.description or "").strip() or None
    db.commit()
    return {"message": "System status updated successfully"}
