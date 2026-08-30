from pathlib import Path
import re
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.academic import ContentItem, Subject, Syllabus
from app.models.user import User

router = APIRouter(tags=["Academic Content"])

BASE_DIR = Path(__file__).resolve().parent.parent.parent
UPLOAD_DIR = BASE_DIR / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


def clean_filename(filename: str) -> str:
    safe = re.sub(r"[^A-Za-z0-9._-]+", "_", filename).strip("._")
    return safe or "upload.bin"


def serialize_content(item: ContentItem):
    return {
        "id": item.id,
        "type": item.content_type,
        "subject": item.subject,
        "title": item.title,
        "unit": item.unit,
        "year": item.year,
        "exam_type": item.exam_type,
        "file_name": item.file_name,
        "file_url": item.file_url,
        "uploaded_by": item.uploaded_by,
    }


def serialize_subject(subject: Subject):
    return {
        "id": subject.id,
        "name": subject.name,
        "code": subject.code,
        "units": subject.units,
        "enabled": subject.enabled,
    }


def serialize_syllabus(item: Syllabus):
    return {
        "id": item.id,
        "subject": item.subject,
        "title": item.title,
        "description": item.description,
        "file_name": item.file_name,
        "file_url": item.file_url,
    }


@router.post("/api/teacher/uploads")
async def upload_content(
    content_type: str = Form(...),
    subject: str = Form(...),
    title: str = Form(...),
    unit: str = Form(""),
    year: str = Form(""),
    exam_type: str = Form(""),
    uploaded_by: str = Form("Teacher"),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    allowed = {"notes", "syllabus", "pyq"}
    if content_type not in allowed:
        raise HTTPException(status_code=400, detail="Invalid upload type")

    original_name = clean_filename(file.filename or "upload.bin")
    stored_name = f"{uuid4().hex}_{original_name}"
    target_path = UPLOAD_DIR / stored_name

    with target_path.open("wb") as output:
        output.write(await file.read())

    file_url = f"/uploads/{stored_name}"

    if content_type == "syllabus":
        subject_row = db.query(Subject).filter(Subject.name == subject).first()
        syllabus = Syllabus(
            subject_id=subject_row.id if subject_row else None,
            subject=subject,
            title=title,
            description=unit,
            file_name=original_name,
            file_url=file_url,
        )
        db.add(syllabus)

    item = ContentItem(
        content_type=content_type,
        subject=subject,
        title=title,
        unit=unit,
        year=year,
        exam_type=exam_type,
        file_name=original_name,
        file_url=file_url,
        uploaded_by=uploaded_by,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return {"success": True, "content": serialize_content(item)}


@router.get("/api/content")
def list_content(content_type: str | None = None, subject: str | None = None, db: Session = Depends(get_db)):
    query = db.query(ContentItem)
    if content_type:
        query = query.filter(ContentItem.content_type == content_type)
    if subject:
        query = query.filter(ContentItem.subject == subject)
    return {"items": [serialize_content(item) for item in query.order_by(ContentItem.id.desc()).all()]}


@router.delete("/api/content/{content_id}")
def delete_content(content_id: int, db: Session = Depends(get_db)):
    item = db.get(ContentItem, content_id)
    if not item:
        raise HTTPException(status_code=404, detail="Content not found")

    if item.file_url.startswith("/uploads/"):
        file_path = UPLOAD_DIR / item.file_url.replace("/uploads/", "", 1)
        if file_path.exists():
            file_path.unlink()

    db.delete(item)
    db.commit()
    return {"success": True}


@router.get("/api/student/dashboard")
def student_dashboard(db: Session = Depends(get_db)):
    return {
        "subjects": db.query(Subject).filter(Subject.enabled == True).count(),
        "notes": db.query(ContentItem).filter(ContentItem.content_type == "notes").count(),
        "pyqs": db.query(ContentItem).filter(ContentItem.content_type == "pyq").count(),
        "syllabus": db.query(Syllabus).count(),
    }


@router.get("/api/student/subjects")
def student_subjects(db: Session = Depends(get_db)):
    return {"subjects": [serialize_subject(subject) for subject in db.query(Subject).filter(Subject.enabled == True).all()]}


@router.get("/api/student/notes")
def student_notes(db: Session = Depends(get_db)):
    items = db.query(ContentItem).filter(ContentItem.content_type == "notes").order_by(ContentItem.id.desc()).all()
    return {"items": [serialize_content(item) for item in items]}


@router.get("/api/student/pyqs")
def student_pyqs(db: Session = Depends(get_db)):
    items = db.query(ContentItem).filter(ContentItem.content_type == "pyq").order_by(ContentItem.id.desc()).all()
    return {"items": [serialize_content(item) for item in items]}


@router.get("/api/student/syllabus")
def student_syllabus(db: Session = Depends(get_db)):
    return {"syllabus": [serialize_syllabus(item) for item in db.query(Syllabus).order_by(Syllabus.id.desc()).all()]}


@router.get("/api/teacher/students")
def teacher_students(db: Session = Depends(get_db)):
    users = db.query(User).filter(User.role == "student").order_by(User.full_name).all()
    return {
        "students": [
            {"id": user.id, "name": user.full_name, "username": user.username, "gmail": user.gmail}
            for user in users
        ]
    }
