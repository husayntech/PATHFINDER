import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  FilePlus2,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  Trash2,
  UserRound,
} from 'lucide-react'
import {
  deleteResult,
  findResultForStudent,
  listClassSubjects,
  listResults,
  listStudents,
  publishClassResults,
  saveResult,
  updateResult,
  updateStudent,
} from '../../lib/schoolApi'
import {
  buildSubjectRows,
  currentSession,
  sessionOptions,
  subjectAverage,
  TERMS,
} from '../../lib/grades'
import { CLASSES, classById, findClass } from '../../data/classes'
import ReportSheet from '../ReportSheet'

function blankRows(subjects) {
  return (subjects ?? []).map((subject) => ({ subject, ca: '', exam: '' }))
}

export default function ResultsPanel() {
  const [students, setStudents] = useState([])
  const [studentsLoading, setStudentsLoading] = useState(true)
  const [subjectMap, setSubjectMap] = useState({})
  const [classId, setClassId] = useState(CLASSES[0].id)
  const [studentSearch, setStudentSearch] = useState('')

  const [student, setStudent] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [lookupError, setLookupError] = useState('')

  const [session, setSession] = useState(currentSession())
  const [term, setTerm] = useState(TERMS[0])
  const [resultId, setResultId] = useState(null)
  const [rows, setRows] = useState([])
  const [position, setPosition] = useState('')
  const [totalStudents, setTotalStudents] = useState('')
  const [timePresent, setTimePresent] = useState('')
  const [timeAbsent, setTimeAbsent] = useState('')
  const [teacherComment, setTeacherComment] = useState('')
  const [principalComment, setPrincipalComment] = useState('')
  const [ratings, setRatings] = useState({})
  const [nextTermBegins, setNextTermBegins] = useState('')
  const [sheetEditing, setSheetEditing] = useState(false)
  const [published, setPublished] = useState(false)

  const [saving, setSaving] = useState(false)
  const [publishAllBusy, setPublishAllBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [results, setResults] = useState([])

  const classOptions = useMemo(() => sessionOptions(), [])

  const subjectsFor = (value) => {
    const slug = findClass(value)?.id
    return subjectMap[slug] ?? classById(slug)?.subjects ?? []
  }

  const resultClassId = student?.class_id ?? classById(classId)?.name
  const computed = useMemo(
    () => buildSubjectRows(rows.filter((row) => row.subject.trim()), resultClassId),
    [rows, resultClassId]
  )
  const average = useMemo(() => subjectAverage(computed), [computed])
  const previewStudent = student
    ? {
        fullName: student.full_name,
        admissionNo: student.admission_no,
        classId: student.class_id,
        gender: student.gender,
        photoUrl: student.photo_url,
      }
    : null
  const previewResult = student
    ? {
        class_id: student.class_id,
        session,
        term,
        subjects: computed,
        average,
        position: position === '' ? null : Number(position),
        total_students: totalStudents === '' ? null : Number(totalStudents),
        time_present: timePresent === '' ? null : Number(timePresent),
        time_absent: timeAbsent === '' ? null : Number(timeAbsent),
        teacher_comment: teacherComment,
        principal_comment: principalComment,
        ratings,
        next_term_begins: nextTermBegins,
        published,
      }
    : null

  const classStudents = useMemo(
    () => students.filter((row) => findClass(row.class_id)?.id === classId),
    [students, classId]
  )

  const visibleStudents = useMemo(() => {
    const query = studentSearch.trim().toLowerCase()
    if (!query) return classStudents
    return classStudents.filter(
      (row) =>
        row.full_name?.toLowerCase().includes(query) ||
        row.admission_no?.toLowerCase().includes(query)
    )
  }, [classStudents, studentSearch])

  const loadList = async () => {
    try {
      setResults(await listResults())
    } catch (listError) {
      setError(listError.message || 'Could not load saved results.')
    }
  }

  const loadStudents = async () => {
    setStudentsLoading(true)
    try {
      const [studentRows, subjectRows] = await Promise.all([
        listStudents(),
        listClassSubjects().catch(() => []),
      ])
      const bySlug = {}
      for (const row of subjectRows) {
        bySlug[row.class_slug] = [...(bySlug[row.class_slug] ?? []), row.subject]
      }
      setStudents(studentRows)
      setSubjectMap(bySlug)
    } catch (loadError) {
      setError(loadError.message || 'Could not load students.')
    } finally {
      setStudentsLoading(false)
    }
  }

  useEffect(() => {
    loadList()
    loadStudents()
  }, [])

  useEffect(() => {
    setSheetEditing(false)
  }, [student?.id])

  const applyResult = (result) => {
    setResultId(result.id)
    setSession(result.session)
    setTerm(result.term)
    setRows(
      Array.isArray(result.subjects) && result.subjects.length
        ? result.subjects.map((row) => ({
            subject: row.subject ?? '',
            ca: row.ca ?? '',
            exam: row.exam ?? '',
          }))
        : blankRows(subjectsFor(result.class_id))
    )
    setPosition(result.position ?? '')
    setTotalStudents(result.total_students ?? '')
    setTimePresent(result.time_present ?? '')
    setTimeAbsent(result.time_absent ?? '')
    setTeacherComment(result.teacher_comment ?? '')
    setPrincipalComment(result.principal_comment ?? '')
    setRatings(
      result.ratings && typeof result.ratings === 'object' && !Array.isArray(result.ratings)
        ? result.ratings
        : {}
    )
    setNextTermBegins(result.next_term_begins ?? '')
    setPublished(Boolean(result.published))
  }

  const clearFields = () => {
    setResultId(null)
    setRows([])
    setPosition('')
    setTotalStudents('')
    setTimePresent('')
    setTimeAbsent('')
    setTeacherComment('')
    setPrincipalComment('')
    setRatings({})
    setNextTermBegins('')
    setPublished(false)
  }

  const changeClass = (slug) => {
    setClassId(slug)
    setStudent(null)
    setStudentSearch('')
    setLookupError('')
    setError('')
    setNotice('')
    clearFields()
  }

  const openStudentResult = async (record, targetSession, targetTerm) => {
    const slug = findClass(record.class_id)?.id ?? classId
    setClassId(slug)
    setStudent(record)
    setResultId(null)
    setRows(blankRows(subjectsFor(record.class_id)))
    setPosition('')
    setTotalStudents('')
    setTimePresent('')
    setTimeAbsent('')
    setTeacherComment('')
    setPrincipalComment('')
    setRatings({})
    setNextTermBegins('')
    setPublished(false)
    setLookupError('')
    setError('')
    setNotice('')
    setDetailLoading(true)
    try {
      const existing = await findResultForStudent(record.id, targetSession, targetTerm)
      if (existing) {
        applyResult(existing)
        setNotice('Loaded the saved result for this session and term.')
      }
    } catch (loadError) {
      setError(loadError.message || 'Could not load this student’s result.')
    } finally {
      setDetailLoading(false)
    }
  }

  const selectStudent = (record) => openStudentResult(record, session, term)

  const changePeriod = (nextSession, nextTerm) => {
    setSession(nextSession)
    setTerm(nextTerm)
    if (student) openStudentResult(student, nextSession, nextTerm)
  }

  const lookup = () => {
    const query = studentSearch.trim().toLowerCase()
    if (!query) {
      setLookupError('Type a student name or admission number first.')
      return
    }
    const match =
      classStudents.find((row) => row.admission_no?.toLowerCase() === query) ??
      classStudents.find((row) => row.full_name?.toLowerCase().includes(query))
    if (!match) {
      setLookupError(`No student matches that name or admission number in ${classById(classId)?.name}.`)
      return
    }
    setLookupError('')
    selectStudent(match)
  }

  const loadSaved = async () => {
    if (!student) return
    setError('')
    setNotice('')
    try {
      const existing = await findResultForStudent(student.id, session, term)
      if (!existing) {
        setNotice('No saved result for that session and term yet. Fill the scores below.')
        clearFields()
        setRows(blankRows(subjectsFor(student.class_id)))
        return
      }
      applyResult(existing)
      setNotice('Loaded the saved result.')
    } catch (loadError) {
      setError(loadError.message || 'Could not load the saved result.')
    }
  }

  const updateRow = (index, field, value) => {
    setRows((current) =>
      current.map((row, rowIndex) => (rowIndex === index ? { ...row, [field]: value } : row))
    )
  }

  const rate = (label, value) => {
    setRatings((current) => {
      const next = { ...current }
      if (Number(next[label]) === value) delete next[label]
      else next[label] = value
      return next
    })
  }

  const editStudentField = (field, value) => {
    if (!student) return
    setStudent((current) => (current ? { ...current, [field]: value } : current))
    setStudents((current) =>
      current.map((row) => (row.id === student.id ? { ...row, [field]: value } : row))
    )
  }

  const editResultField = (field, value) => {
    if (field === 'total_students') setTotalStudents(value)
    else if (field === 'time_present') setTimePresent(value)
    else if (field === 'time_absent') setTimeAbsent(value)
    else if (field === 'position') setPosition(value)
    else if (field === 'session') setSession(value)
    else if (field === 'teacher_comment') setTeacherComment(value)
    else if (field === 'principal_comment') setPrincipalComment(value)
    else if (field === 'next_term_begins') setNextTermBegins(value)
  }

  const persist = async () => {
    if (!student) {
      setError('Select a student first.')
      return
    }
    const scored = computed.filter((row) => row.subject)
    if (!scored.length) {
      setError('Add at least one subject with scores.')
      return
    }
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const saved = await saveResult({
        student_id: student.id,
        session,
        term,
        class_id: student.class_id,
        subjects: scored,
        average,
        position: position === '' ? null : Number(position),
        total_students: totalStudents === '' ? null : Number(totalStudents),
        time_present: timePresent === '' ? null : Number(timePresent),
        time_absent: timeAbsent === '' ? null : Number(timeAbsent),
        teacher_comment: teacherComment || null,
        principal_comment: principalComment || null,
        ratings,
        next_term_begins: nextTermBegins || null,
        published,
      })
      await updateStudent(student.id, {
        full_name: student.full_name,
        gender: student.gender || null,
        class_id: student.class_id,
      })
      setResultId(saved.id)
      setNotice(published ? 'Result saved and published.' : 'Result saved as unpublished.')
      await loadList()
    } catch (saveError) {
      setError(saveError.message || 'Could not save the result.')
    } finally {
      setSaving(false)
    }
  }

  const togglePublished = async (row) => {
    try {
      await updateResult(row.id, { published: !row.published })
      await loadList()
    } catch (toggleError) {
      setError(toggleError.message || 'Could not change the published state.')
    }
  }

  const classDrafts = useMemo(
    () =>
      results.filter(
        (row) =>
          findClass(row.class_id)?.id === classId &&
          row.session === session &&
          row.term === term &&
          !row.published
      ).length,
    [results, classId, session, term]
  )

  const publishAllDrafts = async () => {
    setPublishAllBusy(true)
    setError('')
    setNotice('')
    try {
      let changed
      try {
        changed = await publishClassResults(classId, session, term, true)
      } catch (rpcError) {
        // Older database without the RPC yet: the admin can update the drafts directly.
        const targets = results.filter(
          (row) =>
            findClass(row.class_id)?.id === classId &&
            row.session === session &&
            row.term === term &&
            !row.published
        )
        if (!targets.length) throw rpcError
        for (const row of targets) await updateResult(row.id, { published: true })
        changed = targets.length
      }
      await loadList()
      if (student) setPublished(true)
      setNotice(
        changed
          ? `${changed} result${changed === 1 ? '' : 's'} published for ${classById(classId)?.name} · ${session} · ${term}.`
          : 'All results for this class and term are already published.'
      )
    } catch (publishError) {
      setError(publishError.message || 'Could not publish the results.')
    } finally {
      setPublishAllBusy(false)
    }
  }

  const remove = async (row) => {
    if (!window.confirm(`Delete the ${row.term} ${row.session} result for ${row.students?.full_name}?`)) return
    try {
      await deleteResult(row.id)
      if (resultId === row.id) {
        clearFields()
        setRows(student ? blankRows(subjectsFor(student.class_id)) : [])
      }
      await loadList()
      setNotice('Result deleted.')
    } catch (deleteError) {
      setError(deleteError.message || 'Could not delete the result.')
    }
  }

  const currentResult =
    student && resultId ? results.find((row) => row.id === resultId) ?? null : null

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl text-white">Resultsheet</h2>
        <p className="mt-1 text-[12.5px] text-slate-400">
          Choose a class and a student, then edit scores and details directly on the complete report sheet.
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

      <div className="grid gap-5 xl:grid-cols-[270px_minmax(0,1fr)]">
        <aside className="space-y-4 xl:sticky xl:top-6 xl:self-start">
          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/45">Classes</h3>
            <div className="mt-2 flex flex-col gap-1.5">
              {CLASSES.map((schoolClass) => {
                const active = schoolClass.id === classId
                const count = students.filter((row) => findClass(row.class_id)?.id === schoolClass.id).length
                return (
                  <button
                    key={schoolClass.id}
                    type="button"
                    onClick={() => changeClass(schoolClass.id)}
                    className={`flex items-center justify-between rounded-xl px-3 py-2 text-left text-[12px] font-semibold transition-colors ${
                      active ? 'bg-academic text-white' : 'text-white/60 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {schoolClass.name}
                    <span className={`text-[10px] font-bold ${active ? 'text-white/80' : 'text-white/35'}`}>
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/45">
              Students · {classById(classId)?.name}
            </h3>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <label className="block">
                <span className="field-label">Session</span>
                <input
                  list="result-sessions-side"
                  value={session}
                  onChange={(event) => changePeriod(event.target.value, term)}
                  className="field !py-2 !text-[11.5px]"
                />
                <datalist id="result-sessions-side">
                  {classOptions.map((value) => <option key={value} value={value} />)}
                </datalist>
              </label>
              <label className="block">
                <span className="field-label">Term</span>
                <select
                  value={term}
                  onChange={(event) => changePeriod(session, event.target.value)}
                  className="field !py-2 !text-[11.5px]"
                >
                  {TERMS.map((value) => <option key={value}>{value}</option>)}
                </select>
              </label>
            </div>
            <button
              type="button"
              onClick={publishAllDrafts}
              disabled={publishAllBusy || classDrafts === 0}
              className="btn-primary mt-2 w-full !px-3 !py-2 !text-[11px] disabled:opacity-45"
            >
              {publishAllBusy ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}
              {publishAllBusy ? 'Publishing…' : `Publish all (${classDrafts})`}
            </button>
            <label className="relative mt-2 block">
              <Search size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                value={studentSearch}
                onChange={(event) => setStudentSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    lookup()
                  }
                }}
                placeholder="Search name or admission no."
                className="field !py-2 !pl-8 !text-[11.5px]"
              />
            </label>
            {lookupError && <p className="mt-1.5 text-[10.5px] text-rose-300">{lookupError}</p>}
            {studentsLoading ? (
              <p className="mt-3 flex items-center gap-2 text-[11.5px] text-white/50">
                <Loader2 size={12} className="animate-spin" /> Loading…
              </p>
            ) : visibleStudents.length === 0 ? (
              <p className="mt-3 text-[11.5px] text-slate-400">
                No students in this class{studentSearch ? ' match your search' : ''}.
              </p>
            ) : (
              <ul className="mt-2 max-h-[420px] divide-y divide-white/10 overflow-y-auto">
                {visibleStudents.map((record) => {
                  const saved = results.find(
                    (row) => row.student_id === record.id && row.session === session && row.term === term
                  )
                  return (
                  <li key={record.id}>
                    <button
                      type="button"
                      onClick={() => selectStudent(record)}
                      className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left transition-colors hover:bg-white/[0.06] ${
                        student?.id === record.id ? 'bg-white/[0.08]' : ''
                      }`}
                    >
                      <span className="h-7 w-6 shrink-0 overflow-hidden rounded border border-white/15 bg-white/[0.06]">
                        {record.photo_url ? (
                          <img src={record.photo_url} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <span className="flex h-full items-center justify-center text-white/30">
                            <UserRound size={12} />
                          </span>
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11.5px] font-semibold text-white">
                          {record.full_name}
                        </span>
                        <span className="block truncate font-mono text-[10px] text-white/40">
                          {record.admission_no}
                        </span>
                        {saved && (
                          <span className="mt-1 flex items-center gap-1.5">
                            <span className={`rounded-full px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.1em] ${
                              saved.published ? 'bg-emerald-400/15 text-emerald-200' : 'bg-white/10 text-white/50'
                            }`}>
                              {saved.published ? 'Published' : 'Draft'}
                            </span>
                            <span className="text-[9.5px] text-white/40">Avg {saved.average ?? '—'}%</span>
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                  )
                })}
              </ul>
            )}
          </section>
        </aside>

        <div className="min-w-0 space-y-5">
          {!student ? (
            <section className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center">
              <FilePlus2 size={26} className="mx-auto text-white/30" />
              <p className="mt-3 text-[13px] font-semibold text-white">Select a student</p>
              <p className="mt-1 text-[11.5px] text-white/45">
                Pick any class on the left, then choose a student. Their full resultsheet opens here.
              </p>
            </section>
          ) : (
            <>
              <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-academic/25 bg-academic/10 px-4 py-3">
                  <div>
                    <p className="text-[13px] font-semibold text-white">{student.full_name}</p>
                    <p className="text-[11px] text-white/55">
                      {student.admission_no} · {student.class_id}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    {currentResult && (
                      <button
                        type="button"
                        onClick={() => togglePublished(currentResult)}
                        className={`rounded-full px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.12em] ${
                          currentResult.published ? 'bg-emerald-400/15 text-emerald-200' : 'bg-white/10 text-white/50'
                        }`}
                      >
                        {currentResult.published ? 'Published' : 'Draft'}
                      </button>
                    )}
                    {currentResult && (
                      <button
                        type="button"
                        onClick={() => remove(currentResult)}
                        aria-label="Delete result"
                        className="text-white/40 hover:text-rose-300"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setStudent(null)
                        clearFields()
                      }}
                      className="text-[11.5px] font-semibold text-white/55 hover:text-white"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11.5px] text-white/55">
                    {session} · {term}
                  </p>
                  <button type="button" onClick={loadSaved} className="btn-outline !px-4 !py-2 !text-[11.5px]">
                    <RefreshCw size={13} /> Reload saved
                  </button>
                </div>

                {detailLoading && (
                  <p className="mt-3 flex items-center gap-2 text-[11.5px] text-white/50">
                    <Loader2 size={12} className="animate-spin" /> Loading saved result…
                  </p>
                )}

                <p className="mt-4 text-[11.5px] text-white/45">
                  Edit the scores, ratings, times, position and comments directly on the report
                  sheet below, then save the result.
                </p>

                <label className="mt-3 flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[12px] text-white/75">
                  <input
                    type="checkbox"
                    checked={published}
                    onChange={(event) => setPublished(event.target.checked)}
                    className="h-4 w-4 accent-academic"
                  />
                  Publish to students and the public results page
                </label>

                <button
                  type="button"
                  onClick={persist}
                  disabled={saving}
                  className="btn-primary mt-4 !px-5 !py-2.5 !text-[12px] disabled:opacity-60"
                >
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                  {saving ? 'Saving…' : resultId ? 'Update result' : 'Save result'}
                </button>
              </section>
            </>
          )}
        </div>
      </div>

      {previewStudent && previewResult && (
        <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 text-[15px] font-semibold text-white">
                <FilePlus2 size={16} className="text-academic-200" /> Complete report sheet
              </h3>
              <p className="mt-1 max-w-xl text-[11.5px] text-white/45">
                This is the full sheet parents and students see, shown at full A4 width.{' '}
                {sheetEditing
                  ? 'Edit any field directly below, then save the result.'
                  : 'Click Edit sheet to change values directly on the sheet.'}{' '}
                Sheet editing only changes this result. It is separate from the website editor.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {sheetEditing && (
                <button
                  type="button"
                  onClick={() =>
                    setRows((current) => [...current, { subject: '', ca: '', exam: '' }])
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-[11.5px] font-semibold text-white/75 transition-colors hover:border-white/40 hover:text-white"
                >
                  <Plus size={14} /> Add subject row
                </button>
              )}
              <button
              type="button"
              onClick={() => setSheetEditing((current) => !current)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[11.5px] font-semibold transition-colors ${
                sheetEditing
                  ? 'bg-white text-slate-900 hover:bg-white/90'
                  : 'border border-white/20 text-white/75 hover:border-white/40 hover:text-white'
              }`}
            >
              <Pencil size={14} />
              {sheetEditing ? 'Done editing' : 'Edit sheet'}
              </button>
            </div>
          </div>
          <div className="mt-4">
            <ReportSheet
              student={previewStudent}
              result={previewResult}
              editable={sheetEditing}
              onStudentChange={editStudentField}
              onFieldChange={editResultField}
              onSubjectChange={updateRow}
              onRateChange={rate}
            />
          </div>
        </section>
      )}

    </div>
  )
}
