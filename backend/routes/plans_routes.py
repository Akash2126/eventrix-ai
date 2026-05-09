import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
import models
import schemas
from auth import require_auth, get_current_user
from ai_service import generate_event_plan

router = APIRouter(prefix="/plans", tags=["plans"])


@router.post("/generate", response_model=schemas.PlanResponse)
async def generate_plan(req: schemas.PlanRequest):
    """Generate an AI event plan using Gemini."""
    plan = await generate_event_plan(req)
    return plan


@router.post("/save", response_model=schemas.SavedPlanOut)
async def save_plan(
    data: schemas.SavePlanRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_auth),
):
    saved = models.SavedPlan(
        title=data.title,
        event_type_id=data.event_type_id,
        user_id=current_user.id,
        guests=data.guests,
        budget=data.budget,
        location=data.location,
        food_type=data.food_type,
        venue_type=data.venue_type,
        decoration=data.decoration,
        accommodation=data.accommodation,
        functions=json.dumps(data.functions),
        ai_plan=json.dumps(data.ai_plan),
    )
    db.add(saved)
    db.commit()
    db.refresh(saved)
    return saved


@router.get("/my", response_model=List[schemas.SavedPlanOut])
def get_my_plans(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_auth),
):
    return (
        db.query(models.SavedPlan)
        .filter(models.SavedPlan.user_id == current_user.id)
        .order_by(models.SavedPlan.created_at.desc())
        .all()
    )


@router.get("/{plan_id}", response_model=schemas.SavedPlanOut)
def get_plan(
    plan_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_auth),
):
    plan = db.query(models.SavedPlan).filter(
        models.SavedPlan.id == plan_id,
        models.SavedPlan.user_id == current_user.id,
    ).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    return plan


@router.delete("/{plan_id}")
def delete_plan(
    plan_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_auth),
):
    plan = db.query(models.SavedPlan).filter(
        models.SavedPlan.id == plan_id,
        models.SavedPlan.user_id == current_user.id,
    ).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    db.delete(plan)
    db.commit()
    return {"message": "Plan deleted successfully"}
