from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.sql import func

from app.database import Base


class Subject(Base):
    __tablename__ = "subjects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    code = Column(String, default="")
    units = Column(Integer, default=0)
    enabled = Column(Boolean, default=True)


class Syllabus(Base):
    __tablename__ = "syllabus"

    id = Column(Integer, primary_key=True, index=True)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=True)
    subject = Column(String, index=True, nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, default="")
    file_name = Column(String, default="")
    file_url = Column(String, default="")
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class ContentItem(Base):
    __tablename__ = "content_items"

    id = Column(Integer, primary_key=True, index=True)
    content_type = Column(String, index=True, nullable=False)
    subject = Column(String, index=True, nullable=False)
    title = Column(String, nullable=False)
    unit = Column(String, default="")
    year = Column(String, default="")
    exam_type = Column(String, default="")
    file_name = Column(String, nullable=False)
    file_url = Column(String, nullable=False)
    uploaded_by = Column(String, default="Teacher")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
