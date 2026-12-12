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
  Trash2,
  UserRound,
} from 'lucide-react'
import {
  deleteResult,
  findResultForStudent,
  listClassSubjects,
  listResults,
  listStudents,
  saveResult,
  updateResult,
  updateStudent,
} from '../../lib/schoolApi'
import {
  buildSubjectRows,
  currentSession,
  gradeFor,
  scoreSplitFor,
  sessionOptions,
  subjectAverage,
  TERMS,
} from '../../lib/grades'
import { CLASSES, classById, findClass } from '../../data/classes'
import { BEHAVIOUR_SKILLS, PRACTICAL_SKILLS, RATING_COLUMNS } from '../../lib/ratings'
import ReportSheet from '../ReportSheet'

function blankRows(subjects) {
  return (subjects ?? []).map((subject) => ({ subject, ca: '', exam: '' }))
}

function RatingList({ title, items, ratings, onRate }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/40">{title}</p>
      <ul className="mt-2 space-y-1.5">
        {items.map((label) => {
          const current = Number(ratings[label])
          return (
            <li key={label} className="flex items-center justify-between gap-2">
              <span className="text-[11.5px] text-white/70">{label}</span>
              <span className="flex items-center gap-1">
                {RATING_COLUMNS.map((value) => {
                  const active = current === value
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => onRate(label, value)}
                      aria-label={`${label}: ${value}`}
                      aria-pressed={active}
                      className={`h-6 w-6 rounded text-[10.5px] font-bold transition-colors ${
                        active
                          ? 'bg-academic text-white'
                          : 'border border-white/15 text-white/50 hover:border-white/35 hover:text-white'
                      }`}
                    >
                      {value}
                    </button>
                  )
                })}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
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
  const [customSubject, setCustomSubject] = useState('')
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
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [results, setResults] = useState([])
  const [listLoading, setListLoading] = useState(true)
  const [listSearch, setListSearch] = useState('')

  const classOptions = useMemo(() => sessionOptions(), [])

  const subjectsFor = (value) => {
    const slug = findClass(value)?.id
    return subjectMap[slug] ?? classById(slug)?.subjects ?? []
  }

  const subjectOptions = useMemo(
    () => subjectMap[classId] ?? classById(classId)?.subjects ?? [],
    [subjectMap, classId]
  )

  const resultClassId = student?.class_id ?? classById(classId)?.name
  const { ca: caMax, exam: examMax } = scoreSplitFor(resultClassId)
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
    setListLoading(true)
    try {
      setResults(await listResults())
    } catch (listError) {
      setError(listError.message || 'Could not load saved results.')
    } finally {
      setListLoading(false)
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
    setCustomSubject('')
    setLookupError('')
    setError('')
    setNotice('')
    clearFields()
  }

  const selectStudent = async (record) => {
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
    setCustomSubject('')
    setLookupError('')
    setError('')
    setNotice('')
    setDetailLoading(true)
    try {
      const existing = await findResultForStudent(record.id, session, term)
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

  const addRow = () => {
    const unused = subjectOptions.find((option) => !rows.some((row) => row.subject === option))
    setRows((current) => [...current, { subject: unused ?? '', ca: '', exam: '' }])
  }

  const addCustomSubject = () => {
    const subject = customSubject.trim()
    if (!subject) return
    setRows((current) =>
      current.some((row) => row.subject === subject)
        ? current
        : [...current, { subject, ca: '', exam: '' }]
    )
    setCustomSubject('')
  }

  const removeRow = (index) => setRows((current) => current.filter((_, rowIndex) => rowIndex !== index))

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

  const editFromList = async (row) => {
    setStudent({
      id: row.student_id,
      full_name: row.students?.full_name ?? '',
      admission_no: row.students?.admission_no ?? '',
      class_id: row.class_id,
      gender: row.students?.gender ?? '',
      photo_url: row.students?.photo_url ?? '',
    })
    setClassId(findClass(row.class_id)?.id ?? classId)
    setStudentSearch(row.students?.admission_no ?? '')
    try {
      const existing = await findResultForStudent(row.student_id, row.session, row.term)
      if (existing) applyResult(existing)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (loadError) {
      setError(loadError.message || 'Could not load that result.')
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

  const remove = async (row) => {
    if (!window.confirm(`Delete the ${row.term} ${row.session} result for ${row.students?.full_name}?`)) return
    try {
      await deleteResult(row.id)
      if (resultId === row.id) {
        clearFields()
        setStudent(null)
      }
      await loadList()
      setNotice('Result deleted.')
    } catch (deleteError) {
      setError(deleteError.message || 'Could not delete the result.')
    }
  }

  const filteredResults = results.filter((row) => {
    const query = listSearch.trim().toLowerCase()
    if (!query) return true
    return (
      row.students?.full_name?.toLowerCase().includes(query) ||
      row.students?.admission_no?.toLowerCase().includes(query) ||
      row.session?.toLowerCase().includes(query)
    )
  })

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl text-white">Resultsheet</h2>
        <p className="mt-1 text-[12.5px] text-slate-400">
          Choose a class, select a student, and edit their scores while the complete report sheet
          updates beside the form.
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
                placeholder="Name or admission no."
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
                {visibleStudents.map((record) => (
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
                      <span className="min-w-0">
                        <span className="block truncate text-[11.5px] font-semibold text-white">
                          {record.full_name}
                        </span>
                        <span className="block truncate font-mono text-[10px] text-white/40">
                          {record.admission_no}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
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

                <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                  <label className="block">
                    <span className="field-label">Session</span>
                    <input
                      list="result-sessions"
                      value={session}
                      onChange={(event) => setSession(event.target.value)}
                      className="field"
                    />
                    <datalist id="result-sessions">
                      {classOptions.map((value) => <option key={value} value={value} />)}
                    </datalist>
                  </label>
                  <label className="block">
                    <span className="field-label">Term</span>
                    <select value={term} onChange={(event) => setTerm(event.target.value)} className="field">
                      {TERMS.map((value) => <option key={value}>{value}</option>)}
                    </select>
                  </label>
                  <button type="button" onClick={loadSaved} className="btn-outline self-end !px-4 !py-3 !text-[11.5px]">
                    <RefreshCw size={13} /> Load saved
                  </button>
                </div>

                {detailLoading && (
                  <p className="mt-3 flex items-center gap-2 text-[11.5px] text-white/50">
                    <Loader2 size={12} className="animate-spin" /> Loading saved result…
                  </p>
                )}

                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[520px] border-collapse text-[12px]">
                    <thead>
                      <tr className="border-b border-white/10 text-left text-[10px] uppercase tracking-[0.12em] text-white/45">
                        <th className="py-2 pr-2 font-semibold">Subject</th>
                        <th className="w-20 px-2 py-2 font-semibold">CA ({caMax})</th>
                        <th className="w-20 px-2 py-2 font-semibold">Exam ({examMax})</th>
                        <th className="w-16 px-2 py-2 font-semibold">Total</th>
                        <th className="w-14 px-2 py-2 font-semibold">Grade</th>
                        <th className="w-10 px-2 py-2" />
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row, index) => {
                        const total = (Number(row.ca) || 0) + (Number(row.exam) || 0)
                        const graded = gradeFor(total, student.class_id)
                        return (
                          <tr key={index} className="border-b border-white/5">
                            <td className="py-2 pr-2">
                              <select
                                value={row.subject}
                                onChange={(event) => updateRow(index, 'subject', event.target.value)}
                                className="field !py-2 !text-[12px]"
                              >
                                <option value="">Select subject</option>
                                {subjectOptions.map((option) => (
                                  <option key={option} value={option}>{option}</option>
                                ))}
                                {row.subject && !subjectOptions.includes(row.subject) && (
                                  <option value={row.subject}>{row.subject}</option>
                                )}
                              </select>
                            </td>
                            <td className="px-1 py-2">
                              <input
                                type="number"
                                min="0"
                                max={caMax}
                                value={row.ca}
                                onChange={(event) => updateRow(index, 'ca', event.target.value)}
                                className="field !px-2 !py-2 !text-[12px]"
                              />
                            </td>
                            <td className="px-1 py-2">
                              <input
                                type="number"
                                min="0"
                                max={examMax}
                                value={row.exam}
                                onChange={(event) => updateRow(index, 'exam', event.target.value)}
                                className="field !px-2 !py-2 !text-[12px]"
                              />
                            </td>
                            <td className="px-2 py-2 font-bold text-white">{total}</td>
                            <td className="px-2 py-2 font-bold text-academic-200">{graded.grade}</td>
                            <td className="px-1 py-2">
                              <button
                                type="button"
                                onClick={() => removeRow(index)}
                                aria-label={`Remove ${row.subject || 'subject'}`}
                                className="text-white/35 hover:text-rose-300"
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={addRow}
                    className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-academic-200 hover:text-white"
                  >
                    <Plus size={13} /> Add subject
                  </button>
                  <span className="text-white/20">·</span>
                  <input
                    value={customSubject}
                    onChange={(event) => setCustomSubject(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault()
                        addCustomSubject()
                      }
                    }}
                    placeholder="Other subject"
                    className="field !w-44 !py-2 !text-[11.5px]"
                  />
                  <button type="button" onClick={addCustomSubject} className="btn-outline !px-3.5 !py-2 !text-[11px]">
                    Add custom
                  </button>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                    <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/40">Subjects</p>
                    <p className="text-lg font-semibold text-white">{computed.length}</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                    <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/40">Average</p>
                    <p className="text-lg font-semibold text-white">{average}%</p>
                  </div>
                  <label className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5">
                    <span className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/40">Position</span>
                    <input
                      type="number"
                      min="1"
                      value={position}
                      onChange={(event) => setPosition(event.target.value)}
                      placeholder="e.g. 3"
                      className="mt-0.5 w-full bg-transparent text-[15px] font-semibold text-white outline-none placeholder:text-white/25"
                    />
                  </label>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <label className="block">
                    <span className="field-label">Students in class</span>
                    <input
                      type="number"
                      min="1"
                      value={totalStudents}
                      onChange={(event) => setTotalStudents(event.target.value)}
                      placeholder="e.g. 28"
                      className="field"
                    />
                  </label>
                  <label className="block">
                    <span className="field-label">Time present</span>
                    <input
                      type="number"
                      min="0"
                      value={timePresent}
                      onChange={(event) => setTimePresent(event.target.value)}
                      placeholder="e.g. 112"
                      className="field"
                    />
                  </label>
                  <label className="block">
                    <span className="field-label">Time absent</span>
                    <input
                      type="number"
                      min="0"
                      value={timeAbsent}
                      onChange={(event) => setTimeAbsent(event.target.value)}
                      placeholder="e.g. 8"
                      className="field"
                    />
                  </label>
                </div>
                <label className="mt-3 flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[12px] text-white/75">
                  <input
                    type="checkbox"
                    checked={published}
                    onChange={(event) => setPublished(event.target.checked)}
                    className="h-4 w-4 accent-academic"
                  />
                  Publish to students and the public results page
                </label>

                <div className="mt-3 grid gap-3">
                  <label className="block">
                    <span className="field-label">Class teacher’s comment</span>
                    <textarea
                      rows={2}
                      value={teacherComment}
                      onChange={(event) => setTeacherComment(event.target.value)}
                      className="field resize-none"
                    />
                  </label>
                  <label className="block">
                    <span className="field-label">Principal’s comment</span>
                    <textarea
                      rows={2}
                      value={principalComment}
                      onChange={(event) => setPrincipalComment(event.target.value)}
                      className="field resize-none"
                    />
                  </label>
                </div>

                <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/45">
                      Skills &amp; behaviour
                    </p>
                    <div className="flex items-center gap-3">
                      <p className="text-[10.5px] text-white/40">
                        5 Excellent · 4 Good · 3 Fairly Good · 2 Poor · 1 Very Poor
                      </p>
                      <button
                        type="button"
                        onClick={() => setRatings({})}
                        className="text-[10.5px] font-semibold text-white/40 hover:text-white"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                  <p className="mt-1 text-[10.5px] text-white/35">
                    Click a number to rate; click the same number again to clear it.
                  </p>
                  <div className="mt-3 grid gap-5 md:grid-cols-2">
                    <RatingList
                      title="Behaviour"
                      items={BEHAVIOUR_SKILLS}
                      ratings={ratings}
                      onRate={rate}
                    />
                    <RatingList
                      title="Practical skills"
                      items={PRACTICAL_SKILLS}
                      ratings={ratings}
                      onRate={rate}
                    />
                  </div>
                </div>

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
                  : 'Click Edit sheet to change values directly on the sheet.'}
              </p>
            </div>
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

      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-[15px] font-semibold text-white">
            <FilePlus2 size={16} className="text-academic-200" /> Saved results
          </h3>
          <div className="flex items-center gap-2">
            <input
              value={listSearch}
              onChange={(event) => setListSearch(event.target.value)}
              placeholder="Filter results"
              className="field !w-44 !py-2 !text-[11.5px]"
            />
            <button type="button" onClick={loadList} className="text-white/50 hover:text-white" aria-label="Refresh results">
              <RefreshCw size={14} className={listLoading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        {listLoading ? (
          <p className="mt-4 flex items-center gap-2 text-[12.5px] text-white/50">
            <Loader2 size={14} className="animate-spin" /> Loading…
          </p>
        ) : filteredResults.length === 0 ? (
          <p className="mt-4 text-[12.5px] text-slate-400">No results saved yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-white/10">
            {filteredResults.map((row) => (
              <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-semibold text-white">
                    {row.students?.full_name ?? 'Student'}
                  </p>
                  <p className="text-[11px] text-white/45">
                    {row.students?.admission_no} · {findClass(row.class_id)?.name ?? row.class_id} · {row.session} · {row.term} · Avg {row.average ?? '—'}%
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => togglePublished(row)}
                    className={`rounded-full px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.12em] ${
                      row.published ? 'bg-emerald-400/15 text-emerald-200' : 'bg-white/10 text-white/50'
                    }`}
                  >
                    {row.published ? 'Published' : 'Draft'}
                  </button>
                  <button
                    type="button"
                    onClick={() => editFromList(row)}
                    className="rounded-full border border-white/15 px-3 py-1.5 text-[10.5px] font-semibold text-white/70 hover:text-white"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(row)}
                    aria-label="Delete result"
                    className="text-white/35 hover:text-rose-300"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
