import { useEffect, useState } from 'react'
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Plus,
  RotateCcw,
  Save,
} from 'lucide-react'
import { CLASSES } from '../../data/classes'
import { listClassSubjects, saveClassSubjects } from '../../lib/schoolApi'

const ALL_SUBJECTS = [...new Set(CLASSES.flatMap((schoolClass) => schoolClass.subjects))].sort(
  (a, b) => a.localeCompare(b)
)

export default function ClassesPanel() {
  const [saved, setSaved] = useState({})
  const [drafts, setDrafts] = useState({})
  const [custom, setCustom] = useState({})
  const [openSlug, setOpenSlug] = useState('')
  const [loading, setLoading] = useState(true)
  const [busySlug, setBusySlug] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const rows = await listClassSubjects()
      const bySlug = {}
      for (const row of rows) {
        bySlug[row.class_slug] = [...(bySlug[row.class_slug] ?? []), row.subject]
      }
      const resolved = {}
      for (const schoolClass of CLASSES) {
        resolved[schoolClass.id] = bySlug[schoolClass.id]?.length
          ? bySlug[schoolClass.id]
          : [...schoolClass.subjects]
      }
      setSaved(resolved)
      setDrafts(Object.fromEntries(Object.entries(resolved).map(([slug, list]) => [slug, [...list]])))
      setError('')
    } catch (loadError) {
      setError(loadError.message || 'Could not load class subjects.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const addSubject = (schoolClass, value) => {
    const subject = String(value ?? '').trim()
    if (!subject) return
    setDrafts((current) => {
      const list = current[schoolClass.id] ?? []
      if (list.some((item) => item.toLowerCase() === subject.toLowerCase())) return current
      return { ...current, [schoolClass.id]: [...list, subject] }
    })
  }

  const toggleSubject = (schoolClass, subject) =>
    setDrafts((current) => {
      const list = current[schoolClass.id] ?? []
      const has = list.some((item) => item.toLowerCase() === subject.toLowerCase())
      return {
        ...current,
        [schoolClass.id]: has
          ? list.filter((item) => item.toLowerCase() !== subject.toLowerCase())
          : [...list, subject],
      }
    })

  const save = async (schoolClass) => {
    const subjects = drafts[schoolClass.id] ?? []

    if (!subjects.length) {
      setError(`Add at least one subject for ${schoolClass.name}.`)
      return
    }

    setBusySlug(schoolClass.id)
    setError('')
    setNotice('')
    try {
      await saveClassSubjects(schoolClass.id, subjects)
      setSaved((current) => ({ ...current, [schoolClass.id]: [...subjects] }))
      setNotice(`${schoolClass.name} subjects saved.`)
    } catch (saveError) {
      setError(saveError.message || 'Could not save these subjects.')
    } finally {
      setBusySlug('')
    }
  }

  const reset = (schoolClass) =>
    setDrafts((current) => ({
      ...current,
      [schoolClass.id]: [...(saved[schoolClass.id] ?? schoolClass.subjects)],
    }))

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl text-white">Classes</h2>
        <p className="mt-1 text-[12.5px] text-slate-400">
          Manage the subjects taught in each class. Changes appear on the public class pages.
        </p>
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

      {loading ? (
        <p className="flex items-center gap-2 text-[12.5px] text-white/50">
          <Loader2 size={14} className="animate-spin" /> Loading classes…
        </p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {CLASSES.map((schoolClass) => {
            const subjects = drafts[schoolClass.id] ?? []
            const options = [
              ...ALL_SUBJECTS,
              ...subjects.filter(
                (subject) => !ALL_SUBJECTS.some((item) => item.toLowerCase() === subject.toLowerCase())
              ),
            ].sort((a, b) => a.localeCompare(b))
            const isOpen = openSlug === schoolClass.id
            return (
              <section key={schoolClass.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="flex items-center gap-2 text-[15px] font-semibold text-white">
                    <BookOpen size={16} className="text-academic-200" /> {schoolClass.name}
                  </h3>
                  <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-white/40">
                    {schoolClass.level}
                  </span>
                </div>

                <div className="relative mt-4">
                  <button
                    type="button"
                    onClick={() => setOpenSlug(isOpen ? '' : schoolClass.id)}
                    aria-expanded={isOpen}
                    aria-label={`Subjects for ${schoolClass.name}`}
                    className="field flex w-full items-center justify-between gap-2 !text-[12.5px] text-left"
                  >
                    <span>
                      {subjects.length} subject{subjects.length === 1 ? '' : 's'} selected
                    </span>
                    <ChevronDown
                      size={15}
                      className={`shrink-0 text-white/45 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {isOpen && (
                    <>
                      <button
                        type="button"
                        aria-label="Close subject list"
                        onClick={() => setOpenSlug('')}
                        className="fixed inset-0 z-40 cursor-default"
                        tabIndex={-1}
                      />
                      <div className="absolute left-0 right-0 z-50 mt-1 max-h-72 overflow-y-auto rounded-xl border border-white/15 bg-[#101a2c] p-2 shadow-2xl">
                        <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/40">
                          Tick the subjects for {schoolClass.name}
                        </p>
                        {options.map((subject) => {
                          const checked = subjects.some(
                            (item) => item.toLowerCase() === subject.toLowerCase()
                          )
                          return (
                            <label
                              key={subject}
                              className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] text-white/85 hover:bg-white/[0.06]"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleSubject(schoolClass, subject)}
                                className="h-3.5 w-3.5 accent-academic"
                              />
                              {subject}
                            </label>
                          )
                        })}
                        <div className="mt-2 flex gap-2 border-t border-white/10 pt-2">
                          <input
                            value={custom[schoolClass.id] ?? ''}
                            onChange={(event) =>
                              setCustom((current) => ({
                                ...current,
                                [schoolClass.id]: event.target.value,
                              }))
                            }
                            onKeyDown={(event) => {
                              if (event.key !== 'Enter') return
                              event.preventDefault()
                              addSubject(schoolClass, custom[schoolClass.id] ?? '')
                              setCustom((current) => ({ ...current, [schoolClass.id]: '' }))
                            }}
                            placeholder="Sulyman Abdurrafiu"
                            aria-label={`Other subject for ${schoolClass.name}`}
                            className="field flex-1 !text-[12px]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              addSubject(schoolClass, custom[schoolClass.id] ?? '')
                              setCustom((current) => ({ ...current, [schoolClass.id]: '' }))
                            }}
                            aria-label={`Add other subject to ${schoolClass.name}`}
                            className="btn-outline !px-3 !py-2 !text-[11.5px]"
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => save(schoolClass)}
                    disabled={busySlug === schoolClass.id}
                    className="btn-primary !px-4 !py-2 !text-[11.5px] disabled:opacity-60"
                  >
                    {busySlug === schoolClass.id ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Save size={13} />
                    )}
                    Save subjects
                  </button>
                  <button
                    type="button"
                    onClick={() => reset(schoolClass)}
                    className="btn-outline !px-4 !py-2 !text-[11.5px]"
                  >
                    <RotateCcw size={13} />
                    Undo changes
                  </button>
                </div>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
