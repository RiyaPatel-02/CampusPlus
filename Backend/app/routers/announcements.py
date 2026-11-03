from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..dependencies import get_current_user, require_admin
from ..models import Announcement
from ..schemas import AnnouncementIn

router = APIRouter(prefix="/api/announcements", tags=["Announcements"])
CATEGORIES = {"important", "maintenance", "complaint-update"}


def to_dict(a: Announcement) -> dict:
    return {"id": a.id, "title": a.title, "category": a.category, "description": a.description,
            "date": a.created_at.date().isoformat() if a.created_at else ""}


@router.get("")
def list_announcements(current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.query(Announcement).order_by(Announcement.created_at.desc(), Announcement.id.desc()).all()
    return [to_dict(a) for a in rows]


@router.post("")
def create_announcement(data: AnnouncementIn, current_user=Depends(require_admin),
                        db: Session = Depends(get_db)):
    if data.category not in CATEGORIES:
        raise HTTPException(status_code=400, detail="Invalid announcement category.")
    a = Announcement(title=data.title.strip(), category=data.category,
                     description=data.description.strip(), created_by=current_user["id"])
    db.add(a)
    db.commit()
    db.refresh(a)
    return {"message": "Announcement created successfully", "id": a.id}


@router.put("/{announcement_id}")
def update_announcement(announcement_id: int, data: AnnouncementIn,
                        current_user=Depends(require_admin), db: Session = Depends(get_db)):
    a = db.query(Announcement).filter(Announcement.id == announcement_id).first()
    if not a:
        raise HTTPException(status_code=404, detail="Announcement not found.")
    if data.category not in CATEGORIES:
        raise HTTPException(status_code=400, detail="Invalid announcement category.")
    a.title, a.category, a.description = data.title.strip(), data.category, data.description.strip()
    db.commit()
    return {"message": "Announcement updated successfully"}


@router.delete("/{announcement_id}")
def delete_announcement(announcement_id: int, current_user=Depends(require_admin),
                        db: Session = Depends(get_db)):
    a = db.query(Announcement).filter(Announcement.id == announcement_id).first()
    if not a:
        raise HTTPException(status_code=404, detail="Announcement not found.")
    db.delete(a)
    db.commit()
    return {"message": "Announcement deleted successfully"}
