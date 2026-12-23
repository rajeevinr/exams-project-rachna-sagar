import math
import re
import uuid
from pathlib import Path

from flask import Blueprint, current_app, jsonify, request, send_from_directory, session
from werkzeug.utils import secure_filename

from ..constants import ALLOWED_UPLOAD_EXTENSIONS
from ..extensions import db
from ..models import Assessment, Submission
from ..serializers import submission_to_dict
from .auth import login_required
from .common import error_response


submissions_bp = Blueprint("submissions", __name__, url_prefix="/api")


@submissions_bp.post("/assessments/<int:assessment_id>/submissions")
def create_submission(assessment_id):
    assessment = db.session.get(Assessment, assessment_id)
    if not assessment or not assessment.is_active:
        return error_response("Assessment not found.", 404)

    mode = request.form.get("mode") if request.files else (request.get_json(silent=True) or {}).get("mode")
    if mode not in {"online", "offline"}:
        return error_response("Submission mode must be online or offline.", 400)
    student_name = request.form.get("studentName", "Student") if request.files else (request.get_json(silent=True) or {}).get("studentName", "Student")
    if not isinstance(student_name, str) or not student_name.strip() or len(student_name.strip()) > 120:
        return error_response("Student name must be between 1 and 120 characters.", 400)

    answers = {}
    marks = {}
    stored_filename = None
    original_filename = None
    if mode == "online":
        data = request.get_json(silent=True)
        if not isinstance(data, dict):
            return error_response("Send online answers as a JSON object.", 400)
        answers = data.get("answers")
        if not isinstance(answers, dict):
            return error_response("Answers must be an object keyed by question ID.", 400)
        valid_ids = {str(question.id) for question in assessment.questions}
        if any(str(key) not in valid_ids or not isinstance(value, str) for key, value in answers.items()):
            return error_response("Answers must refer to questions in this assessment and be text.", 400)
        if any(not answers.get(str(question.id), "").strip() for question in assessment.questions):
            return error_response("Answer every question before submitting.", 400)
        for question in assessment.questions:
            if question.correct_answer:
                marks[str(question.id)] = question.marks if answers.get(str(question.id)) == question.correct_answer else 0
    else:
        uploaded = request.files.get("file")
        if not uploaded or not uploaded.filename:
            return error_response("Choose an answer sheet to upload.", 400)
        original_filename = secure_filename(uploaded.filename)[:255]
        extension = Path(original_filename).suffix.lower().lstrip(".")
        if extension not in ALLOWED_UPLOAD_EXTENSIONS:
            return error_response("Upload a PDF or image file (JPG, PNG or WebP).", 400)
        stored_filename = f"{uuid.uuid4().hex}.{extension}"
        uploaded.save(Path(current_app.config["UPLOAD_FOLDER"]) / stored_filename)

    submission = Submission(
        assessment_id=assessment.id,
        student_name=student_name.strip(),
        mode=mode,
        answers=answers,
        marks=marks,
        total_score=sum(marks.values()),
        original_filename=original_filename,
        stored_filename=stored_filename,
    )
    db.session.add(submission)
    db.session.commit()
    return jsonify(submission_to_dict(submission)), 201


@submissions_bp.get("/assessments/<int:assessment_id>/submissions")
@login_required
def list_submissions(assessment_id):
    assessment = db.session.get(Assessment, assessment_id)
    if not assessment:
        return error_response("Assessment not found.", 404)
    if assessment.owner_id != session["user_id"]:
        return error_response("Assessment not found.", 404)
    submissions = Submission.query.filter_by(assessment_id=assessment_id).order_by(Submission.submitted_at.desc()).all()
    return jsonify([submission_to_dict(submission) for submission in submissions])


@submissions_bp.put("/submissions/<int:submission_id>/marks")
@login_required
def update_marks(submission_id):
    submission = db.session.get(Submission, submission_id)
    if not submission:
        return error_response("Submission not found.", 404)
    if submission.assessment.owner_id != session["user_id"]:
        return error_response("Submission not found.", 404)
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or ("marks" not in data and "totalScore" not in data):
        return error_response("Send question marks or a total score.", 400)
    questions = {str(question.id): question for question in submission.assessment.questions}
    normalized_marks = dict(submission.marks or {})
    question_marks = data.get("marks")
    if question_marks is not None and not isinstance(question_marks, dict):
        return error_response("Marks must be an object keyed by question ID.", 400)
    for question_id, raw_value in (question_marks or {}).items():
        question = questions.get(str(question_id))
        if not question:
            return error_response("Marks must refer to questions in this assessment.", 400)
        if isinstance(raw_value, bool):
            return error_response("Marks must be valid numbers within each question's range.", 400)
        try:
            value = float(raw_value)
        except (TypeError, ValueError):
            return error_response("Marks must be valid numbers within each question's range.", 400)
        if not math.isfinite(value) or not value.is_integer() or value < 0 or value > question.marks:
            return error_response("Marks must be between zero and the question maximum.", 400)
        normalized_marks[str(question.id)] = int(value)
    submission.marks = normalized_marks
    if "totalScore" in data:
        if isinstance(data.get("totalScore"), bool):
            return error_response("The total score must be within the assessment maximum.", 400)
        try:
            total_score = float(data["totalScore"])
        except (TypeError, ValueError):
            return error_response("The total score must be within the assessment maximum.", 400)
        maximum_score = sum(question.marks for question in submission.assessment.questions)
        if not math.isfinite(total_score) or not total_score.is_integer() or total_score < 0 or total_score > maximum_score:
            return error_response("The total score must be within the assessment maximum.", 400)
        submission.total_score = int(total_score)
        submission.score_mode = "overall"
    else:
        submission.total_score = sum(normalized_marks.values())
        submission.score_mode = "questions"
    db.session.commit()
    return jsonify(submission_to_dict(submission))


@submissions_bp.get("/uploads/<path:filename>")
def get_upload(filename):
    if not re.fullmatch(r"[a-f0-9]{32}\.(jpg|jpeg|png|webp|pdf)", filename):
        return error_response("File not found.", 404)
    return send_from_directory(current_app.config["UPLOAD_FOLDER"], filename, as_attachment=False)
