const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

async function request(path, options = {}) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { credentials: 'include', ...options })
  } catch {
    throw new Error('Can’t reach the assessment server. Start the Flask API and try again.')
  }

  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(payload.error || `The server returned an error (${response.status}).`)
  }
  return payload
}

export function getHealth() {
  return request('/health')
}

export function getCurrentUser() {
  return request('/auth/me')
}

export function register(name, email, password) {
  return request('/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  })
}

export function login(email, password) {
  return request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
}

export function logout() {
  return request('/auth/logout', { method: 'POST' })
}

export function listAssessments() {
  return request('/assessments')
}

export function getAssessment(assessmentId) {
  return request(`/assessments/${assessmentId}`)
}

export function getSharedAssessment(assessmentId) {
  return request(`/assessments/${assessmentId}/test`)
}

export function createAssessment(assessment) {
  return request('/assessments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(assessment),
  })
}

export function deleteAssessment(assessmentId) {
  return request(`/assessments/${assessmentId}`, { method: 'DELETE' })
}

export function updateAssessmentStatus(assessmentId, isActive) {
  return request(`/assessments/${assessmentId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isActive }),
  })
}

export function deleteAssessmentQuestion(assessmentId, questionId) {
  return request(`/assessments/${assessmentId}/questions/${questionId}`, { method: 'DELETE' })
}

export function generateQuestions(settings) {
  return request('/questions/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
  })
}

export function createOnlineSubmission(assessmentId, answers, studentName = 'Student') {
  return request(`/assessments/${assessmentId}/submissions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode: 'online', answers, studentName }),
  })
}

export function createOfflineSubmission(assessmentId, file, studentName = 'Student') {
  const formData = new FormData()
  formData.append('mode', 'offline')
  formData.append('studentName', studentName)
  formData.append('file', file)
  return request(`/assessments/${assessmentId}/submissions`, {
    method: 'POST',
    body: formData,
  })
}

export function listAssessmentSubmissions(assessmentId) {
  return request(`/assessments/${assessmentId}/submissions`)
}

export function saveSubmissionMarks(submissionId, result) {
  return request(`/submissions/${submissionId}/marks`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(result),
  })
}

export function uploadedFileUrl(fileUrl) {
  return `${API_BASE_URL.replace(/\/api$/, '')}${fileUrl}`
}
