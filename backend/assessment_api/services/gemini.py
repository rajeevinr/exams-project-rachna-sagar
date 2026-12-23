import json
import logging
import os

from ..constants import ALLOWED_DIFFICULTIES, ALLOWED_QUESTION_TYPES
from .validation import required_text, validate_question


def generate_questions(data):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("Gemini is not configured. Set GEMINI_API_KEY in backend/.env.")

    try:
        from google import genai
        from google.genai import types
    except ImportError as exc:
        raise RuntimeError("Gemini support is not installed. Install backend/requirements.txt.") from exc

    subject = required_text(data, "subject", "Subject", 80)
    class_name = required_text(data, "className", "Class", 80)
    book = required_text(data, "book", "Book", 200)
    chapters = data.get("chapters")
    if not isinstance(chapters, list) or not chapters or any(not isinstance(item, str) or not item.strip() for item in chapters):
        raise ValueError("Select at least one chapter before generating questions.")
    if len(chapters) > 20:
        raise ValueError("Select no more than 20 chapters at a time.")
    count = data.get("count", 5)
    if isinstance(count, bool) or not isinstance(count, int) or not 1 <= count <= 20:
        raise ValueError("Question count must be between 1 and 20.")
    question_types = data.get("questionTypes", list(ALLOWED_QUESTION_TYPES))
    if not isinstance(question_types, list) or not question_types or any(not isinstance(item, str) or item not in ALLOWED_QUESTION_TYPES for item in question_types):
        raise ValueError("Choose one or more valid question types.")
    difficulties = data.get("difficulties", list(ALLOWED_DIFFICULTIES))
    if not isinstance(difficulties, list) or not difficulties or any(not isinstance(item, str) or item not in ALLOWED_DIFFICULTIES for item in difficulties):
        raise ValueError("Choose one or more valid difficulty levels.")

    prompt = f"""Create exactly {count} original classroom assessment questions.
Class/grade: {class_name}
Subject: {subject}
Book/curriculum: {book}
Chapters: {json.dumps(chapters, ensure_ascii=False)}
Allowed question types: {", ".join(question_types)}
Allowed difficulty levels: {", ".join(difficulties)}
Make questions age-appropriate, clear, factually sound, and varied across the selected chapters.
For each question return JSON fields: chapter, type, difficulty, marks, text, options, correctAnswer.
For Multiple choice, provide exactly four plausible options and a correctAnswer that exactly matches one option.
For Short answer and Long answer, set options and correctAnswer to null; do not generate an answer key for open responses.
Use 1 mark for easy questions, 2-4 marks for medium questions, and 5-10 marks for hard questions.
Return only a JSON object with a "questions" array."""
    client = genai.Client(api_key=api_key)
    try:
        response = client.models.generate_content(
            model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
            contents=prompt,
            config=types.GenerateContentConfig(response_mime_type="application/json"),
        )
        payload = json.loads(response.text or "")
        generated = payload.get("questions") if isinstance(payload, dict) else None
        if not isinstance(generated, list) or len(generated) != count:
            raise ValueError("Gemini returned an unexpected number of questions.")
        validated = [validate_question(item) for item in generated]
        if any(item["chapter"] not in chapters for item in validated):
            raise ValueError("Gemini returned a question outside the selected chapters.")
        if any(item["type"] not in question_types or item["difficulty"] not in difficulties for item in validated):
            raise ValueError("Gemini returned a question outside the selected filters.")
        return validated
    except (json.JSONDecodeError, TypeError, ValueError) as exc:
        logging.exception("Gemini returned invalid question data")
        raise RuntimeError(f"Question generation failed validation: {exc}") from exc
    except Exception as exc:
        logging.exception("Gemini question generation failed")
        raise RuntimeError("Gemini could not generate questions. Check the API key, model, and network, then try again.") from exc
