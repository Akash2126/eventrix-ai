"""seed_data.py – Populates the database with sample event types."""
from database import SessionLocal, engine
import models

models.Base.metadata.create_all(bind=engine)

EVENT_TYPES = [
    {
        "name": "Wedding",
        "slug": "wedding",
        "description": "Create magical memories with a breathtaking wedding ceremony. From intimate gatherings to grand celebrations, we craft every detail of your special day — from décor and catering to music and photography.",
        "image_url": "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop&q=80",
        "min_price": 500000,
        "max_price": 5000000,
        "category": "Wedding",
    },
    {
        "name": "Birthday Party",
        "slug": "birthday",
        "description": "Celebrate another year of life with an unforgettable birthday bash! Whether it's a milestone 18th, 30th, or 50th, we transform your vision into a vibrant, joy-filled celebration.",
        "image_url": "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&auto=format&fit=crop&q=80",
        "min_price": 50000,
        "max_price": 500000,
        "category": "Social",
    },
    {
        "name": "Corporate Event",
        "slug": "corporate",
        "description": "Elevate your brand with professionally orchestrated corporate events. From product launches and conferences to team-building retreats and gala dinners, we deliver seamless, impactful experiences.",
        "image_url": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80",
        "min_price": 200000,
        "max_price": 3000000,
        "category": "Corporate",
    },
    {
        "name": "Grand Party",
        "slug": "party",
        "description": "Let loose with an epic party extravaganza! DJ nights, themed decor, gourmet food stations, and spectacular entertainment — we create the ultimate party atmosphere that your guests will talk about for years.",
        "image_url": "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&auto=format&fit=crop&q=80",
        "min_price": 100000,
        "max_price": 1000000,
        "category": "Social",
    },
    {
        "name": "Engagement Ceremony",
        "slug": "engagement",
        "description": "Mark the beginning of your forever with a stunning engagement ceremony. Romantic settings, exquisite floral arrangements, and heartfelt moments — we plan every detail of your beautiful announcement.",
        "image_url": "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=800&auto=format&fit=crop&q=80",
        "min_price": 100000,
        "max_price": 1000000,
        "category": "Wedding",
    },
    {
        "name": "Baby Shower",
        "slug": "baby-shower",
        "description": "Welcome the newest addition with a magical baby shower. Sweet themes, delightful decorations, games, and a warm gathering of loved ones — we make this precious milestone truly special.",
        "image_url": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&auto=format&fit=crop&q=80",
        "min_price": 30000,
        "max_price": 200000,
        "category": "Social",
    },
    {
        "name": "Anniversary Celebration",
        "slug": "anniversary",
        "description": "Honor your journey of love with a breathtaking anniversary celebration. Recreate cherished memories or create new ones with an intimate dinner, a grand party, or a romantic getaway event.",
        "image_url": "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800&auto=format&fit=crop&q=80",
        "min_price": 50000,
        "max_price": 800000,
        "category": "Social",
    },
    {
        "name": "Product Launch",
        "slug": "product-launch",
        "description": "Make a splash with a show-stopping product launch event. Dynamic presentations, immersive brand experiences, media coverage coordination, and networking opportunities — we ensure your launch leaves a lasting impression.",
        "image_url": "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&auto=format&fit=crop&q=80",
        "min_price": 300000,
        "max_price": 2000000,
        "category": "Corporate",
    },
]


def seed():
    db = SessionLocal()
    try:
        existing = db.query(models.EventType).count()
        if existing == 0:
            for et in EVENT_TYPES:
                db.add(models.EventType(**et))
            db.commit()
            print(f"✅ Seeded {len(EVENT_TYPES)} event types.")
        else:
            print(f"ℹ️  Database already has {existing} event types. Skipping seed.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
