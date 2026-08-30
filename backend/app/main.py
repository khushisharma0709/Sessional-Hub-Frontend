from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pathlib import Path
import os

from app.models import academic
from app.models import user
from app.routes import generate
from app.routes import auth
from app.routes import admin
from app.routes import content
from app.database import Base
from app.database import engine
from app.database import SessionLocal
from app.models.academic import Subject
import csv

Base.metadata.create_all(bind=engine)


def seed_subjects():
    db = SessionLocal()
    try:
        if db.query(Subject).count() > 0:
            return

        csv_path = Path(__file__).resolve().parent.parent / "data" / "questions.csv"
        subjects = {}
        if csv_path.exists():
            with csv_path.open(newline="", encoding="utf-8") as csv_file:
                for row in csv.DictReader(csv_file):
                    name = row.get("subject_name", "").strip()
                    unit = row.get("unit_number", "").strip()
                    if not name:
                        continue
                    subjects.setdefault(name, set())
                    if unit.isdigit():
                        subjects[name].add(int(unit))

        if not subjects:
            subjects = {"Operating Systems": {1, 2, 3, 4, 5}}

        for name, units in subjects.items():
            db.add(
                Subject(
                    name=name,
                    code="BCS401" if "Operating" in name else "",
                    units=len(units),
                    enabled=True,
                )
            )
        db.commit()
    finally:
        db.close()


seed_subjects()



app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================
# FRONTEND PATH
# ==========================================

BASE_DIR = Path(__file__).resolve().parent.parent.parent

FRONTEND_DIR = BASE_DIR / "frontend"


# ==========================================
# CSS / JS / IMAGES
# ==========================================

app.mount(
    "/static",
    StaticFiles(directory=str(FRONTEND_DIR)),
    name="static"
)

app.mount(
    "/css",
    StaticFiles(directory=str(FRONTEND_DIR / "CSS")),
    name="css"
)

app.mount(
    "/CSS",
    StaticFiles(directory=str(FRONTEND_DIR / "CSS")),
    name="CSS"
)

app.mount(
    "/js",
    StaticFiles(directory=str(FRONTEND_DIR / "js")),
    name="js"
)

UPLOAD_DIR = BASE_DIR / "backend" / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

app.mount(
    "/uploads",
    StaticFiles(directory=str(UPLOAD_DIR)),
    name="uploads"
)


# ==========================================
# HTML PAGES
# ==========================================

@app.get("/")
def home():
    return FileResponse(
        FRONTEND_DIR / "index.html"
    )


@app.get("/login.html")
def login_page():
    return FileResponse(
        FRONTEND_DIR / "login.html"
    )


@app.get("/register.html")
def register_page():
    return FileResponse(
        FRONTEND_DIR / "register.html"
    )


@app.get("/student-dashboard.html")
def student_dashboard():
    return FileResponse(
        FRONTEND_DIR / "student-dashboard.html"
    )


@app.get("/teacher-dashboard.html")
def teacher_dashboard():
    return FileResponse(
        FRONTEND_DIR / "teacher-dashboard.html"
    )


@app.get("/admin-dashboard.html")
def admin_dashboard():
    return FileResponse(
        FRONTEND_DIR / "admin-dashboard.html"
    )


@app.get("/generate-paper.html")
def generate_paper_page():
    return FileResponse(
        FRONTEND_DIR / "generate-paper.html"
    )


@app.get("/evaluate-answer.html")
def evaluate_answer_page():
    return FileResponse(
        FRONTEND_DIR / "evaluate-answer.html"
    )


@app.get("/generate-paper")
def generate_paper_route():
    return FileResponse(
        FRONTEND_DIR / "generate-paper.html"
    )


@app.get("/student/generate-paper")
def student_generate_paper_route():
    return FileResponse(
        FRONTEND_DIR / "generate-paper.html"
    )


@app.get("/teacher/generate-paper")
def teacher_generate_paper_route():
    return FileResponse(
        FRONTEND_DIR / "generate-paper.html"
    )



app.include_router(generate.router)
app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(content.router)

