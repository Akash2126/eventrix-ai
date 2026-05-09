from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from database import get_db
import models
import schemas

router = APIRouter(prefix="/events", tags=["events"])


@router.get("/", response_model=List[schemas.EventTypeOut])
def list_events(db: Session = Depends(get_db)):
    return db.query(models.EventType).all()


@router.get("/{slug}", response_model=schemas.EventTypeOut)
def get_event(slug: str, db: Session = Depends(get_db)):
    from fastapi import HTTPException
    event = db.query(models.EventType).filter(models.EventType.slug == slug).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event type not found")
    return event
