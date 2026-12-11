import { useEffect, useState } from 'react'
import { AlertCircle, BookOpen, CheckCircle2, Loader2, RotateCcw, Save } from 'lucide-react'
import { CLASSES } from '../../data/classes'
import { listClassSubjects, saveClassSubjects } from '../../lib/schoolApi'

const toText = (subjects) => subjects.join(', ')

export default function ClassesPanel() {
  const [saved, setSaved] = useState({})
  const [drafts, setDrafts] = useState({})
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
          : schoolClass.subjects
      }
      setSaved(resolved)
      setDrafts(
        Object.fromEntries(Object.entries(resolved).map(([slug, subjects]) => [slug, toText(subjects)]))
      )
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

  const save = async (schoolClass) => {
    const subjects = drafts[schoolClass.id]
      .split(',')
      .map((subject) => subject.trim())
      .filter(Boolean)
      .filter((subject, index, list) => list.indexOf(subject) === index)

    if (!subjects.length) {
      setError(`Add at least one subject for ${schoolClass.name}.`)
      return
    }

    setBusySlug(schoolClass.id)
    setError('')
    setNotice('')
    try {
      await saveClassSubjects(schoolClass.id, subjects)
      setSaved((current) => ({ ...current, [schoolClass.id]: subjects }))
      setDrafts((current) => ({ ...current, [schoolClass.id]: toText(subjects) }))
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
      [schoolClass.id]: toText(saved[schoolClass.id] ?? schoolClass.subjects),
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
          {CLASSES.map((schoolClass) => (
            <section key={schoolClass.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-[15px] font-semibold text-white">
                  <BookOpen size={16} className="text-academic-200" /> {schoolClass.name}
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-white/40">
                  {schoolClass.level}
                </span>
              </div>

              <label className="mt-4 block">
                <span className="field-label">Subjects (separate with commas)</span>
                <textarea
                  rows={4}
                  value={drafts[schoolClass.id] ?? ''}
                  onChange={(event) =>
                    setDrafts((current) => ({ ...current, [schoolClass.id]: event.target.value }))
                  }
                  className="field resize-none !text-[12px]"
                />
              </label>
              <p className="mt-1.5 text-[11px] text-white/40">
                {(drafts[schoolClass.id] ?? '').split(',').map((s) => s.trim()).filter(Boolean).length}{' '}
                subjects
              </p>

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
          ))}
        </div>
      )}
    </div>
  )
}
