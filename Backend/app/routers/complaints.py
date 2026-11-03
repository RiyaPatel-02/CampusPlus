import os
import uuid

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from .. import config
from ..database import get_db
from ..dependencies import require_admin, require_student
from ..models import Complaint
from ..schemas import ComplaintStatusUpdate

router = APIRouter(prefix="/api/complaints", tags=["Complaints"])
STATUSES = {"Pending", "In Progress", "Resolved", "Rejected"}
config.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


def to_dict(c: Complaint, admin_view: bool = False) -> dict:
    """Same shape the frontend (complaints.js) already uses."""
    d = {"id": c.complaint_code, "subject": c.subject, "category": c.category, "issue": c.issue or "",
         "location": c.location_name, "department": c.department or "", "description": c.description,
         "status": c.status, "date": c.created_at.date().isoformat() if c.created_at else "",
         "adminRemark": c.admin_remark or "",
         "image": f"/uploads/complaints/{os.path.basename(c.image_path)}" if c.image_path else ""}
    if admin_view:
        d["student"] = c.student.name
        d["prn"] = c.student.prn
    return d


@router.post("")
async def create_complaint(category: str = Form(...), issue: str = Form(""), subject: str = Form(...),
                           location: str = Form(...), department: str = Form(""),
                           description: str = Form(...), image: UploadFile | None = File(None),
                           current_user=Depends(require_student), db: Session = Depends(get_db)):
    description, subject, location = description.strip(), subject.strip(), location.strip()
    if not (category.strip() and subject and location and description):
        raise HTTPException(status_code=400, detail="Please fill in all required complaint details.")
    if len(description) > 300:
        raise HTTPException(status_code=400, detail="Description cannot exceed 300 characters.")

    image_path = None
    if image is not None and image.filename:
        if image.content_type not in {"image/jpeg", "image/png", "image/webp"}:
            raise HTTPException(status_code=400, detail="Only JPG, PNG and WEBP images are allowed.")
        content = await image.read()
        if len(content) > 5 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="Image size cannot exceed 5 MB.")
        ext = os.path.splitext(image.filename)[1].lower()
        if ext not in {".jpg", ".jpeg", ".png", ".webp"}:
            ext = ".jpg"
        image_path = str(config.UPLOAD_DIR / f"{uuid.uuid4().hex}{ext}")
        with open(image_path, "wb") as f:
            f.write(content)

    c = Complaint(student_id=current_user["id"], category=category.strip(), issue=issue.strip() or None,
                  subject=subject, location_name=location, department=department.strip() or None,
                  description=description, image_path=image_path)
    db.add(c)
    db.flush()
    c.complaint_code = f"CP{1000 + c.id}"
    db.commit()
    return {"message": "Complaint submitted successfully", "id": c.complaint_code, "status": c.status}


@router.get("/my")
def my_complaints(current_user=Depends(require_student), db: Session = Depends(get_db)):
    rows = (db.query(Complaint).filter(Complaint.student_id == current_user["id"])
              .order_by(Complaint.created_at.desc(), Complaint.id.desc()).all())
    return [to_dict(c) for c in rows]


@router.get("/admin/all")
def all_complaints(current_user=Depends(require_admin), db: Session = Depends(get_db)):
    rows = db.query(Complaint).order_by(Complaint.created_at.desc(), Complaint.id.desc()).all()
    return [to_dict(c, admin_view=True) for c in rows]


@router.put("/admin/{code}/status")
def update_status(code: str, data: ComplaintStatusUpdate, current_user=Depends(require_admin),
                  db: Session = Depends(get_db)):
    if data.status not in STATUSES:
        raise HTTPException(status_code=400, detail="Invalid complaint status.")
    c = db.query(Complaint).filter(Complaint.complaint_code == code).first()
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found.")
    c.status = data.status
    c.admin_remark = (data.admin_remark or "").strip() or None
    db.commit()
    return {"message": "Complaint status updated", "id": c.complaint_code, "status": c.status}


@router.get("/{code}")
def get_my_complaint(code: str, current_user=Depends(require_student), db: Session = Depends(get_db)):
    c = db.query(Complaint).filter(Complaint.complaint_code == code,
                                   Complaint.student_id == current_user["id"]).first()
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found.")
    return to_dict(c)
