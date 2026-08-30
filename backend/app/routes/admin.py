from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.academic import ContentItem, Subject, Syllabus
from app.models.schemas import AdminUserRequest, SubjectRequest, SyllabusRequest
from app.models.user import User
from app.utils.security import hash_password

router = APIRouter(prefix="/api/admin", tags=["Admin"])


def serialize_user(user: User):
    return {
        "id": user.id,
        "full_name": user.full_name,
        "username": user.username,
        "role": user.role,
        "gmail": user.gmail,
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


@router.get("/summary")
def summary(db: Session = Depends(get_db)):
    return {
        "students": db.query(User).filter(User.role == "student").count(),
        "teachers": db.query(User).filter(User.role == "teacher").count(),
        "subjects": db.query(Subject).count(),
        "syllabus": db.query(Syllabus).count(),
        "notes": db.query(ContentItem).filter(ContentItem.content_type == "notes").count(),
        "pyqs": db.query(ContentItem).filter(ContentItem.content_type == "pyq").count(),
    }


@router.get("/users")
def list_users(role: str | None = None, db: Session = Depends(get_db)):
    query = db.query(User)
    if role:
        query = query.filter(User.role == role)
    return {"users": [serialize_user(user) for user in query.order_by(User.id.desc()).all()]}


@router.post("/users")
def create_user(data: AdminUserRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter((User.username == data.username) | (User.gmail == data.gmail)).first()
    if existing:
        raise HTTPException(status_code=409, detail="Username or email already exists")

    user = User(
        full_name=data.full_name,
        username=data.username,
        role=data.role,
        gmail=data.gmail,
        password=hash_password(data.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"success": True, "user": serialize_user(user)}


@router.delete("/users/{user_id}")
def delete_user(user_id: int, db: Session = Depends(get_db)):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()
    return {"success": True}


@router.get("/subjects")
def list_subjects(db: Session = Depends(get_db)):
    return {"subjects": [serialize_subject(subject) for subject in db.query(Subject).order_by(Subject.name).all()]}


@router.post("/subjects")
def create_subject(data: SubjectRequest, db: Session = Depends(get_db)):
    subject = db.query(Subject).filter(Subject.name == data.name).first()
    if subject:
        subject.code = data.code
        subject.units = data.units
        subject.enabled = data.enabled
    else:
        subject = Subject(name=data.name, code=data.code, units=data.units, enabled=data.enabled)
        db.add(subject)
    db.commit()
    db.refresh(subject)
    return {"success": True, "subject": serialize_subject(subject)}


@router.delete("/subjects/{subject_id}")
def delete_subject(subject_id: int, db: Session = Depends(get_db)):
    subject = db.get(Subject, subject_id)
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")
    db.delete(subject)
    db.commit()
    return {"success": True}


@router.get("/syllabus")
def list_syllabus(db: Session = Depends(get_db)):
    return {"syllabus": [serialize_syllabus(item) for item in db.query(Syllabus).order_by(Syllabus.id.desc()).all()]}


@router.post("/syllabus")
def create_syllabus(data: SyllabusRequest, db: Session = Depends(get_db)):
    subject = db.query(Subject).filter(Subject.name == data.subject).first()
    item = Syllabus(
        subject_id=subject.id if subject else None,
        subject=data.subject,
        title=data.title,
        description=data.description or "",
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return {"success": True, "syllabus": serialize_syllabus(item)}


@router.delete("/syllabus/{syllabus_id}")
def delete_syllabus(syllabus_id: int, db: Session = Depends(get_db)):
    item = db.get(Syllabus, syllabus_id)
    if not item:
        raise HTTPException(status_code=404, detail="Syllabus item not found")
    db.delete(item)
    db.commit()
    return {"success": True}
