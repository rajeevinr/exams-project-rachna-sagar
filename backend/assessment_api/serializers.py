def question_to_dict(question, include_answer=True):
    result = {
        "id": question.id,
        "chapter": question.chapter,
        "type": question.question_type,
        "difficulty": question.difficulty,
        "marks": question.marks,
        "text": question.text,
        "options": question.options,
    }
    if include_answer:
        result["correctAnswer"] = question.correct_answer
    return result


def submission_to_dict(submission):
    result = {
        "id": submission.id,
        "assessmentId": submission.assessment_id,
        "studentName": submission.student_name,
        "mode": submission.mode,
        "answers": submission.answers,
        "marks": submission.marks,
        "scoreMode": submission.score_mode,
        "totalScore": submission.total_score,
        "submittedAt": submission.submitted_at.isoformat(),
        "originalFilename": submission.original_filename,
    }
    if submission.stored_filename:
        result["fileUrl"] = f"/api/uploads/{submission.stored_filename}"
    return result


def assessment_to_dict(assessment, include_submissions=False, include_answers=True):
    result = {
        "id": assessment.id,
        "title": assessment.title,
        "className": assessment.class_name,
        "subject": assessment.subject,
        "book": assessment.book,
        "isActive": assessment.is_active,
        "chapters": assessment.chapters,
        "questions": [question_to_dict(question, include_answer=include_answers) for question in assessment.questions],
        "createdAt": assessment.created_at.isoformat(),
    }
    if include_submissions:
        result["submissions"] = [submission_to_dict(item) for item in assessment.submissions]
    return result
