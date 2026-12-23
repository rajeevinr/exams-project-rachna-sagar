import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  createAssessment as saveAssessment,
  deleteAssessment,
  deleteAssessmentQuestion,
  createOfflineSubmission,
  createOnlineSubmission,
  getSharedAssessment,
  getCurrentUser,
  generateQuestions,
  getAssessment,
  getHealth,
  listAssessments,
  listAssessmentSubmissions,
  login as loginUser,
  logout as logoutUser,
  register as registerUser,
  saveSubmissionMarks,
  updateAssessmentStatus,
  uploadedFileUrl,
} from './api'
import './App.css'

const subjectBooks = {
  Science: ['Curious Science — Book 1', 'NCERT Science — Class 8', 'School curriculum — Science'],
  Mathematics: ['New Pathways Mathematics — Book 1', 'NCERT Mathematics — Class 8', 'School curriculum — Mathematics'],
  English: ['English Reader — Book 1', 'NCERT English — Class 8', 'School curriculum — English'],
  'Social Studies': ['Our World — Book 1', 'NCERT Social Science — Class 8', 'School curriculum — Social Studies'],
}
const initialAssessment = {
  id: null,
  title: 'New assessment',
  className: 'Class 8',
  subject: 'Science',
  book: 'Curious Science — Book 1',
  chapters: [],
  questions: [],
}

// eslint-disable-next-line react/prop-types
function Icon({ name, size = 18 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
    edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></>,
    chart: <><path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-5 5" /><path d="M17 9h2v2" /></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    left: <path d="m15 18-6-6 6-6" />,
    check: <path d="m5 12 4 4L19 6" />,
    upload: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m17 8-5-5-5 5M12 3v12" /></>,
    printer: <><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><path d="M6 14h12v8H6z" /></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5M12 15V3" /></>,
    link: <><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.07 0l-3 3A5 5 0 0 0 11 21.07l1.71-1.71" /></>,
    trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    clock: <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
    coffee: <><path d="M10 2v2M14 2v2M4 8h14v8a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4Z" /><path d="M18 10h1a3 3 0 1 1 0 6h-1" /><path d="M2 22h18" /></>,
    moon: <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

/* eslint-disable react/prop-types */
function PrintablePaper({ assessment, questions, totalMarks }) {
  return (
    <section className="printable-paper">
      <header className="print-header">
        <div className="print-brand">
          <div><strong>RACHNA SAGAR</strong><span>LEARNING &amp; ASSESSMENT</span></div>
          <span className="print-document-label">QUESTION PAPER</span>
        </div>
        <div className="print-title-block">
          <span className="print-kicker">STUDENT ASSESSMENT</span>
          <h1>{assessment.title}</h1>
        </div>
        <div className="print-metadata">
          <span><b>Class</b><strong>{assessment.className}</strong></span>
          <span><b>Subject</b><strong>{assessment.subject}</strong></span>
          <span><b>Book / curriculum</b><strong>{assessment.book}</strong></span>
          <span><b>Questions</b><strong>{questions.length}</strong></span>
          <span><b>Total marks</b><strong>{totalMarks}</strong></span>
        </div>
        <div className="print-chapters"><b>CHAPTERS</b><span>{assessment.chapters.join(' · ')}</span></div>
        <div className="print-student-line">
          <div><span>STUDENT NAME</span><i /></div>
          <div><span>DATE</span><i /></div>
        </div>
      </header>
      <div className="print-questions">
        {questions.map((item, index) => (
          <article className="print-question" key={item.id}>
            <div className="print-question-heading">
              <strong>Question {index + 1}</strong>
              <span>{item.type}</span>
              <b>{item.marks} {item.marks === 1 ? 'mark' : 'marks'}</b>
            </div>
            <p className="print-question-text">{item.text}</p>
            {item.options
              ? <ol className="print-options">{item.options.map((option) => <li key={option}>{option}</li>)}</ol>
              : <div className="print-answer-lines" style={{ '--answer-lines': item.type === 'Long answer' ? Math.min(10, Math.max(6, item.marks)) : Math.min(5, Math.max(3, item.marks)) }} />}
          </article>
        ))}
      </div>
    </section>
  )
}
/* eslint-enable react/prop-types */

/* eslint-disable react/prop-types */
function SharedTestPage({ assessment, loading, loadError, theme, onToggleTheme }) {
  const [studentName, setStudentName] = useState('')
  const [started, setStarted] = useState(false)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState({})
  const [answerSheet, setAnswerSheet] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submissionMode, setSubmissionMode] = useState('')
  const [submitError, setSubmitError] = useState('')
  const questions = assessment?.questions || []
  const totalMarks = questions.reduce((sum, item) => sum + item.marks, 0)
  const question = questions[currentQuestion]
  const answeredCount = questions.filter((item) => String(answers[item.id] || '').trim()).length
  const allAnswered = answeredCount === questions.length
  const isLastQuestion = currentQuestion === questions.length - 1

  function updateAnswer(value) {
    setAnswers((previous) => ({ ...previous, [question.id]: value }))
    setSubmitError('')
  }

  function startOnline(event) {
    event.preventDefault()
    if (!studentName.trim()) {
      setSubmitError('Enter your name before starting the assessment.')
      return
    }
    setSubmitted(false)
    setStarted(true)
    setSubmitError('')
  }

  async function submitTest(event) {
    event.preventDefault()
    if (!allAnswered) {
      setSubmitError('Please answer every question before submitting.')
      return
    }
    setSubmitting(true)
    setSubmitError('')
    try {
      await createOnlineSubmission(assessment.id, answers, studentName.trim())
      setSubmitted(true)
      setSubmissionMode('online')
    } catch (error) {
      setSubmitError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function submitAnswerSheet() {
    if (!studentName.trim()) {
      setSubmitError('Enter your name before submitting your answer sheet.')
      return
    }
    if (!answerSheet) {
      setSubmitError('Choose an answer sheet before submitting.')
      return
    }
    setSubmitting(true)
    setSubmitError('')
    try {
      await createOfflineSubmission(assessment.id, answerSheet, studentName.trim())
      setSubmitted(true)
      setSubmissionMode('offline')
    } catch (error) {
      setSubmitError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  function selectAnswerSheet(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > 20 * 1024 * 1024) {
      setAnswerSheet(null)
      setSubmitError('Files must be 20 MB or smaller.')
      return
    }
    if (!/\.(jpe?g|png|webp|pdf)$/i.test(file.name)) {
      setAnswerSheet(null)
      setSubmitError('Choose a JPG, PNG, WebP or PDF answer sheet.')
      return
    }
    setAnswerSheet(file)
    setSubmitted(false)
    setSubmissionMode('')
    setSubmitError('')
  }

  return (
    <main className="shared-test-shell">
      <header className="shared-test-header">
        <a className="shared-test-brand" href={window.location.pathname}>
          <span className="brand-mark"><Icon name="book" size={18} /></span>
          <span className="brand-name">Rachna Sagar</span>
        </a>
        <div className="shared-test-header-actions">
          <span>STUDENT WORKSPACE</span>
          <button className="theme-switcher" type="button" onClick={onToggleTheme} aria-label={`Switch to ${theme === 'day' ? 'dark' : 'light'} theme`} title={`Switch to ${theme === 'day' ? 'dark' : 'light'} theme`}><Icon name={theme === 'day' ? 'moon' : 'sun'} size={15} /><span>{theme === 'day' ? 'Dark' : 'Light'}</span></button>
        </div>
      </header>
      {loading && <div className="shared-test-message"><span className="loading-spinner" /> Loading test…</div>}
      {!loading && loadError && <section className="shared-test-message shared-test-error"><h1>Test unavailable</h1><p>{loadError}</p><a className="secondary-button" href={window.location.pathname}>Go to Rachna Sagar</a></section>}
      {!loading && !loadError && assessment && (
        <section className="shared-test-content shared-student-content">
          <div className="shared-student-heading"><div className="eyebrow">STUDENT WORKSPACE</div><h1>My assessment</h1><p>Take your time, read each question carefully.</p></div>
          <div className="student-assessment-card shared-student-assessment">
            <div className="student-assessment-main"><div className="assessment-icon"><Icon name="book" size={21} /></div><div><span className="class-tag">{assessment.className} · {assessment.subject}</span><h2>{assessment.title}</h2><p>{assessment.chapters.join(' · ') || 'Chapter assessment'}</p></div></div>
            <div className="assessment-details"><span><Icon name="file" size={15} />{questions.length} {questions.length === 1 ? 'question' : 'questions'}</span><span><Icon name="chart" size={15} />{totalMarks} total marks</span><span><Icon name="clock" size={15} />~{Math.max(10, questions.length * 3)} min</span></div>
          </div>
          {submitted && <div className="inline-success shared-submission-success"><span><Icon name="check" size={16} /></span><div><strong>{submissionMode === 'online' ? 'Online attempt submitted' : 'Answer sheet submitted'}</strong><p>Thank you, {studentName.trim()}. Your answers are ready for teacher review.</p></div></div>}
          {!started ? (
            <form className="shared-student-launch" onSubmit={startOnline}>
              <label className="field shared-student-name"><span>Your name <b>*</b></span><input required maxLength={120} autoComplete="name" value={studentName} onChange={(event) => { setStudentName(event.target.value); setSubmitted(false); setSubmissionMode(''); setSubmitError('') }} placeholder="Enter your full name" /></label>
              <div className="attempt-choice-grid shared-choice-grid">
                <section className="attempt-card online-card"><div className="attempt-card-top"><span className="attempt-card-icon online-icon"><Icon name="edit" size={19} /></span><span className="mode-label">OPTION 01</span></div><h2>Take it online</h2><p>Answer each question right here. Your progress is saved as you go.</p><div className="mode-features"><span><Icon name="check" size={14} /> One question at a time</span><span><Icon name="check" size={14} /> See your results when you&apos;re done</span></div><button className="primary-button" type="submit" disabled={!questions.length}>Start online attempt <Icon name="chevron" size={16} /></button></section>
                <section className="attempt-card offline-card"><div className="attempt-card-top"><span className="attempt-card-icon offline-icon"><Icon name="upload" size={19} /></span><span className="mode-label">OPTION 02</span></div><h2>Work on paper</h2><p>Print the question sheet, write your answers, then upload a photo or scan.</p><div className="mode-features"><span><Icon name="check" size={14} /> Work at your own pace</span><span><Icon name="check" size={14} /> Teacher-marked and reviewed</span></div><button className="secondary-button" type="button" onClick={() => window.print()}><Icon name="printer" size={16} /> Print question sheet</button><label className="upload-link shared-file-picker"><Icon name="upload" size={15} />{answerSheet ? answerSheet.name : 'Upload offline assessment'}<input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" onChange={selectAnswerSheet} aria-label="Upload offline assessment" /></label>{answerSheet && !(submitted && submissionMode === 'offline') && <button className="primary-button shared-submit-upload" type="button" onClick={submitAnswerSheet} disabled={submitting || !studentName.trim()}>{submitting ? 'Submitting…' : 'Submit answer sheet'} <Icon name="chevron" size={15} /></button>}</section>
              </div>
              {submitError && <p className="shared-test-submit-error" role="alert">{submitError}</p>}
              <div className="student-note shared-student-note"><span>ⓘ</span><p><strong>Before you begin</strong> Make sure you have a quiet space and enough time to complete your assessment.</p></div>
            </form>
          ) : !submitted && (
            <form className="shared-test-card shared-test-question" onSubmit={submitTest}>
              <div className="shared-test-progress">
                <span>QUESTION {String(currentQuestion + 1).padStart(2, '0')} / {String(questions.length).padStart(2, '0')}</span>
                <span>{answeredCount} answered</span>
              </div>
              <div className="progress-track"><span style={{ width: `${questions.length ? answeredCount / questions.length * 100 : 0}%` }} /></div>
              {question && <>
                <div className="shared-test-question-meta"><span>{question.type}</span><strong>{question.marks} {question.marks === 1 ? 'mark' : 'marks'}</strong></div>
                <h2>{question.text}</h2>
                {question.options
                  ? <div className="shared-test-options">{question.options.map((option) => <button key={option} type="button" className={`shared-test-option ${answers[question.id] === option ? 'chosen' : ''}`} onClick={() => updateAnswer(option)}><span className="radio-dot" />{option}</button>)}</div>
                  : <textarea className="shared-test-answer" value={answers[question.id] || ''} onChange={(event) => updateAnswer(event.target.value)} placeholder="Type your answer here..." rows={6} />}
              </>}
              {submitError && <p className="shared-test-submit-error" role="alert">{submitError}</p>}
              <div className="shared-test-controls">
                <button className="secondary-button" type="button" onClick={() => setCurrentQuestion((index) => Math.max(0, index - 1))} disabled={currentQuestion === 0}><Icon name="left" size={15} /> Previous</button>
                {isLastQuestion
                  ? <button className="primary-button" type="submit" disabled={submitting || !allAnswered}>{submitting ? 'Submitting…' : 'Submit test'} <Icon name="check" size={15} /></button>
                  : <button className="primary-button" type="button" onClick={() => setCurrentQuestion((index) => Math.min(questions.length - 1, index + 1))}>Next question <Icon name="chevron" size={15} /></button>}
              </div>
            </form>
          )}
          {started && !submitted && <button className="text-button shared-change-mode" type="button" onClick={() => { setStarted(false); setSubmitError('') }}>Change mode</button>}
          {!started && <PrintablePaper assessment={assessment} questions={questions} totalMarks={totalMarks} />}
        </section>
      )}
    </main>
  )
}
/* eslint-enable react/prop-types */

function App() {
  const sharedTestId = useMemo(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get('text') || params.get('test')
  }, [])
  const isSharedTestLink = Boolean(sharedTestId)
  const [theme, setTheme] = useState(() => {
    const savedTheme = window.localStorage.getItem('classnote-theme')
    return ['day', 'night'].includes(savedTheme) ? savedTheme : 'day'
  })
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [authMode, setAuthMode] = useState('login')
  const [authName, setAuthName] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [chapterDraft, setChapterDraft] = useState('')
  const [page, setPage] = useState('create')
  const [savedAssessments, setSavedAssessments] = useState([])
  const [sharedAssessment, setSharedAssessment] = useState(null)
  const [sharedTestLoading, setSharedTestLoading] = useState(isSharedTestLink)
  const [sharedTestError, setSharedTestError] = useState('')
  const [className, setClassName] = useState('Class 8')
  const [subject, setSubject] = useState('Science')
  const [book, setBook] = useState('Curious Science — Book 1')
  const [chapters, setChapters] = useState([])
  const [selectedIds, setSelectedIds] = useState([])
  const [typeFilter, setTypeFilter] = useState('All types')
  const [difficultyFilter, setDifficultyFilter] = useState('All levels')
  const [search, setSearch] = useState('')
  const [assessment, setAssessment] = useState(initialAssessment)
  const [assessmentSubmissions, setAssessmentSubmissions] = useState([])
  const [submissionsLoading, setSubmissionsLoading] = useState(false)
  const [reviewLoading, setReviewLoading] = useState(false)
  const [statusUpdatingId, setStatusUpdatingId] = useState(null)
  const [onlineAnswers, setOnlineAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [offlineSubmitted, setOfflineSubmitted] = useState(false)
  const [marks, setMarks] = useState({})
  const [marksSaved, setMarksSaved] = useState(false)
  const [toast, setToast] = useState('')
  const [apiConnected, setApiConnected] = useState(false)
  const [questionBanks, setQuestionBanks] = useState({})
  const [aiGenerating, setAiGenerating] = useState(false)
  const [manualOpen, setManualOpen] = useState(false)
  const [manualDraft, setManualDraft] = useState({
    chapter: '',
    type: 'Short answer',
    difficulty: 'Medium',
    marks: 3,
    text: '',
    options: ['', '', '', ''],
    correctAnswer: '',
  })
  const [submissionId, setSubmissionId] = useState(null)
  const [uploadedSheetUrl, setUploadedSheetUrl] = useState(null)
  const [markingMode, setMarkingMode] = useState('questions')
  const [overallScore, setOverallScore] = useState('')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem('classnote-theme', theme)
  }, [theme])

  const questions = assessment.questions
  const currentQuestionBank = useMemo(() => questionBanks[subject] || [], [questionBanks, subject])
  const availableChapters = chapters
  const totalMarks = questions.reduce((sum, question) => sum + question.marks, 0)
  const selectedSubmission = assessmentSubmissions.find((submission) => submission.id === submissionId) || null
  const filteredQuestions = useMemo(() => currentQuestionBank.filter((question) => (
    chapters.includes(question.chapter)
    && (typeFilter === 'All types' || question.type === typeFilter)
    && (difficultyFilter === 'All levels' || question.difficulty === difficultyFilter)
    && question.text.toLowerCase().includes(search.toLowerCase())
  )), [currentQuestionBank, chapters, typeFilter, difficultyFilter, search])

  const applySubmission = useCallback((submission) => {
    setSubmissionId(submission?.id || null)
    setOnlineAnswers(submission?.answers || {})
    setMarks(submission?.marks || {})
    setMarkingMode(submission?.scoreMode || 'questions')
    setOverallScore(String(submission?.totalScore ?? ''))
    setSubmitted(submission?.mode === 'online')
    setOfflineSubmitted(submission?.mode === 'offline')
    setUploadedSheetUrl(submission?.fileUrl ? uploadedFileUrl(submission.fileUrl) : null)
    setMarksSaved(Boolean(submission))
  }, [])

  useEffect(() => {
    let active = true
    let checking = false
    async function checkSession() {
      if (checking) return
      checking = true
      try {
        await getHealth()
        const result = await getCurrentUser()
        if (active) {
          setApiConnected(true)
          setUser((current) => current?.id === result.user?.id ? current : result.user)
        }
      } catch {
        if (active) setApiConnected(false)
      } finally {
        checking = false
        if (active) setAuthReady(true)
      }
    }
    checkSession()
    const intervalId = window.setInterval(checkSession, 10000)
    return () => {
      active = false
      window.clearInterval(intervalId)
    }
  }, [])

  useEffect(() => {
    if (!isSharedTestLink) return undefined
    let active = true
    getSharedAssessment(sharedTestId)
      .then((result) => {
        if (active) {
          setSharedAssessment(result)
          setSharedTestLoading(false)
          setApiConnected(true)
        }
      })
      .catch((error) => {
        if (active) {
          setSharedTestError(error.message)
          setSharedTestLoading(false)
        }
      })
    return () => { active = false }
  }, [isSharedTestLink, sharedTestId])

  useEffect(() => {
    let active = true
    async function loadSavedAssessment() {
      if (!user || isSharedTestLink) return
      try {
        const saved = await listAssessments()
        if (!active) return
        setSavedAssessments(saved)
        if (!saved.length) return
        const latest = await getAssessment(saved[0].id)
        if (!active) return
        setSavedAssessments((previous) => previous.map((item) => item.id === latest.id ? latest : item))
        setAssessment(latest)
        setClassName(latest.className)
        setSubject(latest.subject)
        setBook(latest.book)
        setChapters(latest.chapters)
        setSelectedIds(latest.questions.map((item) => item.id))
        setQuestionBanks((previous) => ({ ...previous, [latest.subject]: latest.questions }))
        const latestSubmission = [...(latest.submissions || [])].sort((first, second) => second.submittedAt.localeCompare(first.submittedAt))[0]
        setAssessmentSubmissions(latest.submissions || [])
        applySubmission(latestSubmission)
      } catch {
        if (active) setApiConnected(false)
      }
    }
    loadSavedAssessment()
    return () => { active = false }
  }, [user, isSharedTestLink, applySubmission])

  function notify(message) {
    setToast(message)
    window.setTimeout(() => setToast(''), 3200)
  }

  function getTestLink(assessmentId) {
    const url = new URL(window.location.href)
    url.search = ''
    url.hash = ''
    url.searchParams.set('text', assessmentId)
    return url.toString()
  }

  async function copyTestLink(assessmentId) {
    try {
      await navigator.clipboard.writeText(getTestLink(assessmentId))
      notify('Test link copied to clipboard.')
    } catch {
      notify('Could not copy automatically. Select and copy the test link.')
    }
  }

  function selectReviewSubmission(submission) {
    if (submission.id === submissionId) return
    if (submissionId && !marksSaved && !window.confirm('Discard unsaved marks for the current student?')) return
    applySubmission(submission)
  }

  async function loadAssessmentForReview(assessmentIdValue) {
    const assessmentId = Number(assessmentIdValue)
    if (!Number.isInteger(assessmentId) || assessmentId < 1 || assessmentId === assessment.id) return
    if (submissionId && !marksSaved && !window.confirm('Discard unsaved marks for the current student?')) return

    setReviewLoading(true)
    try {
      const selectedAssessment = await getAssessment(assessmentId)
      const submissions = selectedAssessment.submissions || []
      const latestSubmission = [...submissions].sort((first, second) => second.submittedAt.localeCompare(first.submittedAt))[0]
      setAssessment(selectedAssessment)
      setSavedAssessments((previous) => previous.map((item) => item.id === selectedAssessment.id ? selectedAssessment : item))
      setClassName(selectedAssessment.className)
      setSubject(selectedAssessment.subject)
      setBook(selectedAssessment.book)
      setChapters(selectedAssessment.chapters)
      setSelectedIds(selectedAssessment.questions.map((item) => item.id))
      setQuestionBanks((previous) => ({ ...previous, [selectedAssessment.subject]: selectedAssessment.questions }))
      setAssessmentSubmissions(submissions)
      applySubmission(latestSubmission)
      setPage('review')
    } catch (error) {
      notify(error.message)
    } finally {
      setReviewLoading(false)
    }
  }

  async function refreshAssessmentSubmissions() {
    if (!assessment.id) return
    setSubmissionsLoading(true)
    try {
      const submissions = await listAssessmentSubmissions(assessment.id)
      setAssessmentSubmissions(submissions)
      if (!submissions.some((submission) => submission.id === submissionId)) {
        applySubmission(submissions[0] || null)
      }
    } catch (error) {
      notify(error.message)
    } finally {
      setSubmissionsLoading(false)
    }
  }

  async function updateSavedAssessmentStatus(savedAssessment) {
    const isActive = savedAssessment.isActive === false
    setStatusUpdatingId(savedAssessment.id)
    try {
      const updatedAssessment = await updateAssessmentStatus(savedAssessment.id, isActive)
      setSavedAssessments((previous) => previous.map((item) => item.id === updatedAssessment.id ? updatedAssessment : item))
      if (assessment.id === updatedAssessment.id) setAssessment(updatedAssessment)
      notify(isActive
        ? 'Assessment activated. Students can open its test link.'
        : 'Assessment deactivated. Students can no longer open or submit its test.')
    } catch (error) {
      notify(error.message)
    } finally {
      setStatusUpdatingId(null)
    }
  }

  async function deleteSavedAssessment(savedAssessment) {
    const confirmed = window.confirm(
      `Delete "${savedAssessment.title}"? This will permanently remove the assessment, its student submissions, and uploaded answer sheets.`,
    )
    if (!confirmed) return

    try {
      const result = await deleteAssessment(savedAssessment.id)
      setSavedAssessments((previous) => previous.filter((item) => item.id !== savedAssessment.id))
      if (assessment.id === savedAssessment.id) {
        const deletedQuestionIds = new Set(savedAssessment.questions.map((item) => item.id))
        setQuestionBanks((previous) => ({
          ...previous,
          [savedAssessment.subject]: (previous[savedAssessment.subject] || []).filter((item) => !deletedQuestionIds.has(item.id)),
        }))
        setAssessment(initialAssessment)
        setClassName(initialAssessment.className)
        setSubject(initialAssessment.subject)
        setBook(initialAssessment.book)
        setChapters([])
        setSelectedIds([])
        setOnlineAnswers({})
        setSubmitted(false)
        setOfflineSubmitted(false)
        setMarks({})
        setMarksSaved(false)
        setSubmissionId(null)
        setAssessmentSubmissions([])
        setUploadedSheetUrl(null)
        setPage('create')
      }
      notify(result.cleanupWarnings?.length
        ? 'Assessment deleted, but some uploaded answer sheets could not be removed.'
        : 'Assessment deleted.')
    } catch (error) {
      notify(error.message)
    }
  }

  async function submitAuth(event) {
    event.preventDefault()
    setAuthBusy(true)
    try {
      const result = authMode === 'register'
        ? await registerUser(authName, authEmail, authPassword)
        : await loginUser(authEmail, authPassword)
      setUser(result.user)
      setAuthPassword('')
      setApiConnected(true)
    } catch (error) {
      notify(error.message)
    } finally {
      setAuthBusy(false)
    }
  }

  async function retryConnection() {
    try {
      await getHealth()
      const result = await getCurrentUser()
      setApiConnected(true)
      setUser((current) => current?.id === result.user?.id ? current : result.user)
    } catch (error) {
      setApiConnected(false)
      notify(error.message)
    }
  }

  async function handleLogout() {
    try {
      await logoutUser()
      setUser(null)
      setAssessment(initialAssessment)
      setClassName(initialAssessment.className)
      setSubject(initialAssessment.subject)
      setBook(initialAssessment.book)
      setChapters([])
      setSelectedIds([])
      setQuestionBanks({})
      setSavedAssessments([])
      setAssessmentSubmissions([])
      setSubmissionId(null)
      setOnlineAnswers({})
      setMarks({})
      setUploadedSheetUrl(null)
      setSubmitted(false)
      setOfflineSubmitted(false)
      setPage('create')
    } catch (error) {
      notify(error.message)
    }
  }

  function changeSubject(nextSubject) {
    setSubject(nextSubject)
    setBook(subjectBooks[nextSubject][0])
    setChapters([])
    setChapterDraft('')
    setSelectedIds([])
  }

  function addChapter(event) {
    event.preventDefault()
    const chapter = chapterDraft.trim()
    if (!chapter) return
    if (chapter.length > 160) {
      notify('Chapter names must be 160 characters or fewer.')
      return
    }
    if (chapters.some((item) => item.toLowerCase() === chapter.toLowerCase())) {
      notify('That chapter is already added.')
      return
    }
    if (chapters.length >= 20) {
      notify('Add no more than 20 chapters.')
      return
    }
    setChapters((previous) => [...previous, chapter])
    setChapterDraft('')
  }

  function toggleChapter(chapter) {
    const removing = chapters.includes(chapter)
    setChapters((previous) => removing ? previous.filter((item) => item !== chapter) : [...previous, chapter])
    if (removing) {
      setSelectedIds((previous) => previous.filter((id) => currentQuestionBank.find((item) => item.id === id)?.chapter !== chapter))
    }
  }

  function toggleQuestion(id) {
    setSelectedIds((previous) => previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id])
  }

  async function deleteQuestion(question) {
    const isSavedQuestion = assessment.id && assessment.questions.some((item) => item.id === question.id)
    if (isSavedQuestion) {
      try {
        const updatedAssessment = await deleteAssessmentQuestion(assessment.id, question.id)
        setAssessment(updatedAssessment)
        setSavedAssessments((previous) => previous.map((item) => item.id === updatedAssessment.id ? updatedAssessment : item))
      } catch (error) {
        notify(error.message)
        return
      }
    }
    setQuestionBanks((previous) => ({
      ...previous,
      [subject]: (previous[subject] || []).filter((item) => item.id !== question.id),
    }))
    setSelectedIds((previous) => previous.filter((id) => id !== question.id))
    setOnlineAnswers((previous) => {
      const updatedAnswers = { ...previous }
      delete updatedAnswers[question.id]
      return updatedAnswers
    })
    notify('Question deleted.')
  }

  async function generateAssessment() {
    const selectedQuestions = currentQuestionBank.filter((question) => selectedIds.includes(question.id))
    if (!selectedQuestions.length) {
      notify('Select at least one question to create your assessment.')
      return
    }
    const draft = {
      title: `${chapters.length ? chapters[0] : subject} · Chapter check`,
      className,
      subject,
      book,
      chapters: [...chapters],
      questions: selectedQuestions,
    }
    try {
      const savedAssessment = await saveAssessment(draft)
      setAssessment(savedAssessment)
      setAssessmentSubmissions([])
      applySubmission(null)
      setSavedAssessments((previous) => [savedAssessment, ...previous.filter((item) => item.id !== savedAssessment.id)])
      let savedQuestionIndex = 0
      const selectedQuestionIds = new Set(selectedIds)
      const savedQuestionBank = currentQuestionBank.map((question) => (
        selectedQuestionIds.has(question.id)
          ? savedAssessment.questions[savedQuestionIndex++]
          : question
      ))
      setQuestionBanks((previous) => ({ ...previous, [subject]: savedQuestionBank }))
      setSelectedIds(savedAssessment.questions.map((question) => question.id))
    } catch (error) {
      notify(error.message)
      return
    }
    setOnlineAnswers({})
    setSubmitted(false)
    setOfflineSubmitted(false)
    setMarks({})
    setMarksSaved(false)
    setSubmissionId(null)
    setUploadedSheetUrl(null)
    setMarkingMode('questions')
    setOverallScore('')
    notify('Your assessment is ready to print and share.')
  }

  async function addAiQuestions() {
    if (!chapters.length) {
      notify('Select at least one chapter before generating questions.')
      return
    }
    setAiGenerating(true)
    try {
      const result = await generateQuestions({
        className,
        subject,
        book,
        chapters,
        count: 5,
        questionTypes: typeFilter === 'All types' ? ['Multiple choice', 'Short answer', 'Long answer'] : [typeFilter],
        difficulties: difficultyFilter === 'All levels' ? ['Easy', 'Medium', 'Hard'] : [difficultyFilter],
      })
      const generated = result.questions.map((item) => ({ ...item, id: `ai-${crypto.randomUUID()}` }))
      setQuestionBanks((previous) => ({ ...previous, [subject]: [...(previous[subject] || []), ...generated] }))
      setSelectedIds((previous) => [...previous, ...generated.map((item) => item.id)])
      notify(`${generated.length} Gemini questions added. Review them before generating your assessment.`)
    } catch (error) {
      notify(error.message)
    } finally {
      setAiGenerating(false)
    }
  }

  function addManualQuestion(event) {
    event.preventDefault()
    if (!chapters.length) {
      notify('Select a chapter before adding a question.')
      return
    }
    if (!manualDraft.text.trim()) {
      notify('Enter the question text.')
      return
    }
    const options = manualDraft.type === 'Multiple choice' ? manualDraft.options.map((option) => option.trim()).filter(Boolean) : undefined
    if (manualDraft.type === 'Multiple choice' && (options.length < 2 || !options.includes(manualDraft.correctAnswer))) {
      notify('Add at least two options and choose the correct answer.')
      return
    }
    const newQuestion = {
      id: `manual-${crypto.randomUUID()}`,
      chapter: manualDraft.chapter || chapters[0],
      type: manualDraft.type,
      difficulty: manualDraft.difficulty,
      marks: Number(manualDraft.marks),
      text: manualDraft.text.trim(),
      ...(manualDraft.type === 'Multiple choice' ? { options, correctAnswer: manualDraft.correctAnswer } : {}),
    }
    setQuestionBanks((previous) => ({ ...previous, [subject]: [...(previous[subject] || []), newQuestion] }))
    setSelectedIds((previous) => [...previous, newQuestion.id])
    setManualDraft({ chapter: chapters[0], type: 'Short answer', difficulty: 'Medium', marks: 3, text: '', options: ['', '', '', ''], correctAnswer: '' })
    setManualOpen(false)
    notify('Teacher-authored question added to the assessment.')
  }

  async function saveMarks() {
    if (!submissionId) {
      notify('A student submission is needed before marks can be saved.')
      return
    }
    const updatedMarks = Object.fromEntries(questions.map((item) => [item.id, markValue(item)]))
    const payload = markingMode === 'overall'
      ? { totalScore: Number(overallScore) }
      : { marks: updatedMarks }
    try {
      const saved = await saveSubmissionMarks(submissionId, payload)
      setAssessmentSubmissions((previous) => previous.map((item) => item.id === saved.id ? saved : item))
      setMarks(saved.marks)
      setMarkingMode(saved.scoreMode)
      setOverallScore(String(saved.totalScore))
      setMarksSaved(true)
      notify('Marks and feedback saved.')
    } catch (error) {
      notify(error.message)
    }
  }

  function markValue(question) {
    const value = marks[question.id]
    return value === undefined ? 0 : Number(value)
  }

  const awardedMarks = questions.reduce((sum, question) => sum + markValue(question), 0)
  const reportScore = markingMode === 'overall' ? Number(overallScore) || 0 : awardedMarks

  if (isSharedTestLink) {
    return <SharedTestPage
      assessment={sharedAssessment}
      loading={sharedTestLoading}
      loadError={sharedTestError}
      theme={theme}
      onToggleTheme={() => setTheme((current) => current === 'day' ? 'night' : 'day')}
    />
  }

  if (!authReady) {
    return <main className="auth-page"><section className="auth-card"><span className="brand-mark"><Icon name="book" size={20} /></span><h1>Loading your workspace</h1></section></main>
  }

  if (!user) {
    return (
      <main className="auth-page">
        <form className="auth-card" onSubmit={submitAuth}>
          <span className="brand-mark"><Icon name="book" size={20} /></span>
          <div className="eyebrow">RACHNA SAGAR WORKSPACE</div>
          <h1>{authMode === 'register' ? 'Create your account' : 'Welcome back'}</h1>
          <p>Sign in to save assessments</p>
          {!apiConnected && <div className="auth-warning"><button type="button" onClick={retryConnection}>Retry connection</button></div>}
          {authMode === 'register' && <label className="field"><span>Your name</span><input autoComplete="name" required maxLength={120} value={authName} onChange={(event) => setAuthName(event.target.value)} /></label>}
          <label className="field"><span>Email</span><input type="email" autoComplete="email" required maxLength={254} value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} /></label>
          <label className="field"><span>Password</span><input type="password" autoComplete={authMode === 'register' ? 'new-password' : 'current-password'} required minLength={8} maxLength={128} value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} /></label>
          <button className="primary-button auth-submit" type="submit" disabled={authBusy || !apiConnected}>{authBusy ? 'Please wait…' : authMode === 'register' ? 'Create account' : 'Log in'}</button>
          <button className="text-button auth-toggle" type="button" onClick={() => setAuthMode((mode) => mode === 'login' ? 'register' : 'login')}>
            {authMode === 'register' ? 'Already have an account? Log in' : 'New here? Create an account'}
          </button>
        </form>
        {toast && <div className="toast-message" role="status"><span>!</span>{toast}</div>}
      </main>
    )
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setPage('create') }}>
          <span className="brand-mark"><Icon name="book" size={20} /></span>
          <span className="brand-name">Rachna Sagar</span>
        </a>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          <button className={`nav-item ${page === 'create' ? 'active' : ''}`} onClick={() => setPage('create')}><Icon name="edit" />Create assessment</button>
          <button className={`nav-item ${page === 'library' ? 'active' : ''}`} onClick={() => setPage('library')}><Icon name="file" />Saved assessments</button>
          <button className={`nav-item ${page === 'review' ? 'active' : ''}`} onClick={() => setPage('review')}><Icon name="chart" />Review &amp; results</button>
        </nav>
        <div className="sidebar-bottom">
          <button className="profile-button" onClick={handleLogout} aria-label={`Log out ${user.name}`}><span className="profile-avatar">{user.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span><span className="profile-name"><strong>{user.name}</strong><small>Log out</small></span></button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><Icon name="chevron" size={13} /><strong>{page === 'create' ? 'Create assessment' : page === 'library' ? 'Saved assessments' : 'Review & results'}</strong></div>
          <div className="topbar-right"><span className="term-label"><span className={apiConnected ? 'green-dot' : 'status-dot-offline'} />{apiConnected ? 'API connected' : 'Backend offline'}</span><button className="theme-switcher" onClick={() => setTheme((current) => current === 'day' ? 'night' : 'day')} aria-label={`Switch to ${theme === 'day' ? 'dark' : 'light'} theme`} title={`Switch to ${theme === 'day' ? 'dark' : 'light'} theme`}><Icon name={theme === 'day' ? 'moon' : 'sun'} size={15} /><span>{theme === 'day' ? 'Dark' : 'Light'}</span></button></div>
        </header>

        {page === 'create' && (
          <section className="page-content">
            <div className="page-heading heading-with-action">
              <div><div className="eyebrow">ASSESSMENT BUILDER</div><h1>Create an assessment</h1><p>Build a thoughtful question paper for your students.</p></div>
            </div>
            <div className="stepper">
              <div className="step active-step"><span>1</span><div><strong>Set up</strong><small>Choose your class &amp; chapters</small></div></div>
              <div className="step-line" />
              <div className="step active-step"><span>2</span><div><strong>Select questions</strong><small>Build your question paper</small></div></div>
              <div className="step-line" />
              <div className="step"><span>3</span><div><strong>Share &amp; assess</strong><small>Print or assign to students</small></div></div>
            </div>

            <div className="builder-layout">
              <div className="builder-main">
                <section className="panel setup-panel">
                  <div className="panel-heading"><div className="section-number">01</div><div><h2>Assessment details</h2><p>Tell us what your students are learning.</p></div></div>
                  <div className="fields-grid">
                    <label className="field"><span>Class <b>*</b></span><select value={className} onChange={(event) => setClassName(event.target.value)}><option>Class 6</option><option>Class 7</option><option>Class 8</option><option>Class 9</option><option>Class 10</option></select></label>
                    <label className="field"><span>Subject <b>*</b></span><select value={subject} onChange={(event) => changeSubject(event.target.value)}><option>Science</option><option>Mathematics</option><option>English</option><option>Social Studies</option></select></label>
                    <label className="field field-full"><span>Book / curriculum <b>*</b></span><select value={book} onChange={(event) => setBook(event.target.value)}>{subjectBooks[subject].map((bookName) => <option key={bookName}>{bookName}</option>)}</select></label>
                  </div>
                  <div className="chapter-label"><span>Chapters <b>*</b></span><small>Add one or more chapters for Gemini</small></div>
                  <form className="chapter-entry" onSubmit={addChapter}><input aria-label="Chapter name" maxLength={160} value={chapterDraft} onChange={(event) => setChapterDraft(event.target.value)} placeholder="Enter a chapter name" /><button className="secondary-button" type="submit">Add chapter</button></form>
                  <div className="chapter-list">{availableChapters.map((chapter) => <button type="button" key={chapter} className="chapter-chip selected" onClick={() => toggleChapter(chapter)} aria-label={`Remove ${chapter}`}><span className="chip-check"><Icon name="check" size={12} /></span>{chapter}</button>)}</div>
                </section>

                <section className="panel question-panel">
                  <div className="question-panel-heading"><div className="panel-heading"><div className="section-number">02</div><div><h2>Choose questions</h2><p>Generate original questions with Gemini AI or add your own.</p></div></div><div className="selected-count"><strong>{selectedIds.length}</strong> selected</div></div>
                  <div className="filter-toolbar">
                    <label className="search-field"><Icon name="search" size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search questions..." aria-label="Search questions" /></label>
                    <select aria-label="Filter by question type" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}><option>All types</option><option>Multiple choice</option><option>Short answer</option><option>Long answer</option></select>
                    <select aria-label="Filter by difficulty" value={difficultyFilter} onChange={(event) => setDifficultyFilter(event.target.value)}><option>All levels</option><option>Easy</option><option>Medium</option><option>Hard</option></select>
                  </div>
                  <div className="question-actions"><button className="secondary-button" onClick={() => { setManualDraft((previous) => ({ ...previous, chapter: chapters[0] || '' })); setManualOpen(true) }}>+ Add manually</button><button className="ai-generate-button" onClick={addAiQuestions} disabled={aiGenerating || !apiConnected || !chapters.length}>{aiGenerating ? <><span className="loading-spinner" /> Generating…</> : <>✦ Generate with Gemini</>}</button></div>
                  <div className="question-list">
                    {filteredQuestions.length ? filteredQuestions.map((item) => {
                      const savedInCurrentAssessment = assessment.id && assessment.questions.some((question) => question.id === item.id)
                      const hasSubmissions = Boolean(savedInCurrentAssessment && assessment.submissions?.length)
                      const isLastQuestion = Boolean(savedInCurrentAssessment && assessment.questions.length <= 1)
                      const deletionBlocked = hasSubmissions || isLastQuestion
                      const deleteTitle = hasSubmissions
                        ? 'Questions cannot be deleted after students submit this assessment.'
                        : isLastQuestion ? 'An assessment must keep at least one question.' : 'Delete question'
                      return <div key={item.id} className="question-row-container">
                        <button className={`question-row ${selectedIds.includes(item.id) ? 'question-selected' : ''}`} onClick={() => toggleQuestion(item.id)}>
                          <span className={`custom-checkbox ${selectedIds.includes(item.id) ? 'checked' : ''}`}>{selectedIds.includes(item.id) && <Icon name="check" size={12} />}</span>
                          <span className="question-copy"><span className="question-tags"><span className="chapter-tag">{item.chapter}</span><span className={`difficulty-tag ${item.difficulty.toLowerCase()}`}>{item.difficulty}</span></span><span className="question-text">{item.text}</span></span>
                          <span className="question-meta"><span>{item.type}</span><strong>{item.marks} {item.marks === 1 ? 'mark' : 'marks'}</strong></span>
                        </button>
                        <button type="button" className="question-delete-button" onClick={() => deleteQuestion(item)} disabled={deletionBlocked} aria-label={deletionBlocked ? `${deleteTitle} ${item.text}` : `Delete question: ${item.text}`} title={deleteTitle}>
                          <Icon name="trash" size={15} />
                        </button>
                      </div>
                    }) : <div className="empty-state">{currentQuestionBank.length ? 'No questions match those filters. Try another chapter or search.' : 'No questions yet. Add a chapter and use Generate with Gemini to create your question bank.'}</div>}
                  </div>
                  <div className="question-footer"><span>Showing {filteredQuestions.length} questions</span><button className="text-button" onClick={() => setSelectedIds(filteredQuestions.map((item) => item.id))}>Select all shown</button></div>
                </section>
                <div className="builder-action"><div><strong>{selectedIds.length} questions selected</strong><span>Estimated time: about {Math.max(10, selectedIds.length * 3)} minutes</span></div><button className="primary-button" onClick={generateAssessment}>Generate assessment <Icon name="chevron" size={16} /></button></div>
              </div>

              <aside className="builder-aside">
                <div className="summary-card">
                  <div className="summary-top"><div className="summary-icon"><Icon name="file" size={19} /></div><span className="draft-badge"><span />DRAFT</span></div>
                  <h3>Your assessment</h3><p>A quick overview of your question paper.</p>
                  <div className="summary-rule" />
                  <div className="summary-stat"><span>Questions</span><strong>{selectedIds.length}</strong></div>
                  <div className="summary-stat"><span>Total marks</span><strong>{currentQuestionBank.filter((item) => selectedIds.includes(item.id)).reduce((sum, item) => sum + item.marks, 0)} marks</strong></div>
                  <div className="summary-stat"><span>Chapters</span><strong>{chapters.length} selected</strong></div>
                </div>
              </aside>
            </div>

            <section className="generated-panel panel">
              <div className="generated-copy"><span className="generated-icon"><Icon name={assessment.id ? 'check' : 'edit'} size={17} /></span><div><strong>{assessment.id ? 'Assessment generated' : 'No assessment generated yet'}</strong><p>{assessment.id ? `${assessment.title} · ${assessment.questions.length} questions · ${totalMarks} marks` : 'Generate questions and save your first assessment to print or share.'}</p></div></div>
              {assessment.id && <div className="generated-actions"><button className="secondary-button" onClick={() => window.print()}><Icon name="printer" size={16} /> Print question paper</button><button className="secondary-button" onClick={() => window.print()}><Icon name="download" size={16} /> Save as PDF</button><button className="secondary-button" onClick={() => copyTestLink(assessment.id)} disabled={assessment.isActive === false} title={assessment.isActive === false ? 'Activate this assessment to share its test link.' : 'Copy test link'}><Icon name="link" size={16} /> {assessment.isActive === false ? 'Test deactivated' : 'Copy test link'}</button></div>}
            </section>
            {assessment.id && <PrintablePaper assessment={assessment} questions={questions} totalMarks={totalMarks} />}
          </section>
        )}

        {page === 'library' && (
          <section className="page-content library-page">
            <div className="page-heading heading-with-action">
              <div><div className="eyebrow">ASSESSMENT LIBRARY</div><h1>Saved assessments</h1><p>All your created tests, ready to share with students.</p></div>
              <button className="primary-button" onClick={() => setPage('create')}><Icon name="edit" size={15} /> Create assessment</button>
            </div>
            {savedAssessments.length ? (
              <div className="saved-assessment-list">
                {savedAssessments.map((item) => {
                  const marksTotal = item.questions.reduce((sum, questionItem) => sum + questionItem.marks, 0)
                  return <article className="saved-assessment-card" key={item.id}>
                    <div className="saved-assessment-card-top">
                      <div className="assessment-icon"><Icon name="file" size={19} /></div>
                      <div className="saved-assessment-heading"><h2>{item.title}</h2><p>{item.className} · {item.subject} · {item.book}</p></div>
                      <span className={`assessment-status-pill ${item.isActive === false ? 'inactive' : 'active'}`}>{item.isActive === false ? 'INACTIVE' : 'ACTIVE'}</span>
                      <span className="saved-assessment-date">{new Date(item.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="saved-assessment-details">
                      <span>{item.questions.length} questions</span><span>{marksTotal} marks</span><span>{item.chapters.join(' · ')}</span>
                    </div>
                    <label className="share-link-field"><span>SHAREABLE TEST LINK</span><input className="share-link-input" aria-label={`Test link for ${item.title}`} readOnly value={getTestLink(item.id)} onFocus={(event) => event.currentTarget.select()} /></label>
                    {item.isActive === false && <p className="assessment-inactive-note">This assessment is hidden from students until activated.</p>}
                    <div className="saved-assessment-actions">
                      <button className="secondary-button" onClick={() => copyTestLink(item.id)} disabled={item.isActive === false} title={item.isActive === false ? 'Activate this assessment to share its test link.' : 'Copy test link'}><Icon name="download" size={14} /> Copy test link</button>
                      {item.isActive === false
                        ? <button className="primary-button" type="button" disabled title="Activate this assessment before opening its student test.">Assessment inactive</button>
                        : <a className="primary-button" href={getTestLink(item.id)} target="_blank" rel="noreferrer">Open student test <Icon name="chevron" size={14} /></a>}
                      <button className="secondary-button assessment-status-button" onClick={() => updateSavedAssessmentStatus(item)} disabled={statusUpdatingId === item.id}>{statusUpdatingId === item.id ? 'Updating…' : item.isActive === false ? 'Activate' : 'Deactivate'}</button>
                      <button className="secondary-button assessment-delete-button" onClick={() => deleteSavedAssessment(item)}><Icon name="trash" size={14} /> Delete</button>
                    </div>
                  </article>
                })}
              </div>
            ) : <div className="empty-state panel library-empty">No saved assessments yet. Create and generate an assessment to see it here.</div>}
          </section>
        )}

        {page === 'review' && !assessment.id && (
          <section className="page-content review-page"><div className="empty-state panel">Save an assessment before reviewing results.</div></section>
        )}

        {page === 'review' && assessment.id && (
          <section className="page-content review-page">
            <div className="page-heading heading-with-action review-page-heading">
              <div><div className="eyebrow">TEACHER WORKSPACE</div><h1>Review &amp; results</h1><p>Review every student attempt and record marks.</p></div>
              <div className="review-page-actions">
                <label className="review-assessment-picker"><span>ASSESSMENT</span><select value={assessment.id} onChange={(event) => loadAssessmentForReview(event.target.value)} disabled={reviewLoading}>{savedAssessments.map((item) => <option value={item.id} key={item.id}>{item.title}</option>)}</select></label>
              </div>
            </div>
            <section className="panel attempt-history">
              <div className="attempt-history-heading">
                <div><h2>Student attempts</h2><p>{assessmentSubmissions.length} submission{assessmentSubmissions.length === 1 ? '' : 's'} for this assessment</p></div>
                <button className="secondary-button" onClick={refreshAssessmentSubmissions} disabled={submissionsLoading}><Icon name="clock" size={14} /> {submissionsLoading ? 'Refreshing…' : 'Refresh'}</button>
              </div>
              {assessmentSubmissions.length ? (
                <div className="attempt-record-list">
                  {assessmentSubmissions.map((record) => (
                    <button type="button" className={`attempt-record ${record.id === submissionId ? 'active' : ''}`} key={record.id} onClick={() => selectReviewSubmission(record)} aria-pressed={record.id === submissionId}>
                      <span className="attempt-record-avatar">{(record.studentName || 'Student').split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span>
                      <span className="attempt-record-main"><strong>{record.studentName || 'Student'}</strong><small>{record.mode === 'offline' ? 'Offline answer sheet' : 'Online attempt'} · {new Date(record.submittedAt).toLocaleString()}</small></span>
                      <span className="attempt-record-score"><strong>{record.totalScore ?? 0} / {totalMarks}</strong><small>{record.scoreMode === 'overall' ? 'Overall score' : 'Recorded score'}</small></span>
                    </button>
                  ))}
                </div>
              ) : <div className="attempt-history-empty">{submissionsLoading ? 'Loading student records…' : 'No students have submitted this assessment yet.'}</div>}
            </section>
            {selectedSubmission ? <>
              <div className="review-summary-grid">
                <div className="review-summary-card"><span className="review-summary-icon purple"><Icon name="file" size={18} /></span><span>ASSESSMENT</span><strong>{assessment.title}</strong><small>{assessment.className} · {assessment.subject}</small></div>
                <div className="review-summary-card"><span className="review-summary-icon mint"><Icon name="edit" size={18} /></span><span>STUDENT ATTEMPT</span><strong>{selectedSubmission.studentName || 'Student'}</strong><small>{submitted ? 'Online attempt' : 'Offline answer sheet'} · {new Date(selectedSubmission.submittedAt).toLocaleDateString()}</small></div>
                <div className="review-summary-card"><span className="review-summary-icon peach"><Icon name="chart" size={18} /></span><span>FINAL SCORE</span><strong>{reportScore}<small className="score-total"> / {totalMarks}</small></strong><small>{marksSaved ? 'Results are up to date' : 'Unsaved changes'}</small></div>
              </div>
              {offlineSubmitted && <div className="uploaded-sheet-banner"><span className="upload-banner-icon"><Icon name="file" size={19} /></span><div><strong>Handwritten answer sheet uploaded</strong><p>{selectedSubmission.originalFilename || 'Student answer sheet'} · Ready for teacher review</p></div><button onClick={() => { if (uploadedSheetUrl) window.open(uploadedSheetUrl, '_blank', 'noopener,noreferrer') }}>View submission</button></div>}
              <div className="review-layout">
                <section className="panel marking-panel">
                  <div className="review-panel-heading"><div><h2>Mark this assessment</h2><p>Score the whole paper or enter marks question by question.</p></div><div className="marking-mode-switch"><button className={markingMode === 'questions' ? 'selected' : ''} onClick={() => { if (markingMode !== 'questions') { setMarkingMode('questions'); setMarksSaved(false) } }}>By question</button><button className={markingMode === 'overall' ? 'selected' : ''} onClick={() => { if (markingMode !== 'overall') { setOverallScore(String(awardedMarks)); setMarkingMode('overall'); setMarksSaved(false) } }}>Overall score</button></div></div>
                  {markingMode === 'questions' ? <div className="marking-list">{questions.map((item, index) => <div className="marking-row" key={item.id}><div className="marking-number">{String(index + 1).padStart(2, '0')}</div><div className="marking-question"><span className="marking-chapter">{item.chapter}</span><strong>{item.text}</strong>{submitted && item.correctAnswer && <small className="student-answer"><b>{onlineAnswers[item.id] === item.correctAnswer ? 'Correct' : 'Not quite'}</b> · Correct answer: {item.correctAnswer}</small>}{submitted && <small className="student-answer"><b>Student answer:</b> {onlineAnswers[item.id] || 'No answer provided'}</small>}{offlineSubmitted && !submitted && <small className="student-answer">Review the uploaded answer sheet for this response.</small>}</div><label className="mark-input-wrap"><input type="number" min="0" max={item.marks} value={marks[item.id] ?? ''} onChange={(event) => { const next = event.target.value; setMarks((previous) => ({ ...previous, [item.id]: next === '' ? '' : Math.min(item.marks, Math.max(0, Number(next))) })); setMarksSaved(false) }} placeholder="—" aria-label={`Marks for question ${index + 1}`} /><span>/ {item.marks}</span></label></div>)}</div> : <div className="overall-score-entry"><div><strong>Final score</strong><p>Enter the student&apos;s total marks for this assessment. The per-question breakdown will remain ungraded.</p></div><label><input type="number" min="0" max={totalMarks} step="1" value={overallScore} onChange={(event) => { setOverallScore(event.target.value); setMarksSaved(false) }} aria-label="Overall marks awarded" /><span>/ {totalMarks}</span></label></div>}
                  <div className="marking-footer"><span>Total awarded <strong>{markingMode === 'overall' ? Number(overallScore) || 0 : awardedMarks} / {totalMarks}</strong></span><button className="primary-button" onClick={saveMarks}>Save marks <Icon name="check" size={15} /></button></div>
                </section>
                <aside className="panel report-panel"><div className="report-heading"><div><h2>Assessment report</h2><p>{markingMode === 'overall' ? 'Overall score summary' : 'Question-wise marks overview'}</p></div><span className="report-menu">···</span></div><div className="report-score"><div className="score-ring" style={{ '--score': `${totalMarks ? reportScore / totalMarks * 100 : 0}%` }}><div><strong>{reportScore}</strong><span>of {totalMarks}</span></div></div><div className="score-caption"><strong>{totalMarks ? Math.round(reportScore / totalMarks * 100) : 0}%</strong><span>Overall score</span><small>{marksSaved ? 'Results are up to date' : 'Unsaved changes'}</small></div></div><div className="chart-title"><strong>Marks per question</strong><span>{markingMode === 'overall' ? 'OVERALL ONLY' : 'AWARDED / TOTAL'}</span></div>{markingMode === 'questions' ? <div className="bar-chart">{questions.map((item, index) => { const value = markValue(item); return <div className="bar-column" key={item.id}><div className="bar-value">{value}/{item.marks}</div><div className="bar-track"><span style={{ height: `${Math.max(5, value / item.marks * 100)}%` }} /></div><span className="bar-label">Q{index + 1}</span></div> })}</div> : <div className="overall-chart-note">Question-level marks were not recorded for this score.</div>}{markingMode === 'questions' && <div className="report-legend"><span><i className="legend-dot" /> Marks awarded</span><span><i className="legend-dot total-dot" /> Total marks</span></div>}<div className="report-feedback"><span>✦</span><p><strong>Thoughtful feedback matters</strong><br />A kind note can make a student&apos;s day.</p></div></aside>
              </div>
            </> : assessmentSubmissions.length > 0 && !submissionsLoading && <div className="empty-state panel">Select a student attempt above to review and mark it.</div>}
          </section>
        )}

        <footer className="app-footer"><span>© 2025 Rachna Sagar</span></footer>
      </main>

      {manualOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setManualOpen(false) }}><form className="upload-modal manual-modal" onSubmit={addManualQuestion} aria-labelledby="manual-title"><button type="button" className="modal-close" onClick={() => setManualOpen(false)} aria-label="Close question form"><Icon name="close" size={18} /></button><div className="modal-icon"><Icon name="edit" size={20} /></div><div className="eyebrow">TEACHER QUESTION</div><h2 id="manual-title">Add a question manually</h2><p>Write your own question and choose how it should be marked.</p><div className="manual-fields"><label className="field"><span>Chapter</span><select value={manualDraft.chapter || chapters[0] || ''} onChange={(event) => setManualDraft((previous) => ({ ...previous, chapter: event.target.value }))}>{chapters.map((chapter) => <option key={chapter}>{chapter}</option>)}</select></label><div className="manual-field-pair"><label className="field"><span>Question type</span><select value={manualDraft.type} onChange={(event) => setManualDraft((previous) => ({ ...previous, type: event.target.value, marks: event.target.value === 'Multiple choice' ? 1 : previous.marks }))}><option>Multiple choice</option><option>Short answer</option><option>Long answer</option></select></label><label className="field"><span>Difficulty</span><select value={manualDraft.difficulty} onChange={(event) => setManualDraft((previous) => ({ ...previous, difficulty: event.target.value }))}><option>Easy</option><option>Medium</option><option>Hard</option></select></label></div><label className="field"><span>Question text</span><textarea rows={3} maxLength={4000} value={manualDraft.text} onChange={(event) => setManualDraft((previous) => ({ ...previous, text: event.target.value }))} placeholder="Write the question for your students..." /></label><label className="field"><span>Marks</span><input type="number" min="1" max="100" step="1" value={manualDraft.marks} onChange={(event) => setManualDraft((previous) => ({ ...previous, marks: event.target.value }))} /></label>{manualDraft.type === 'Multiple choice' && <><div className="manual-options">{manualDraft.options.map((option, index) => <label className="field" key={index}><span>Option {index + 1}</span><input maxLength={300} value={option} onChange={(event) => setManualDraft((previous) => ({ ...previous, options: previous.options.map((value, optionIndex) => optionIndex === index ? event.target.value : value) }))} /></label>)}</div><label className="field"><span>Correct answer</span><select value={manualDraft.correctAnswer} onChange={(event) => setManualDraft((previous) => ({ ...previous, correctAnswer: event.target.value }))}><option value="">Choose the correct option</option>{manualDraft.options.filter((option) => option.trim()).map((option) => <option key={option} value={option}>{option}</option>)}</select></label></>}</div><div className="upload-modal-actions"><button type="button" className="secondary-button" onClick={() => setManualOpen(false)}>Cancel</button><button type="submit" className="primary-button">Add to question paper <Icon name="check" size={15} /></button></div></form></div>}
      {toast && <div className="toast-message"><span><Icon name="check" size={15} /></span>{toast}</div>}
    </div>
  )
}

export default App
