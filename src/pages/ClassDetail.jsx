import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AlertCircle, ArrowLeft, ArrowRight, Clock, Library, ListChecks, Loader2, PlayCircle } from 'lucide-react'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import usePageMeta from '../hooks/usePageMeta'
import { classById, STUDY_RESOURCES } from '../data/classes'
import { listClassSubjects, listPublishedQuizzes } from '../lib/schoolApi'

export default function ClassDetail() {
  const { classId } = useParams()
  const schoolClass = classById(classId)
  usePageMeta(
    schoolClass ? `${schoolClass.name} Class Page` : 'Class Page',
    schoolClass
      ? `${schoolClass.name} subjects, study resources and CBT practice quizzes at Pathfinders Islamic Model Schools.`
      : 'Class page'
  )

  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [classSubjects, setClassSubjects] = useState(null)

  useEffect(() => {
    if (!schoolClass) return undefined
    let active = true
    listClassSubjects()
      .then((rows) => {
        if (!active) return
        const subjects = rows
          .filter((row) => row.class_slug === schoolClass.id)
          .map((row) => row.subject)
        setClassSubjects(subjects.length ? subjects : null)
      })
      .catch(() => {
        if (active) setClassSubjects(null)
      })
    return () => {
      active = false
    }
  }, [schoolClass])

  useEffect(() => {
    if (!schoolClass) return undefined
    let active = true
    setLoading(true)
    setError('')
    listPublishedQuizzes(schoolClass.name)
      .then((rows) => {
        if (active) setQuizzes(rows)
      })
      .catch((quizError) => {
        if (active) setError(quizError.message || 'Could not load quizzes.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [schoolClass])

  if (!schoolClass) {
    return (
      <section className="section bg-royal-800">
        <div className="container-x text-center">
          <h1 className="text-2xl text-white">Class not found</h1>
          <p className="mt-3 text-[13px] text-slate-400">
            The class you followed does not exist. Choose one of the classes currently offered.
          </p>
          <Link to="/classes" className="btn-primary mt-6">View all classes</Link>
        </div>
      </section>
    )
  }

  return (
    <>
      <PageHero
        breadcrumb="Classes"
        eyebrow={schoolClass.level}
        title={`${schoolClass.name} Class Page`}
        text={schoolClass.summary}
      >
        <Link
          to="/classes"
          className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-white/70 transition-colors hover:text-white"
        >
          <ArrowLeft size={14} />
          All classes
        </Link>
      </PageHero>

      <section className="section bg-royal-800">
        <div className="container-x">
          <div className="grid gap-10 lg:grid-cols-[1.35fr_0.65fr]">
            <div className="space-y-10">
              <Reveal>
                <h2 className="text-2xl text-white">Subjects</h2>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
                  Subjects taught in {schoolClass.name}. Subject scores are recorded on the term
                  report sheet by the school.
                </p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {(classSubjects ?? schoolClass.subjects).map((subject) => (
                    <li
                      key={subject}
                      className="rounded-full border border-white/10 bg-white/[0.05] px-3.5 py-1.5 text-[12px] font-medium text-white/80"
                    >
                      {subject}
                    </li>
                  ))}
                </ul>
              </Reveal>

              <Reveal>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h2 className="text-2xl text-white">CBT practice quizzes</h2>
                    <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
                      Practice multiple-choice questions, submit for instant grading and review
                      every answer. Signed-in students also get their scores saved.
                    </p>
                  </div>
                  <ListChecks size={26} className="hidden shrink-0 text-academic-200 sm:block" />
                </div>

                {error && (
                  <p role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3.5 text-[12.5px] text-rose-200">
                    <AlertCircle size={16} className="mt-0.5 shrink-0" />
                    {error}
                  </p>
                )}

                {loading ? (
                  <div className="mt-6 flex items-center gap-2 text-[13px] text-white/55">
                    <Loader2 size={16} className="animate-spin" /> Loading quizzes…
                  </div>
                ) : quizzes.length === 0 ? (
                  <div className="mt-6 rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-6 text-[12.5px] leading-relaxed text-slate-400">
                    No practice quizzes have been published for {schoolClass.name} yet. Check back
                    later, or use the study resources on this page.
                  </div>
                ) : (
                  <ul className="mt-6 space-y-3">
                    {quizzes.map((quiz) => (
                      <li
                        key={quiz.id}
                        className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-academic/15 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-academic-200">
                              {quiz.subject}
                            </span>
                            {quiz.duration_minutes > 0 && (
                              <span className="flex items-center gap-1 text-[11px] text-white/50">
                                <Clock size={12} /> {quiz.duration_minutes} min
                              </span>
                            )}
                          </div>
                          <h3 className="mt-2 text-[15px] font-semibold text-white">{quiz.title}</h3>
                          {quiz.description && (
                            <p className="mt-1 text-[12.5px] leading-relaxed text-slate-400">
                              {quiz.description}
                            </p>
                          )}
                        </div>
                        <Link
                          to={`/classes/${schoolClass.id}/quiz/${quiz.id}`}
                          className="btn-primary shrink-0 !px-4 !py-2.5 !text-[12px]"
                        >
                          <PlayCircle size={15} />
                          Start quiz
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Reveal>
            </div>

            <aside className="space-y-5">
              <Reveal delay={80}>
                <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                  <h2 className="flex items-center gap-2 text-[15px] text-white">
                    <Library size={17} className="text-academic-200" /> Study resources
                  </h2>
                  <ul className="mt-4 space-y-4">
                    {STUDY_RESOURCES.map((resource) => (
                      <li key={resource.title}>
                        <p className="text-[12.5px] font-semibold text-white/90">{resource.title}</p>
                        <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-400">{resource.text}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>

              <Reveal delay={140}>
                <div className="rounded-3xl bg-royal-750 p-6 ring-1 ring-academic/30">
                  <h2 className="text-[15px] text-white">Quick links</h2>
                  <div className="mt-4 space-y-2">
                    <Link to="/results" className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 text-[12.5px] font-semibold text-white/80 hover:bg-white/10 hover:text-white">
                      Check term results
                      <ArrowRight size={14} />
                    </Link>
                    <Link to="/portal" className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 text-[12.5px] font-semibold text-white/80 hover:bg-white/10 hover:text-white">
                      Student portal
                      <ArrowRight size={14} />
                    </Link>
                    <Link to="/apply" className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 text-[12.5px] font-semibold text-white/80 hover:bg-white/10 hover:text-white">
                      Apply for admission
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </Reveal>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}
