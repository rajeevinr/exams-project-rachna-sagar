from datetime import datetime, timezone

from sqlalchemy.ext.mutable import MutableDict, MutableList

from .extensions import db


class Assessment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    owner_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=True, index=True)
    title = db.Column(db.String(200), nullable=False)
    class_name = db.Column(db.String(80), nullable=False)
    subject = db.Column(db.String(80), nullable=False)
    book = db.Column(db.String(200), nullable=False)
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    chapters = db.Column(MutableList.as_mutable(db.JSON), nullable=False, default=list)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))
    questions = db.relationship(
        "Question",
        backref="assessment",
        cascade="all, delete-orphan",
        order_by="Question.position",
        lazy="selectin",
    )
    submissions = db.relationship("Submission", backref="assessment", cascade="all, delete-orphan")


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(254), nullable=False, unique=True, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))


class Question(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    assessment_id = db.Column(db.Integer, db.ForeignKey("assessment.id"), nullable=False, index=True)
    position = db.Column(db.Integer, nullable=False)
    chapter = db.Column(db.String(160), nullable=False)
    question_type = db.Column(db.String(40), nullable=False)
    difficulty = db.Column(db.String(20), nullable=False)
    marks = db.Column(db.Integer, nullable=False)
    text = db.Column(db.Text, nullable=False)
    options = db.Column(db.JSON, nullable=True)
    correct_answer = db.Column(db.String(500), nullable=True)


class Submission(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    assessment_id = db.Column(db.Integer, db.ForeignKey("assessment.id"), nullable=False, index=True)
    student_name = db.Column(db.String(120), nullable=False, default="Student")
    mode = db.Column(db.String(20), nullable=False)
    answers = db.Column(MutableDict.as_mutable(db.JSON), nullable=False, default=dict)
    marks = db.Column(MutableDict.as_mutable(db.JSON), nullable=False, default=dict)
    score_mode = db.Column(db.String(20), nullable=False, default="questions")
    total_score = db.Column(db.Integer, nullable=False, default=0)
    original_filename = db.Column(db.String(255), nullable=True)
    stored_filename = db.Column(db.String(80), nullable=True)
    submitted_at = db.Column(db.DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))
