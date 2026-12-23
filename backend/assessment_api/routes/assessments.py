import re
from pathlib import Path

from flask import Blueprint, current_app, jsonify, request, session

from ..extensions import db
from ..models import Assessment, Question
from ..serializers import assessment_to_dict
from ..services.validation import required_text, validate_question
from .auth import login_required
from .common import error_response


assessments_bp = Blueprint("assessments", __name__, url_prefix="/api")


@assessments_bp.get("/assessments")
@login_required
def list_assessments():
    assessments = Assessment.query.filter_by(owner_id=session["user_id"]).order_by(Assessment.created_at.desc(), Assessment.id.desc()).all()
    return jsonify([assessment_to_dict(assessment) for assessment in assessments])


@assessments_bp.post("/assessments")
@login_required
def create_assessment():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return error_response("Send assessment details as a JSON object.", 400)
    try:
        title = required_text(data, "title", "Assessment title", 200)
        class_name = required_text(data, "className", "Class", 80)
        subject = required_text(data, "subject", "Subject", 80)
        book = required_text(data, "book", "Book", 200)
        chapters = data.get("chapters")
        if not isinstance(chapters, list) or not chapters or len(chapters) > 20:
            raise ValueError("Select between 1 and 20 chapters.")
        if any(not isinstance(chapter, str) or not chapter.strip() or len(chapter) > 160 for chapter in chapters):
            raise ValueError("Chapter names must be non-empty text of at most 160 characters.")
        raw_questions = data.get("questions")
        if not isinstance(raw_questions, list) or not 1 <= len(raw_questions) <= 100:
            raise ValueError("An assessment must contain between 1 and 100 questions.")
        questions = [validate_question(item) for item in raw_questions]
        if any(item["chapter"] not in chapters for item in questions):
            raise ValueError("Every question must belong to one of the selected chapters.")
    except ValueError as exc:
        return error_response(str(exc), 400)

    assessment = Assessment(
        title=title,
        owner_id=session["user_id"],
        class_name=class_name,
        subject=subject,
        book=book,
        chapters=[chapter.strip() for chapter in chapters],
    )
    assessment.questions = [
        Question(
            position=index,
            chapter=item["chapter"],
            question_type=item["type"],
            difficulty=item["difficulty"],
            marks=item["marks"],
            text=item["text"],
            options=item["options"],
            correct_answer=item["correctAnswer"],
        )
        for index, item in enumerate(questions)
    ]
    db.session.add(assessment)
    db.session.commit()
    return jsonify(assessment_to_dict(assessment)), 201


@assessments_bp.get("/assessments/<int:assessment_id>")
def get_assessment(assessment_id):
    assessment = db.session.get(Assessment, assessment_id)
    if not assessment:
        return error_response("Assessment not found.", 404)
    is_owner = session.get("user_id") == assessment.owner_id and assessment.owner_id is not None
    if not assessment.is_active and not is_owner:
        return error_response("Assessment not found.", 404)
    return jsonify(assessment_to_dict(
        assessment,
        include_submissions=is_owner,
        include_answers=is_owner,
    ))


@assessments_bp.get("/assessments/<int:assessment_id>/test")
def get_shared_assessment(assessment_id):
    assessment = db.session.get(Assessment, assessment_id)
    if not assessment or not assessment.is_active:
        return error_response("Assessment not found.", 404)
    return jsonify(assessment_to_dict(
        assessment,
        include_answers=False,
    ))


@assessments_bp.patch("/assessments/<int:assessment_id>/status")
@login_required
def update_assessment_status(assessment_id):
    assessment = Assessment.query.filter_by(
        id=assessment_id,
        owner_id=session["user_id"],
    ).first()
    if not assessment:
        return error_response("Assessment not found.", 404)

    data = request.get_json(silent=True)
    if not isinstance(data, dict) or type(data.get("isActive")) is not bool:
        return error_response("Assessment status must include a boolean isActive value.", 400)

    assessment.is_active = data["isActive"]
    db.session.commit()
    return jsonify(assessment_to_dict(
        assessment,
        include_submissions=True,
        include_answers=True,
    ))


@assessments_bp.delete("/assessments/<int:assessment_id>")
@login_required
def delete_assessment(assessment_id):
    assessment = Assessment.query.filter_by(
        id=assessment_id,
        owner_id=session["user_id"],
    ).first()
    if not assessment:
        return error_response("Assessment not found.", 404)

    uploaded_filenames = [
        submission.stored_filename
        for submission in assessment.submissions
        if submission.stored_filename
    ]
    db.session.delete(assessment)
    db.session.commit()

    upload_folder = Path(current_app.config["UPLOAD_FOLDER"])
    cleanup_warnings = []
    for filename in uploaded_filenames:
        if not re.fullmatch(r"[a-f0-9]{32}\.(jpg|jpeg|png|webp|pdf)", filename):
            current_app.logger.warning("Skipped unsafe assessment upload path during deletion.")
            cleanup_warnings.append(filename)
            continue
        try:
            (upload_folder / filename).unlink()
        except FileNotFoundError:
            pass
        except OSError:
            current_app.logger.exception("Unable to remove an uploaded assessment file.")
            cleanup_warnings.append(filename)

    return jsonify({"deleted": assessment_id, "cleanupWarnings": cleanup_warnings})


@assessments_bp.delete("/assessments/<int:assessment_id>/questions/<int:question_id>")
@login_required
def delete_assessment_question(assessment_id, question_id):
    assessment = Assessment.query.filter_by(
        id=assessment_id,
        owner_id=session["user_id"],
    ).first()
    if not assessment:
        return error_response("Assessment not found.", 404)
    if assessment.submissions:
        return error_response("Questions cannot be deleted after students have submitted this assessment.", 409)
    if len(assessment.questions) <= 1:
        return error_response("An assessment must keep at least one question.", 409)

    question = next((item for item in assessment.questions if item.id == question_id), None)
    if not question:
        return error_response("Question not found.", 404)

    assessment.questions.remove(question)
    for position, item in enumerate(assessment.questions):
        item.position = position
    db.session.commit()
    return jsonify(assessment_to_dict(
        assessment,
        include_submissions=True,
        include_answers=True,
    ))
