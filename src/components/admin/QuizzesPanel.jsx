import { useEffect, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  CircleHelp,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import {
  addQuizQuestion,
  createQuiz,
  deleteQuiz,
  deleteQuizQuestion,
  listAllQuizzes,
  listQuizQuestions,
  updateQuiz,
} from '../../lib/schoolApi'
import { CLASSES } from '../../data/classes'

const EMPTY_QUIZ = {
  class_id: CLASSES[0].name,
  subject: '',
  title: '',
  description: '',
  duration_minutes: '',
}

const emptyQuestion = () => ({
  prompt: '',
  options: ['', '', '', ''],
  correct_index: 0,
  explanation: '',
})

export default function QuizzesPanel() {
  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState(null)
  const [questions, setQuestions] = useState([])
  const [questionsLoading, setQuestionsLoading] = useState(false)
  const [quizForm, setQuizForm] = useState(EMPTY_QUIZ)
  const [questionForm, setQuestionForm] = useState(emptyQuestion())
  const [creating, setCreating] = useState(false)
  const [addingQuestion, setAddingQuestion] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadQuizzes = async () => {
    setLoading(true)
    try {
      setQuizzes(await listAllQuizzes())
    } catch (loadError) {
      setError(loadError.message || 'Could not load quizzes.')
    } finally {
      setLoading(false)
    }
  }

  const loadQuestions = async (quizId) => {
    setQuestionsLoading(true)
    try {
      setQuestions(await listQuizQuestions(quizId))
    } catch (loadError) {
      setError(loadError.message || 'Could not load questions.')
    } finally {
      setQuestionsLoading(false)
    }
  }

  useEffect(() => {
    loadQuizzes()
  }, [])

  const selected = quizzes.find((quiz) => quiz.id === selectedId) ?? null

  const selectQuiz = (quiz) => {
    setSelectedId(quiz.id)
    setQuestionForm(emptyQuestion())
    loadQuestions(quiz.id)
  }

  const create = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    if (!quizForm.title.trim() || !quizForm.subject.trim()) {
      setError('Enter a subject and quiz title.')
      return
    }
    setCreating(true)
    try {
      const quiz = await createQuiz({
        class_id: quizForm.class_id,
        subject: quizForm.subject.trim(),
        title: quizForm.title.trim(),
        description: quizForm.description.trim() || null,
        duration_minutes: Number(quizForm.duration_minutes) || 0,
        published: false,
      })
      setQuizForm(EMPTY_QUIZ)
      await loadQuizzes()
      selectQuiz(quiz)
      setNotice('Quiz created. Add questions, then publish it.')
    } catch (createError) {
      setError(createError.message || 'Could not create the quiz.')
    } finally {
      setCreating(false)
    }
  }

  const addQuestion = async (event) => {
    event.preventDefault()
    if (!selected) return
    setError('')
    setNotice('')
    if (!questionForm.prompt.trim()) {
      setError('Enter the question.')
      return
    }
    if (questionForm.options.some((option) => !option.trim())) {
      setError('Fill in all four options.')
      return
    }
    setAddingQuestion(true)
    try {
      await addQuizQuestion({
        quiz_id: selected.id,
        prompt: questionForm.prompt.trim(),
        options: questionForm.options.map((option) => option.trim()),
        correct_index: Number(questionForm.correct_index),
        explanation: questionForm.explanation.trim() || null,
        order_index: questions.length,
      })
      setQuestionForm(emptyQuestion())
      await loadQuestions(selected.id)
      setNotice('Question added.')
    } catch (addError) {
      setError(addError.message || 'Could not add the question.')
    } finally {
      setAddingQuestion(false)
    }
  }

  const removeQuestion = async (question) => {
    if (!window.confirm('Delete this question?')) return
    try {
      await deleteQuizQuestion(question.id)
      await loadQuestions(selected.id)
    } catch (deleteError) {
      setError(deleteError.message || 'Could not delete the question.')
    }
  }

  const togglePublished = async (quiz) => {
    try {
      await updateQuiz(quiz.id, { published: !quiz.published })
      await loadQuizzes()
    } catch (toggleError) {
      setError(toggleError.message || 'Could not change the published state.')
    }
  }

  const removeQuiz = async (quiz) => {
    if (!window.confirm(`Delete “${quiz.title}” and all of its questions?`)) return
    try {
      await deleteQuiz(quiz.id)
      if (selectedId === quiz.id) {
        setSelectedId(null)
        setQuestions([])
      }
      await loadQuizzes()
      setNotice('Quiz deleted.')
    } catch (deleteError) {
      setError(deleteError.message || 'Could not delete the quiz.')
    }
  }

  const updateOption = (index, value) => {
    setQuestionForm((current) => ({
      ...current,
      options: current.options.map((option, optionIndex) => (optionIndex === index ? value : option)),
    }))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl text-white">CBT quizzes</h2>
          <p className="mt-1 text-[12.5px] text-slate-400">
            Create practice quizzes per class, add multiple-choice questions and publish them for students.
          </p>
        </div>
        <button type="button" onClick={loadQuizzes} className="btn-outline !px-4 !py-2.5 !text-[12px]">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3.5 text-[12.5px] text-rose-200">
          <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
        </p>
      )}
      {notice && (
        <p className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3.5 text-[12.5px] text-emerald-200">
          <CheckCircle2 size={16} /> {notice}
        </p>
      )}

      <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
        <div className="space-y-5">
          <form onSubmit={create} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <h3 className="flex items-center gap-2 text-[14px] font-semibold text-white">
              <Plus size={15} className="text-academic-200" /> New quiz
            </h3>
            <div className="mt-3 space-y-3">
              <label className="block">
                <span className="field-label">Class</span>
                <select
                  value={quizForm.class_id}
                  onChange={(event) => setQuizForm((current) => ({ ...current, class_id: event.target.value }))}
                  className="field"
                >
                  {CLASSES.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="field-label">Subject</span>
                <input
                  value={quizForm.subject}
                  onChange={(event) => setQuizForm((current) => ({ ...current, subject: event.target.value }))}
                  placeholder="e.g. Mathematics"
                  className="field"
                />
              </label>
              <label className="block">
                <span className="field-label">Quiz title</span>
                <input
                  value={quizForm.title}
                  onChange={(event) => setQuizForm((current) => ({ ...current, title: event.target.value }))}
                  placeholder="e.g. Fractions practice test"
                  className="field"
                />
              </label>
              <label className="block">
                <span className="field-label">Description</span>
                <textarea
                  rows={2}
                  value={quizForm.description}
                  onChange={(event) => setQuizForm((current) => ({ ...current, description: event.target.value }))}
                  className="field resize-none"
                />
              </label>
              <label className="block">
                <span className="field-label">Time limit (minutes)</span>
                <input
                  type="number"
                  min="0"
                  value={quizForm.duration_minutes}
                  onChange={(event) => setQuizForm((current) => ({ ...current, duration_minutes: event.target.value }))}
                  placeholder="0 for no timer"
                  className="field"
                />
              </label>
              <button type="submit" disabled={creating} className="btn-primary w-full !px-4 !py-2.5 !text-[12px] disabled:opacity-60">
                {creating ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                {creating ? 'Creating…' : 'Create quiz'}
              </button>
            </div>
          </form>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <h3 className="text-[14px] font-semibold text-white">All quizzes</h3>
            {loading ? (
              <p className="mt-3 flex items-center gap-2 text-[12px] text-white/50">
                <Loader2 size={14} className="animate-spin" /> Loading…
              </p>
            ) : quizzes.length === 0 ? (
              <p className="mt-3 text-[12px] text-slate-400">No quizzes yet.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {quizzes.map((quiz) => (
                  <li key={quiz.id}>
                    <button
                      type="button"
                      onClick={() => selectQuiz(quiz)}
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                        selectedId === quiz.id
                          ? 'border-academic-300/60 bg-academic/15'
                          : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-[12px] font-semibold text-white">{quiz.title}</span>
                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.1em] ${quiz.published ? 'bg-emerald-400/15 text-emerald-300' : 'bg-white/10 text-white/45'}`}>
                          {quiz.published ? 'Live' : 'Draft'}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-[10.5px] text-white/45">
                        {quiz.class_id} · {quiz.subject}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          {!selected ? (
            <div className="flex h-full min-h-[220px] flex-col items-center justify-center text-center">
              <CircleHelp size={28} className="text-academic-200/60" />
              <p className="mt-3 text-[13px] text-slate-400">
                Select a quiz to manage its questions, or create a new quiz.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-academic-200">
                    {selected.class_id} · {selected.subject}
                  </p>
                  <h3 className="mt-1 text-[16px] font-semibold text-white">{selected.title}</h3>
                  {selected.description && (
                    <p className="mt-1 max-w-lg text-[11.5px] leading-relaxed text-slate-400">{selected.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => togglePublished(selected)}
                    className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] ${
                      selected.published ? 'bg-emerald-400/15 text-emerald-200' : 'bg-white/10 text-white/60'
                    }`}
                  >
                    {selected.published ? 'Published' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeQuiz(selected)}
                    aria-label="Delete quiz"
                    className="text-white/35 hover:text-rose-300"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div className="mt-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/45">
                  Questions ({questions.length})
                </p>
                {questionsLoading ? (
                  <p className="mt-2 flex items-center gap-2 text-[12px] text-white/50">
                    <Loader2 size={14} className="animate-spin" /> Loading questions…
                  </p>
                ) : questions.length === 0 ? (
                  <p className="mt-2 text-[12px] text-slate-400">No questions yet.</p>
                ) : (
                  <ol className="mt-3 space-y-3">
                    {questions.map((question, index) => (
                      <li key={question.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-[12.5px] font-semibold text-white">
                            {index + 1}. {question.prompt}
                          </p>
                          <button
                            type="button"
                            onClick={() => removeQuestion(question)}
                            aria-label="Delete question"
                            className="shrink-0 text-white/35 hover:text-rose-300"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                        <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                          {question.options.map((option, optionIndex) => (
                            <li
                              key={optionIndex}
                              className={`rounded px-2 py-1 text-[11px] ${
                                optionIndex === question.correct_index
                                  ? 'bg-emerald-400/10 font-semibold text-emerald-200'
                                  : 'text-white/55'
                              }`}
                            >
                              {String.fromCharCode(65 + optionIndex)}. {option}
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ol>
                )}
              </div>

              <form onSubmit={addQuestion} className="mt-5 border-t border-white/10 pt-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-academic-200">Add question</p>
                <label className="mt-2 block">
                  <span className="field-label">Question</span>
                  <textarea
                    rows={2}
                    value={questionForm.prompt}
                    onChange={(event) => setQuestionForm((current) => ({ ...current, prompt: event.target.value }))}
                    className="field resize-none"
                  />
                </label>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {questionForm.options.map((option, index) => (
                    <label key={index} className="block">
                      <span className="field-label">
                        Option {String.fromCharCode(65 + index)}
                        {index === Number(questionForm.correct_index) && (
                          <span className="ml-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-emerald-300">correct</span>
                        )}
                      </span>
                      <input
                        value={option}
                        onChange={(event) => updateOption(index, event.target.value)}
                        className="field"
                      />
                    </label>
                  ))}
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-[150px_1fr]">
                  <label className="block">
                    <span className="field-label">Correct answer</span>
                    <select
                      value={questionForm.correct_index}
                      onChange={(event) => setQuestionForm((current) => ({ ...current, correct_index: event.target.value }))}
                      className="field"
                    >
                      {[0, 1, 2, 3].map((index) => (
                        <option key={index} value={index}>Option {String.fromCharCode(65 + index)}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="field-label">Explanation (optional)</span>
                    <input
                      value={questionForm.explanation}
                      onChange={(event) => setQuestionForm((current) => ({ ...current, explanation: event.target.value }))}
                      className="field"
                    />
                  </label>
                </div>
                <button type="submit" disabled={addingQuestion} className="btn-primary mt-3 !px-4 !py-2.5 !text-[12px] disabled:opacity-60">
                  {addingQuestion ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                  {addingQuestion ? 'Adding…' : 'Add question'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
