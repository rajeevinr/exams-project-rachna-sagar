import math

from ..constants import ALLOWED_DIFFICULTIES, ALLOWED_QUESTION_TYPES


def required_text(data, key, label, max_length):
    value = data.get(key)
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{label} is required.")
    value = value.strip()
    if len(value) > max_length:
        raise ValueError(f"{label} must be {max_length} characters or fewer.")
    return value


def validate_question(data):
    if not isinstance(data, dict):
        raise ValueError("Each question must be an object.")
    text = required_text(data, "text", "Question text", 4000)
    chapter = required_text(data, "chapter", "Chapter", 160)
    question_type = data.get("type")
    difficulty = data.get("difficulty")
    if not isinstance(question_type, str) or question_type not in ALLOWED_QUESTION_TYPES:
        raise ValueError("Question type must be Multiple choice, Short answer, or Long answer.")
    if not isinstance(difficulty, str) or difficulty not in ALLOWED_DIFFICULTIES:
        raise ValueError("Difficulty must be Easy, Medium, or Hard.")
    marks = data.get("marks")
    if (
        isinstance(marks, bool)
        or not isinstance(marks, (int, float))
        or not math.isfinite(marks)
        or not float(marks).is_integer()
        or not 1 <= marks <= 100
    ):
        raise ValueError("Question marks must be an integer between 1 and 100.")
    marks = int(marks)

    options = data.get("options")
    correct_answer = data.get("correctAnswer")
    if question_type == "Multiple choice":
        if not isinstance(options, list) or not 2 <= len(options) <= 6:
            raise ValueError("Multiple-choice questions need between 2 and 6 options.")
        if any(not isinstance(option, str) or not option.strip() for option in options):
            raise ValueError("Multiple-choice options must be non-empty text.")
        options = [option.strip()[:300] for option in options]
        if not isinstance(correct_answer, str) or correct_answer.strip() not in options:
            raise ValueError("The correct answer must match one of the question options.")
        correct_answer = correct_answer.strip()
    else:
        options = None
        correct_answer = None

    return {
        "chapter": chapter,
        "type": question_type,
        "difficulty": difficulty,
        "marks": marks,
        "text": text,
        "options": options,
        "correctAnswer": correct_answer,
    }
