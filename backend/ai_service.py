"""
ai_service.py – Gemini AI integration for Eventrix.
Replace GEMINI_API_KEY in .env with your actual key.
"""
import os
import json
import re
import google.generativeai as genai
from dotenv import load_dotenv
from schemas import PlanRequest

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

if GEMINI_API_KEY and GEMINI_API_KEY != "your_api_key_here":
    genai.configure(api_key=GEMINI_API_KEY)


def _build_prompt(req: PlanRequest) -> str:
    functions_str = ", ".join(req.functions) if req.functions else "None"
    return f"""
You are an expert luxury event planner. Generate a comprehensive event plan in valid JSON format only.
Do not include any text outside the JSON block.

Event Details:
- Event Type: {req.event_type}
- Number of Guests: {req.guests}
- Total Budget: ₹{req.budget:,.0f}
- Location: {req.location}
- Food Preference: {req.food_type}
- Venue Type: {req.venue_type}
- Decoration Style: {req.decoration}
- Accommodation Needed: {req.accommodation}
- Special Functions/Ceremonies: {functions_str}

Return a JSON object with EXACTLY this structure:
{{
  "title": "Catchy event title",
  "overview": "2-3 sentence overview of the event plan",
  "timeline": [
    {{
      "time": "Time or Day",
      "activity": "Activity name",
      "details": "Detailed description"
    }}
  ],
  "food_suggestions": [
    {{
      "course": "Course name (e.g. Welcome Drinks)",
      "items": ["item1", "item2", "item3"],
      "estimated_cost_per_person": 500
    }}
  ],
  "venue_suggestions": [
    {{
      "name": "Venue name",
      "type": "Venue type",
      "capacity": "Capacity range",
      "price_range": "Price range in INR",
      "highlights": ["highlight1", "highlight2"]
    }}
  ],
  "budget_breakdown": [
    {{
      "category": "Category name",
      "amount": 50000,
      "percentage": 25.0,
      "description": "What this covers"
    }}
  ],
  "tips": ["tip1", "tip2", "tip3", "tip4", "tip5"],
  "total_estimated_cost": {req.budget}
}}

Make the plan detailed, realistic, and tailored specifically for {req.event_type} in {req.location}.
Include at least 5 timeline items, 4 food courses, 3 venue suggestions, 6 budget categories, and 5 tips.
Budget amounts should sum approximately to {req.budget}.
"""


def _fallback_plan(req: PlanRequest) -> dict:
    """Return a sensible offline plan when API key is missing or call fails."""
    venue_cost = req.budget * 0.35
    catering_cost = req.budget * 0.30
    decor_cost = req.budget * 0.15
    photography_cost = req.budget * 0.10
    entertainment_cost = req.budget * 0.05
    misc_cost = req.budget * 0.05

    functions_list = req.functions if req.functions else []
    timeline = [
        {"time": "3 Months Before", "activity": "Venue Booking", "details": f"Book your preferred {req.venue_type} venue in {req.location}. Confirm capacity for {req.guests} guests."},
        {"time": "2 Months Before", "activity": "Vendor Finalization", "details": "Confirm caterers, decorators, photographers, and entertainment vendors."},
        {"time": "1 Month Before", "activity": "Guest Invitations", "details": f"Send formal invitations to all {req.guests} guests. Follow up with RSVPs."},
        {"time": "2 Weeks Before", "activity": "Final Menu & Décor Review", "details": f"Finalize {req.food_type} menu and confirm {req.decoration} decoration setup."},
        {"time": "3 Days Before", "activity": "Venue Setup Begins", "details": "Begin venue decoration and logistics setup. Coordinate with all vendors."},
        {"time": "Event Day – Morning", "activity": "Final Preparations", "details": "Vendor check-ins, decoration completion, catering setup begins."},
        {"time": "Event Day – Main", "activity": "Event Commences", "details": f"Welcome {req.guests} guests. Begin {req.event_type} ceremonies and celebrations."},
        {"time": "Event Day – Evening", "activity": "Dinner & Entertainment", "details": "Main dinner service followed by entertainment and celebrations."},
    ]

    if functions_list:
        for fn in functions_list[:3]:
            timeline.insert(4, {"time": "Day Before / Morning", "activity": fn, "details": f"Traditional {fn} ceremony with family and close friends."})

    return {
        "title": f"A Spectacular {req.event_type} in {req.location}",
        "overview": f"An exquisitely planned {req.event_type} for {req.guests} guests with a budget of ₹{req.budget:,.0f}. The event features {req.decoration} decoration, {req.food_type} cuisine, and a {req.venue_type} venue in {req.location}.",
        "timeline": timeline,
        "food_suggestions": [
            {"course": "Welcome Drinks & Canapes", "items": ["Mocktail Station", "Fresh Juices", "Bruschetta", "Mini Sandwiches"], "estimated_cost_per_person": round(catering_cost * 0.10 / req.guests, 0)},
            {"course": "Starters", "items": [f"{req.food_type} Starters Platter", "Soup Station", "Live Chaat Counter", "Paneer Tikka"], "estimated_cost_per_person": round(catering_cost * 0.20 / req.guests, 0)},
            {"course": "Main Course", "items": [f"Dal Makhani", "Mixed Vegetables", "Biryani Station", "Assorted Breads", "Live Counter"], "estimated_cost_per_person": round(catering_cost * 0.50 / req.guests, 0)},
            {"course": "Desserts", "items": ["Gulab Jamun", "Ice Cream Station", "Seasonal Fruits", "Wedding Cake"], "estimated_cost_per_person": round(catering_cost * 0.20 / req.guests, 0)},
        ],
        "venue_suggestions": [
            {"name": f"Grand {req.venue_type} {req.location}", "type": req.venue_type, "capacity": f"{req.guests}-{req.guests + 100} guests", "price_range": f"₹{venue_cost * 0.8:,.0f} – ₹{venue_cost * 1.2:,.0f}", "highlights": ["In-house catering", "Ample parking", "Backup power", "Bridal suite"]},
            {"name": f"Heritage Haveli {req.location}", "type": "Heritage Property", "capacity": f"{int(req.guests * 0.7)}–{req.guests} guests", "price_range": f"₹{venue_cost * 0.6:,.0f} – ₹{venue_cost:,.0f}", "highlights": ["Scenic backdrop", "Outdoor lawn", "Traditional ambience", "Photography spots"]},
            {"name": f"Luxury Resort & Spa {req.location}", "type": "Resort", "capacity": f"{req.guests}–{req.guests + 200} guests", "price_range": f"₹{venue_cost:,.0f} – ₹{venue_cost * 1.5:,.0f}", "highlights": ["Accommodation available", "Multiple halls", "Premium catering", "Event coordinator"]},
        ],
        "budget_breakdown": [
            {"category": "Venue", "amount": round(venue_cost, 0), "percentage": 35.0, "description": f"{req.venue_type} rental including basic setup"},
            {"category": "Catering", "amount": round(catering_cost, 0), "percentage": 30.0, "description": f"{req.food_type} cuisine for {req.guests} guests"},
            {"category": "Decoration", "amount": round(decor_cost, 0), "percentage": 15.0, "description": f"{req.decoration} theme decoration & floral arrangements"},
            {"category": "Photography & Video", "amount": round(photography_cost, 0), "percentage": 10.0, "description": "Professional photography and cinematography"},
            {"category": "Entertainment", "amount": round(entertainment_cost, 0), "percentage": 5.0, "description": "DJ, live music, or other entertainment"},
            {"category": "Miscellaneous", "amount": round(misc_cost, 0), "percentage": 5.0, "description": "Invitations, favors, transport, contingency"},
        ],
        "tips": [
            f"Book your {req.venue_type} venue at least 3-4 months in advance, especially for peak season.",
            f"Allocate 10-15% of your budget as a contingency fund for unexpected expenses.",
            f"For {req.guests} guests, confirm your catering headcount 7 days before the event.",
            f"Hire a professional event coordinator to manage {req.event_type} logistics seamlessly.",
            f"Negotiate package deals with vendors — venues, catering, and decor bundles can save 15-20%.",
            f"Create a detailed schedule and share it with all vendors 2 weeks before the event.",
        ],
        "total_estimated_cost": req.budget,
    }


async def generate_event_plan(req: PlanRequest) -> dict:
    """Main function: calls Gemini API or falls back to offline plan."""
    if not GEMINI_API_KEY or GEMINI_API_KEY == "your_api_key_here":
        return _fallback_plan(req)

    try:
        model = genai.GenerativeModel("gemini-1.5-flash")
        prompt = _build_prompt(req)
        response = model.generate_content(prompt)
        raw = response.text.strip()

        # Extract JSON from response
        json_match = re.search(r'\{[\s\S]*\}', raw)
        if json_match:
            plan = json.loads(json_match.group())
            return plan
        else:
            return _fallback_plan(req)

    except Exception as e:
        print(f"Gemini API error: {e}")
        return _fallback_plan(req)
