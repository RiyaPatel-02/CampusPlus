from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..dependencies import get_current_user, require_admin
from ..models import Location
from ..schemas import LocationIn

router = APIRouter(prefix="/api/directory", tags=["Campus Directory"])
TYPES = {"LAB", "CLASSROOM", "OTHER"}


def to_dict(l: Location) -> dict:
    return {"id": l.id, "name": l.name, "type": l.location_type, "department": l.department or "",
            "building": l.building or "", "floor": l.floor or "", "block": l.block or "",
            "description": l.description or ""}


def clean(data: LocationIn) -> dict:
    if data.location_type not in TYPES:
        raise HTTPException(status_code=400, detail="Location type must be LAB, CLASSROOM or OTHER.")
    return {"name": data.name.strip(), "location_type": data.location_type,
            "department": (data.department or "").strip() or None,
            "building": (data.building or "").strip() or None,
            "floor": (data.floor or "").strip() or None,
            "block": (data.block or "").strip() or None,
            "description": (data.description or "").strip() or None}


@router.get("")
def list_locations(current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.query(Location).order_by(Location.location_type, Location.name).all()
    return [to_dict(l) for l in rows]


@router.post("")
def create_location(data: LocationIn, current_user=Depends(require_admin), db: Session = Depends(get_db)):
    values = clean(data)
    if db.query(Location).filter(Location.name == values["name"],
                                 Location.location_type == values["location_type"]).first():
        raise HTTPException(status_code=409, detail="This location already exists.")
    l = Location(**values)
    db.add(l)
    db.commit()
    db.refresh(l)
    return {"message": "Location added successfully", "id": l.id}


@router.put("/{location_id}")
def update_location(location_id: int, data: LocationIn, current_user=Depends(require_admin),
                    db: Session = Depends(get_db)):
    l = db.query(Location).filter(Location.id == location_id).first()
    if not l:
        raise HTTPException(status_code=404, detail="Location not found.")
    for key, value in clean(data).items():
        setattr(l, key, value)
    db.commit()
    return {"message": "Location updated successfully"}


@router.delete("/{location_id}")
def delete_location(location_id: int, current_user=Depends(require_admin), db: Session = Depends(get_db)):
    l = db.query(Location).filter(Location.id == location_id).first()
    if not l:
        raise HTTPException(status_code=404, detail="Location not found.")
    db.delete(l)
    db.commit()
    return {"message": "Location deleted successfully"}
