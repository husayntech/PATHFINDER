import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2, ClipboardList, Loader2, Plus, Trash2 } from 'lucide-react'
import { CLASSES, classById } from '../../data/classes'
import {
  addAssignment,
  deleteAssignment,
  listAssignments,
  listClassSubjects,
  listStaff,
} from '../../lib/schoolApi'

export default function AssignmentsPanel() {
  const [staff, setStaff] = useState([])
  const [classSubjects, setClassSubjects] = useState({})
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [staffId, setStaffId] = useState('')
  const [classSlug, setClassSlug] = useState(CLASSES[0].id)
  const [subjects, setSubjects] = useState([])

  const load = async () => {
    setLoading(true)
    try {
      const [staffRows, subjectRows, assignmentRows] = await Promise.all([
        listStaff(),
        listClassSubjects(),
        listAssignments(),
      ])
      const bySlug = {}
      for (const row of subjectRows) {
        bySlug[row.class_slug] = [...(bySlug[row.class_slug] ?? []), row.subject]
      }
      setStaff(staffRows)
      setClassSubjects(bySlug)
      setAssignments(assignmentRows)
      setStaffId((current) => current || staffRows[0]?.id || '')
      setError('')
    } catch (loadError) {
      setError(loadError.message || 'Could not load assignments.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const subjectOptions = useMemo(
    () => classSubjects[classSlug] ?? classById(classSlug)?.subjects ?? [],
    [classSubjects, classSlug]
  )

  const toggleSubject = (option) => {
    setSubjects((current) =>
      current.includes(option) ? current.filter((item) => item !== option) : [...current, option]
    )
  }

  const changeClass = (slug) => {
    setClassSlug(slug)
    setSubjects([])
  }

  const submit = async (event) => {
    event.preventDefault()
    if (!staffId) {
      setError('Add a staff member first.')
      return
    }
    if (!subjects.length) {
      setError('Choose at least one subject for this class.')
      return
    }
    setSaving(true)
    setError('')
    setNotice('')
    const created = []
    let skipped = 0
    try {
      for (const subject of subjects) {
        try {
          created.push(await addAssignment({ staff_id: staffId, class_slug: classSlug, subject }))
        } catch (saveError) {
          if (saveError.message?.includes('duplicate')) {
            skipped += 1
          } else {
            throw saveError
          }
        }
      }
      if (created.length) setAssignments((current) => [...current, ...created])
      setSubjects([])
      const addedText = `${created.length} assignment${created.length === 1 ? '' : 's'} added`
      setNotice(
        skipped
          ? `${addedText} · ${skipped} already existed for this class.`
          : `${addedText}. Add another class or more subjects for the same staff member.`
      )
    } catch (saveError) {
      setError(saveError.message || 'Could not add these assignments.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (assignment) => {
    if (!window.confirm(`Remove this ${assignment.subject} assignment?`)) return
    try {
      await deleteAssignment(assignment.id)
      setAssignments((current) => current.filter((row) => row.id !== assignment.id))
      setNotice('Assignment removed.')
    } catch (deleteError) {
      setError(deleteError.message || 'Could not remove this assignment.')
    }
  }

  const grouped = useMemo(() => {
    const map = new Map()
    for (const assignment of assignments) {
      const list = map.get(assignment.class_slug) ?? []
      list.push(assignment)
      map.set(assignment.class_slug, list)
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b))
  }, [assignments])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl text-white">Assignment</h2>
        <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-slate-400">
          Assign a staff member to one or more subjects in a class. A staff member can have as
          many assignments as needed — repeat this form for every class they teach.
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

      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h3 className="text-[15px] font-semibold text-white">New assignment</h3>
        {loading ? (
          <p className="mt-4 flex items-center gap-2 text-[12.5px] text-white/50">
            <Loader2 size={14} className="animate-spin" /> Loading…
          </p>
        ) : staff.length === 0 ? (
          <p className="mt-3 text-[12.5px] text-slate-400">
            No staff records yet. Add staff in the Staff section first.
          </p>
        ) : (
          <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="field-label">Staff member</span>
              <select value={staffId} onChange={(event) => setStaffId(event.target.value)} className="field">
                {staff.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.full_name} — {(member.roles ?? []).join(', ') || 'No role set'}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="field-label">Class</span>
              <select
                value={classSlug}
                onChange={(event) => changeClass(event.target.value)}
                className="field"
              >
                {CLASSES.map((schoolClass) => (
                  <option key={schoolClass.id} value={schoolClass.id}>
                    {schoolClass.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="sm:col-span-2">
              <span className="field-label">Subjects (select one or more)</span>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {subjectOptions.map((option) => {
                  const active = subjects.includes(option)
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => toggleSubject(option)}
                      aria-pressed={active}
                      className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                        active
                          ? 'border-academic bg-academic text-white'
                          : 'border-white/15 text-white/55 hover:border-white/30 hover:text-white'
                      }`}
                    >
                      {option}
                    </button>
                  )
                })}
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary self-end !px-5 !py-2.5 !text-[12px] disabled:opacity-60"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
              {saving ? 'Saving…' : 'Assign teacher'}
            </button>
          </form>
        )}
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h3 className="flex items-center gap-2 text-[15px] font-semibold text-white">
          <ClipboardList size={16} className="text-academic-200" /> Current assignments
          <span className="text-[11px] font-normal text-white/45">({assignments.length})</span>
        </h3>

        {!loading && grouped.length === 0 && (
          <p className="mt-4 text-[12.5px] text-slate-400">No teaching assignments yet.</p>
        )}

        <div className="mt-4 space-y-5">
          {grouped.map(([slug, rows]) => (
            <div key={slug}>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/40">
                {classById(slug)?.name ?? slug}
              </p>
              <ul className="mt-2 divide-y divide-white/10">
                {rows.map((row) => (
                  <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] text-white">
                        {row.staff?.full_name ?? 'Staff member'}
                      </p>
                      <p className="text-[11px] text-white/45">{row.subject}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(row)}
                      aria-label={`Remove ${row.subject} assignment`}
                      className="text-white/35 hover:text-rose-300"
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
