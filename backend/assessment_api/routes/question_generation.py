from flask import Blueprint, jsonify, request

from ..services.gemini import generate_questions
from .auth import login_required
from .common import error_response


question_generation_bp = Blueprint("question_generation", __name__, url_prefix="/api")


@question_generation_bp.post("/questions/generate")
@login_required
def generate_assessment_questions():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return error_response("Send question-generation settings as a JSON object.", 400)
    try:
        questions = generate_questions(data)
    except ValueError as exc:
        return error_response(str(exc), 400)
    except RuntimeError as exc:
        status = 503 if "not configured" in str(exc) or "not installed" in str(exc) else 502
        return error_response(str(exc), status)
    return jsonify({"questions": questions}), 200
