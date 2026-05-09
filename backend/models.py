from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    is_active = Column(Boolean, default=True)

    plans = relationship("SavedPlan", back_populates="owner")


class EventType(Base):
    __tablename__ = "event_types"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    slug = Column(String, unique=True, nullable=False)
    description = Column(Text)
    image_url = Column(String)
    min_price = Column(Float)
    max_price = Column(Float)
    category = Column(String)

    plans = relationship("SavedPlan", back_populates="event_type")


class SavedPlan(Base):
    __tablename__ = "saved_plans"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    event_type_id = Column(Integer, ForeignKey("event_types.id"))
    user_id = Column(Integer, ForeignKey("users.id"))
    guests = Column(Integer)
    budget = Column(Float)
    location = Column(String)
    food_type = Column(String)
    venue_type = Column(String)
    decoration = Column(String)
    accommodation = Column(Boolean, default=False)
    functions = Column(Text)  # JSON string
    ai_plan = Column(Text)    # JSON string of the full AI-generated plan
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    owner = relationship("User", back_populates="plans")
    event_type = relationship("EventType", back_populates="plans")
