import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react'
import Reveal from '../components/Reveal'
import usePageMeta from '../hooks/usePageMeta'
import { classById } from '../data/classes'
import { fetchQuizPayload, gradeQuiz } from '../lib/schoolApi'

function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export default function QuizPage() {
  const { classId, quizId } = useParams()
  const schoolClass = classById(classId)
  const [payload, setPayload] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [answers, setAnswers] = useState({})
  const [current, setCurrent] = useState(0)
  const [timeLeft, setTimeLeft] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)
  const submittingRef = useRef(false)

  usePageMeta(payload?.quiz?.title ?? 'CBT Practice Quiz', 'Practice CBT quiz with instant grading and answer review.')

  useEffect(() => {
    let active = true
    setLoading(true)
    fetchQuizPayload(quizId)
      .then((data) => {
        if (!active) return
        if (!data) {
          setError('This quiz is not available. It may be unpublished.')
          return
        }
        setPayload(data)
        if (data.quiz.durationMinutes > 0) setTimeLeft(data.quiz.durationMinutes * 60)
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Could not load this quiz.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [quizId])

  const questions = payload?.questions ?? []
  const answeredCount = Object.keys(answers).length

  const submit = useCallback(async () => {
    if (!payload || submittingRef.current) return
    submittingRef.current = true
    setSubmitting(true)
    setError('')
    try {
      const graded = await gradeQuiz(payload.quiz.id, answers)
      setResult(graded)
      setTimeLeft(null)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (submitError) {
      setError(submitError.message || 'Could not submit the quiz. Please try again.')
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }, [payload, answers])

  useEffect(() => {
    if (timeLeft === null || result) return undefined
    if (timeLeft <= 0) {
      submit()
      return undefined
    }
    const timer = setTimeout(() => setTimeLeft((value) => (value ?? 1) - 1), 1000)
    return () => clearTimeout(timer)
  }, [timeLeft, result, submit])

  const retake = () => {
    setAnswers({})
    setCurrent(0)
    setResult(null)
    setError('')
    submittingRef.current = false
    if (payload?.quiz?.durationMinutes > 0) {
      setTimeLeft(payload.quiz.durationMinutes * 60)
    }
  }

  if (loading) {
    return (
      <section className="section bg-royal-800">
        <div className="container-x flex items-center gap-2 text-[13px] text-white/60">
          <Loader2 size={17} className="animate-spin" /> Loading quiz…
        </div>
      </section>
    )
  }

  if (!payload) {
    return (
      <section className="section bg-royal-800">
        <div className="container-x">
          <div className="mx-auto max-w-xl rounded-3xl border border-rose-400/30 bg-rose-500/10 p-7 text-center">
            <AlertCircle size={26} className="mx-auto text-rose-200" />
            <h1 className="mt-3 text-xl text-white">Quiz unavailable</h1>
            <p className="mt-2 text-[13px] leading-relaxed text-rose-200/90">
              {error || 'This quiz could not be loaded.'}
            </p>
            <Link to={schoolClass ? `/classes/${schoolClass.id}` : '/classes'} className="btn-outline mt-6">
              <ArrowLeft size={15} /> Back to class
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const { quiz } = payload
  const question = questions[current]
  const reviewMap = new Map((result?.review ?? []).map((row) => [row.questionId, row]))

  return (
    <section className="section bg-royal-800">
      <div className="container-x mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to={`/classes/${classId}`}
            className="inline-flex items-center gap-2 text-[12px] font-semibold text-white/60 hover:text-white"
          >
            <ArrowLeft size={14} /> {schoolClass?.name ?? 'Class'}
          </Link>
          <span className="rounded-full bg-academic/15 px-3 py-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-academic-200">
            {quiz.subject}
          </span>
        </div>

        <h1 className="mt-4 text-2xl text-white sm:text-3xl">{quiz.title}</h1>
        {quiz.description && (
          <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-slate-400">{quiz.description}</p>
        )}

        {error && (
          <p role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3.5 text-[12.5px] text-rose-200">
            <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
          </p>
        )}

        {result ? (
          <Reveal className="mt-8">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04]">
              <div className="flex flex-col items-start gap-4 border-b border-white/10 bg-royal-750 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-academic-200">
                    Quiz result
                  </p>
                  <p className="mt-2 font-display text-4xl font-semibold text-white">
                    {result.score}<span className="text-xl text-white/45">/{result.total}</span>
                  </p>
                  <p className="mt-1 text-[12.5px] text-white/60">
                    {result.total ? Math.round((result.score / result.total) * 100) : 0}% correct
                    {result.saved ? ' · saved to your progress' : ' · sign in to save your scores'}
                  </p>
                </div>
                <button type="button" onClick={retake} className="btn-outline !px-4 !py-2.5 !text-[12px]">
                  <RotateCcw size={14} /> Retake quiz
                </button>
              </div>

              <ol className="divide-y divide-white/10">
                {questions.map((item, index) => {
                  const review = reviewMap.get(item.id)
                  const chosen = review?.chosenIndex ?? null
                  const correctIndex = review?.correctIndex ?? null
                  const isCorrect = chosen !== null && chosen === correctIndex
                  return (
                    <li key={item.id} className="p-5 sm:p-6">
                      <div className="flex items-start gap-3">
                        <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${isCorrect ? 'bg-emerald-400/15 text-emerald-300' : 'bg-rose-400/15 text-rose-300'}`}>
                          {isCorrect ? <Check size={14} /> : <X size={14} />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[13.5px] font-semibold text-white">
                            {index + 1}. {item.prompt}
                          </p>
                          <ul className="mt-3 space-y-1.5">
                            {(item.options ?? []).map((option, optionIndex) => {
                              const isRight = optionIndex === correctIndex
                              const isChosen = optionIndex === chosen
                              return (
                                <li
                                  key={optionIndex}
                                  className={`flex items-start gap-2 rounded-lg px-3 py-2 text-[12.5px] ${
                                    isRight
                                      ? 'bg-emerald-400/10 text-emerald-200'
                                      : isChosen
                                        ? 'bg-rose-400/10 text-rose-200'
                                        : 'text-slate-400'
                                  }`}
                                >
                                  <span className="font-semibold uppercase">{String.fromCharCode(65 + optionIndex)}.</span>
                                  <span className="flex-1">{option}</span>
                                  {isRight && <CheckCircle2 size={14} className="mt-0.5 shrink-0" />}
                                  {isChosen && !isRight && <XCircle size={14} className="mt-0.5 shrink-0" />}
                                </li>
                              )
                            })}
                          </ul>
                          {review?.explanation && (
                            <p className="mt-2 rounded-lg bg-white/[0.04] px-3 py-2 text-[12px] leading-relaxed text-white/60">
                              {review.explanation}
                            </p>
                          )}
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </div>
          </Reveal>
        ) : questions.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-white/15 p-8 text-center text-[13px] text-slate-400">
            This quiz has no questions yet.
          </div>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_230px]">
            <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 sm:p-7">
              <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-academic-200">
                  Question {current + 1} of {questions.length}
                </p>
                {timeLeft !== null && (
                  <span className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-semibold ${timeLeft < 60 ? 'bg-rose-400/15 text-rose-300' : 'bg-white/10 text-white/70'}`}>
                    <Clock size={13} /> {formatTime(timeLeft)}
                  </span>
                )}
              </div>

              <h2 className="mt-5 text-[16px] leading-relaxed text-white sm:text-[17px]">{question.prompt}</h2>

              <div className="mt-5 space-y-2.5">
                {(question.options ?? []).map((option, index) => {
                  const selected = answers[question.id] === index
                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setAnswers((previous) => ({ ...previous, [question.id]: index }))}
                      className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-[13px] transition-colors ${
                        selected
                          ? 'border-academic-300 bg-academic/20 text-white'
                          : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:bg-white/[0.06]'
                      }`}
                    >
                      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${selected ? 'bg-academic text-white' : 'bg-white/10 text-white/60'}`}>
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span className="flex-1">{option}</span>
                    </button>
                  )
                })}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setCurrent((value) => Math.max(0, value - 1))}
                  disabled={current === 0}
                  className="btn-outline !px-4 !py-2.5 !text-[12px] disabled:opacity-40"
                >
                  <ArrowLeft size={14} /> Previous
                </button>
                {current < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrent((value) => Math.min(questions.length - 1, value + 1))}
                    className="btn-primary !px-4 !py-2.5 !text-[12px]"
                  >
                    Next <ArrowRight size={14} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={submit}
                    disabled={submitting}
                    className="btn-primary !px-4 !py-2.5 !text-[12px] disabled:opacity-60"
                  >
                    {submitting ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                    {submitting ? 'Grading…' : 'Submit quiz'}
                  </button>
                )}
              </div>
            </div>

            <aside className="space-y-4">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/45">
                  Questions
                </p>
                <div className="mt-3 grid grid-cols-6 gap-1.5 lg:grid-cols-5">
                  {questions.map((item, index) => {
                    const answered = answers[item.id] !== undefined
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setCurrent(index)}
                        className={`flex h-8 items-center justify-center rounded-lg text-[11.5px] font-bold transition-colors ${
                          index === current
                            ? 'bg-academic text-white'
                            : answered
                              ? 'bg-emerald-400/15 text-emerald-300'
                              : 'bg-white/10 text-white/55 hover:bg-white/15'
                        }`}
                        aria-label={`Go to question ${index + 1}`}
                      >
                        {index + 1}
                      </button>
                    )
                  })}
                </div>
                <p className="mt-3 text-[11px] text-white/45">
                  {answeredCount} of {questions.length} answered
                </p>
              </div>
              <button
                type="button"
                onClick={submit}
                disabled={submitting}
                className="btn-secondary w-full !px-4 !py-2.5 !text-[12px] disabled:opacity-60"
              >
                {submitting ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                Submit now
              </button>
            </aside>
          </div>
        )}
      </div>
    </section>
  )
}
