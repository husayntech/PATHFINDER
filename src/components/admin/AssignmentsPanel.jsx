import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertCircle, Check, CheckCircle2, ChevronDown, ClipboardList, Loader2, Plus, Trash2 } from 'lucide-react'
import { CLASSES, classById } from '../../data/classes'
import {
  addAssignment,
  deleteAssignment,
  deleteClassTeacher,
  listAssignments,
  listClassSubjects,
  listClassTeachers,
  listStaff,
  saveClassTeacher,
} from '../../lib/schoolApi'

export default function AssignmentsPanel() {
  const [staff, setStaff] = useState([])
  const [classSubjects, setClassSubjects] = useState({})
  const [assignments, setAssignments] = useState([])
  const [classTeachers, setClassTeachers] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [staffId, setStaffId] = useState('')
  const [classSlug, setClassSlug] = useState(CLASSES[0].id)
  const [subjects, setSubjects] = useState([])
  const [ctStaffId, setCtStaffId] = useState('')
  const [ctClassSlug, setCtClassSlug] = useState(CLASSES[0].id)
  const [ctSaving, setCtSaving] = useState(false)
  const [subjectMenuOpen, setSubjectMenuOpen] = useState(false)
  const subjectMenuRef = useRef(null)

  const load = async () => {
    setLoading(true)
    try {
      const [staffRows, subjectRows, assignmentRows, classTeacherRows] = await Promise.all([
        listStaff(),
        listClassSubjects(),
        listAssignments(),
        listClassTeachers(),
      ])
      const bySlug = {}
      for (const row of subjectRows) {
        bySlug[row.class_slug] = [...(bySlug[row.class_slug] ?? []), row.subject]
      }
      setStaff(staffRows)
      setClassSubjects(bySlug)
      setAssignments(assignmentRows)
      setClassTeachers(classTeacherRows)
      setStaffId((current) => current || staffRows[0]?.id || '')
      setCtStaffId((current) => current || staffRows[0]?.id || '')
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

  useEffect(() => {
    if (!subjectMenuOpen) return undefined
    const onPointerDown = (event) => {
      if (!subjectMenuRef.current?.contains(event.target)) setSubjectMenuOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSubjectMenuOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [subjectMenuOpen])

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
    setSubjectMenuOpen(false)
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

  const assignClassTeacher = async (event) => {
    event.preventDefault()
    if (!ctStaffId) {
      setError('Add a staff member first.')
      return
    }
    setCtSaving(true)
    setError('')
    setNotice('')
    try {
      const saved = await saveClassTeacher(ctClassSlug, ctStaffId)
      setClassTeachers((current) => [
        ...current.filter((row) => row.class_slug !== saved.class_slug),
        saved,
      ])
      setNotice(`${classById(ctClassSlug)?.name ?? ctClassSlug} class teacher saved.`)
    } catch (saveError) {
      setError(saveError.message || 'Could not save the class teacher.')
    } finally {
      setCtSaving(false)
    }
  }

  const unassignClassTeacher = async (row) => {
    if (!window.confirm(`Remove ${row.staff?.full_name ?? 'this teacher'} as ${classById(row.class_slug)?.name ?? row.class_slug} class teacher?`)) return
    try {
      await deleteClassTeacher(row.class_slug)
      setClassTeachers((current) => current.filter((item) => item.class_slug !== row.class_slug))
      setNotice('Class teacher removed.')
    } catch (deleteError) {
      setError(deleteError.message || 'Could not remove the class teacher.')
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
            <div className="sm:col-span-2" ref={subjectMenuRef}>
              <span className="field-label">Subjects (select one or more)</span>
              <div className="relative mt-1.5">
                <button
                  type="button"
                  onClick={() => setSubjectMenuOpen((open) => !open)}
                  aria-haspopup="listbox"
                  aria-expanded={subjectMenuOpen}
                  className="field flex w-full items-center justify-between gap-3 text-left"
                >
                  <span className={subjects.length ? 'text-white' : 'text-white/45'}>
                    {subjects.length === 0
                      ? 'Choose subjects…'
                      : subjects.length === 1
                        ? subjects[0]
                        : `${subjects.length} subjects selected`}
                  </span>
                  <ChevronDown
                    size={15}
                    className={`shrink-0 text-white/45 transition-transform ${subjectMenuOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {subjectMenuOpen && (
                  <div
                    role="listbox"
                    aria-multiselectable="true"
                    className="absolute z-20 mt-1.5 max-h-64 w-full overflow-y-auto rounded-xl border border-white/15 bg-slate-900 p-1.5 shadow-2xl shadow-black/60"
                  >
                    {subjectOptions.map((option) => {
                      const active = subjects.includes(option)
                      return (
                        <button
                          key={option}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => toggleSubject(option)}
                          className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-[12px] transition-colors ${
                            active
                              ? 'bg-academic/20 text-white'
                              : 'text-white/65 hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          {option}
                          {active && <Check size={14} className="text-academic-200" />}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary self-end !px-5 !py-2.5 !text-[12px] disabled:opacity-60 sm:col-span-2 sm:justify-self-start"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
              {saving ? 'Saving…' : 'Assign teacher'}
            </button>
          </form>
        )}
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h3 className="text-[15px] font-semibold text-white">Class teachers</h3>
        <p className="mt-1 text-[12px] leading-relaxed text-slate-400">
          A class teacher manages the students and report sheets for one class. They can add or
          remove students, view results, and edit only skills &amp; behaviour and their remark.
        </p>
        {loading ? (
          <p className="mt-4 flex items-center gap-2 text-[12.5px] text-white/50">
            <Loader2 size={14} className="animate-spin" /> Loading…
          </p>
        ) : staff.length === 0 ? (
          <p className="mt-3 text-[12.5px] text-slate-400">Add staff first.</p>
        ) : (
          <form onSubmit={assignClassTeacher} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <label className="block">
              <span className="field-label">Staff member</span>
              <select value={ctStaffId} onChange={(event) => setCtStaffId(event.target.value)} className="field">
                {staff.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.full_name} — {(member.roles ?? []).join(', ') || 'No role set'}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="field-label">Class</span>
              <select value={ctClassSlug} onChange={(event) => setCtClassSlug(event.target.value)} className="field">
                {CLASSES.map((schoolClass) => (
                  <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name}</option>
                ))}
              </select>
            </label>
            <button type="submit" disabled={ctSaving} className="btn-primary self-end !px-5 !py-2.5 !text-[12px] disabled:opacity-60">
              {ctSaving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
              {ctSaving ? 'Saving…' : 'Assign class teacher'}
            </button>
          </form>
        )}

        {classTeachers.length > 0 && (
          <ul className="mt-4 divide-y divide-white/10">
            {classTeachers.map((row) => (
              <li key={row.class_slug} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                <div>
                  <p className="text-[12.5px] text-white">{row.staff?.full_name ?? 'Staff member'}</p>
                  <p className="text-[11px] text-white/45">{classById(row.class_slug)?.name ?? row.class_slug}</p>
                </div>
                <button
                  type="button"
                  onClick={() => unassignClassTeacher(row)}
                  aria-label={`Remove class teacher for ${row.class_slug}`}
                  className="text-white/35 hover:text-rose-300"
                >
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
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

        <div className="mt-4 space-y-2">
          {grouped.map(([slug, rows]) => (
            <details key={slug} className="group rounded-xl border border-white/10 bg-white/[0.02]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3.5 py-3 text-[12.5px] text-white [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-2">
                  {classById(slug)?.name ?? slug}
                  <span className="text-[11px] font-normal text-white/45">
                    {rows.length} subject{rows.length === 1 ? '' : 's'}
                  </span>
                </span>
                <ChevronDown
                  size={15}
                  className="shrink-0 text-white/45 transition-transform group-open:rotate-180"
                />
              </summary>
              <ul className="divide-y divide-white/10 border-t border-white/10 px-3.5">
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
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
