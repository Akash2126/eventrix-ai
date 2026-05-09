# ✦ Eventrix AI — Smart Event Planning Platform

A full-stack AI-powered event planning platform built with **React**, **FastAPI**, **SQLite**, and **Google Gemini AI**.

---

## 🚀 Features

- **AI Event Plans** — Gemini AI generates complete plans with timeline, food, venue, and budget breakdown
- **8 Event Types** — Wedding, Birthday, Corporate, Party, Engagement, Baby Shower, Anniversary, Product Launch
- **Budget Visualizer** — Pie chart + bar breakdown for all expense categories
- **Save Plans** — Store plans to SQLite database (requires login)
- **PDF Export** — Download professional PDF reports via ReportLab
- **Authentication** — JWT-based signup/login
- **Offline Fallback** — Works without a Gemini key using intelligent pre-built plans

---

## 🏗️ Project Structure

```
eventrix-ai/
├── backend/               # FastAPI Python backend
│   ├── main.py            # App entry point + route registration
│   ├── ai_service.py      # Gemini AI integration (edit API key here)
│   ├── pdf_service.py     # ReportLab PDF generation
│   ├── auth.py            # JWT auth helpers
│   ├── models.py          # SQLAlchemy database models
│   ├── schemas.py         # Pydantic request/response schemas
│   ├── database.py        # SQLite DB setup
│   ├── seed_data.py       # Sample event data seeder
│   ├── routes/            # Modular route files
│   │   ├── auth_routes.py
│   │   ├── events_routes.py
│   │   ├── plans_routes.py
│   │   └── pdf_routes.py
│   ├── .env               # Environment variables (edit this)
│   └── requirements.txt
├── frontend/              # React + Tailwind frontend
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── index.css
│   │   ├── api/api.js     # All API calls
│   │   ├── context/       # Auth context
│   │   ├── components/    # Navbar, EventCard, BudgetBreakdown, PlanDisplay, Footer
│   │   └── pages/         # Home, EventDetails, Login, Signup, SavedPlans
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── .env.example
└── README.md
```

---

## ⚙️ Setup & Installation

### Prerequisites
- **Python 3.10+**
- **Node.js 18+**
- **pip** and **npm**

---

### Step 1 — Add Your Gemini API Key

Open `backend/.env` and replace the placeholder:

```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

> 🔑 Get your free Gemini API key at: https://makersuite.google.com/app/apikey
>
> ⚡ **The app works without a key** — it uses intelligent offline plans as fallback.

---

### Step 2 — Set Up the Backend

```bash
cd backend

# Create virtual environment (recommended)
python -m venv venv

# Activate it:
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the backend server
uvicorn main:app --reload --port 8000
```

The backend will:
- Auto-create the SQLite database (`eventrix.db`)
- Auto-seed 8 event types with images and pricing
- Be available at: **http://localhost:8000**
- Swagger docs at: **http://localhost:8000/docs**

---

### Step 3 — Set Up the Frontend

Open a **new terminal**:

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at: **http://localhost:5173**

---

## 🎯 How to Use

1. **Browse Events** — Visit the homepage to see all event categories
2. **Click an Event** — Select Wedding, Birthday, Corporate, etc.
3. **Configure** — Set guests, budget, location, food type, décor, functions
4. **Generate Plan** — Click "Generate AI Plan" for an instant AI plan
5. **Sign Up / Log In** — Create a free account
6. **Save Plan** — Click "Save Plan" to store it in the database
7. **Download PDF** — Click "Download PDF" for a professional report
8. **My Plans** — View all saved plans at `/saved-plans`

---

## 🔌 API Endpoints

| Method | Endpoint            | Description              |
|--------|---------------------|--------------------------|
| POST   | `/auth/signup`      | Register new user        |
| POST   | `/auth/login`       | Login & get JWT token    |
| GET    | `/auth/me`          | Get current user         |
| GET    | `/events/`          | List all event types     |
| GET    | `/events/{slug}`    | Get single event type    |
| POST   | `/plans/generate`   | Generate AI event plan   |
| POST   | `/plans/save`       | Save plan to DB          |
| GET    | `/plans/my`         | Get user's saved plans   |
| DELETE | `/plans/{id}`       | Delete a saved plan      |
| POST   | `/pdf/generate`     | Generate PDF from plan   |
| GET    | `/pdf/saved/{id}`   | Download saved plan PDF  |

---

## 🛠️ Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18, Tailwind CSS, Vite        |
| Backend  | FastAPI, Uvicorn                    |
| Database | SQLite + SQLAlchemy                 |
| AI       | Google Gemini 1.5 Flash             |
| PDF      | ReportLab                           |
| Auth     | JWT (python-jose + passlib/bcrypt)  |
| Charts   | Recharts                            |

---

## 🎨 Design

- **Color Palette** — Deep Navy `#0D1B2A` + Gold `#C9A84C`
- **Typography** — Playfair Display (headings) + DM Sans (body)
- **Style** — Glassmorphism cards, gradient accents, smooth animations
- **Responsive** — Mobile-first, works on all screen sizes

---

## 📝 Notes

- The SQLite database file `eventrix.db` is created automatically in the `backend/` folder
- No manual database setup is needed — tables and seed data are auto-created on startup
- Images use free Unsplash URLs — no local image downloads required
- The app fully works offline (without Gemini key) using intelligent fallback plans

---

## 🐛 Troubleshooting

**Backend won't start?**
```bash
pip install -r requirements.txt --upgrade
```

**Frontend won't start?**
```bash
rm -rf node_modules package-lock.json
npm install
```

**CORS errors?**
- Ensure backend is running on port 8000
- Ensure frontend is running on port 5173

**Gemini API errors?**
- Verify your API key in `backend/.env`
- The app will use fallback plans if the key is invalid

---

Built with ✦ by Eventrix AI
