import json
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Any

from database import get_db
import models
from auth import require_auth
from pdf_service import generate_pdf

router = APIRouter(prefix="/pdf", tags=["pdf"])


class PDFRequest(BaseModel):
    plan: Any
    meta: Any


@router.post("/generate")
async def export_pdf(
    data: PDFRequest,
    current_user: models.User = Depends(require_auth),
):
    """Generate and return a PDF of the event plan."""
    try:
        pdf_bytes = generate_pdf(data.plan, data.meta)
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": 'attachment; filename="eventrix_plan.pdf"',
                "Content-Length": str(len(pdf_bytes)),
            },
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {str(e)}")


@router.get("/saved/{plan_id}")
async def export_saved_plan_pdf(
    plan_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_auth),
):
    """Export a previously saved plan as PDF."""
    saved = db.query(models.SavedPlan).filter(
        models.SavedPlan.id == plan_id,
        models.SavedPlan.user_id == current_user.id,
    ).first()
    if not saved:
        raise HTTPException(status_code=404, detail="Plan not found")

    plan_data = json.loads(saved.ai_plan)
    meta = {
        "title": saved.title,
        "event_type": saved.event_type.name if saved.event_type else "",
        "guests": saved.guests,
        "budget": saved.budget,
        "location": saved.location,
        "food_type": saved.food_type,
        "venue_type": saved.venue_type,
        "decoration": saved.decoration,
        "accommodation": saved.accommodation,
    }

    pdf_bytes = generate_pdf(plan_data, meta)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="eventrix_plan_{plan_id}.pdf"',
        },
    )
