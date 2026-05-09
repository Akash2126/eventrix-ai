from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any
from datetime import datetime


# ── Auth ──────────────────────────────────────────────────────────────────────
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    name: str
    email: str
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut


# ── Event Types ───────────────────────────────────────────────────────────────
class EventTypeOut(BaseModel):
    id: int
    name: str
    slug: str
    description: str
    image_url: str
    min_price: float
    max_price: float
    category: str

    class Config:
        from_attributes = True


# ── Plan Generation ───────────────────────────────────────────────────────────
class PlanRequest(BaseModel):
    event_type: str
    guests: int
    budget: float
    location: str
    food_type: str
    venue_type: str
    decoration: str
    accommodation: bool
    functions: List[str]

class BudgetItem(BaseModel):
    category: str
    amount: float
    percentage: float
    description: str

class TimelineItem(BaseModel):
    time: str
    activity: str
    details: str

class VenueSuggestion(BaseModel):
    name: str
    type: str
    capacity: str
    price_range: str
    highlights: List[str]

class FoodItem(BaseModel):
    course: str
    items: List[str]
    estimated_cost_per_person: float

class PlanResponse(BaseModel):
    title: str
    overview: str
    timeline: List[TimelineItem]
    food_suggestions: List[FoodItem]
    venue_suggestions: List[VenueSuggestion]
    budget_breakdown: List[BudgetItem]
    tips: List[str]
    total_estimated_cost: float


# ── Saved Plans ───────────────────────────────────────────────────────────────
class SavePlanRequest(BaseModel):
    title: str
    event_type_id: int
    guests: int
    budget: float
    location: str
    food_type: str
    venue_type: str
    decoration: str
    accommodation: bool
    functions: List[str]
    ai_plan: Any

class SavedPlanOut(BaseModel):
    id: int
    title: str
    guests: int
    budget: float
    location: str
    food_type: str
    venue_type: str
    decoration: str
    accommodation: bool
    functions: str
    ai_plan: str
    created_at: datetime
    event_type: Optional[EventTypeOut]

    class Config:
        from_attributes = True
