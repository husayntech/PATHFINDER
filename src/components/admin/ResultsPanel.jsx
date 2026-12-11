import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  FilePlus2,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Search,
  Trash2,
} from 'lucide-react'
import {
  deleteResult,
  findResultForStudent,
  findStudentByAdmission,
  listResults,
  saveResult,
  updateResult,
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
import { findClass } from '../../data/classes'

function blankRows(classId) {
  const schoolClass = findClass(classId)
  return (schoolClass?.subjects ?? ['English Language', 'Mathematics']).map((subject) => ({
    subject,
    ca: '',
    exam: '',
  }))
}

export default function ResultsPanel() {
  const [admission, setAdmission] = useState('')
  const [student, setStudent] = useState(null)
  const [lookupLoading, setLookupLoading] = useState(false)
  const [lookupError, setLookupError] = useState('')

  const [session, setSession] = useState(currentSession())
  const [term, setTerm] = useState(TERMS[0])
  const [resultId, setResultId] = useState(null)
  const [rows, setRows] = useState([])
  const [position, setPosition] = useState('')
  const [totalStudents, setTotalStudents] = useState('')
  const [teacherComment, setTeacherComment] = useState('')
  const [principalComment, setPrincipalComment] = useState('')
  const [published, setPublished] = useState(false)

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [results, setResults] = useState([])
  const [listLoading, setListLoading] = useState(true)
  const [listSearch, setListSearch] = useState('')

  const classOptions = useMemo(() => sessionOptions(), [])

  const classId = student?.class_id
  const { ca: caMax, exam: examMax } = scoreSplitFor(classId)
  const computed = useMemo(
    () => buildSubjectRows(rows.filter((row) => row.subject.trim()), classId),
    [rows, classId]
  )
  const average = useMemo(() => subjectAverage(computed), [computed])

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

  useEffect(() => {
    loadList()
  }, [])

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
        : blankRows(result.class_id)
    )
    setPosition(result.position ?? '')
    setTotalStudents(result.total_students ?? '')
    setTeacherComment(result.teacher_comment ?? '')
    setPrincipalComment(result.principal_comment ?? '')
    setPublished(Boolean(result.published))
  }

  const clearForm = () => {
    setStudent(null)
    setAdmission('')
    setResultId(null)
    setRows([])
    setPosition('')
    setTotalStudents('')
    setTeacherComment('')
    setPrincipalComment('')
    setPublished(false)
    setLookupError('')
    setError('')
    setNotice('')
  }

  const lookup = async () => {
    setLookupError('')
    setError('')
    setNotice('')
    if (!admission.trim()) {
      setLookupError('Enter an admission number first.')
      return
    }
    setLookupLoading(true)
    try {
      const record = await findStudentByAdmission(admission)
      if (!record) {
        setLookupError('No student matches that admission number.')
        setStudent(null)
        return
      }
      setStudent(record)
      setResultId(null)
      setRows(blankRows(record.class_id))
      setPosition('')
      setTotalStudents('')
      setTeacherComment('')
      setPrincipalComment('')
      setPublished(false)
      const existing = await findResultForStudent(record.id, session, term)
      if (existing) {
        applyResult(existing)
        setNotice('Loaded the saved result for this session and term.')
      }
    } catch (lookupFailure) {
      setLookupError(lookupFailure.message || 'Could not find that student.')
    } finally {
      setLookupLoading(false)
    }
  }

  const loadSaved = async () => {
    if (!student) return
    setError('')
    setNotice('')
    try {
      const existing = await findResultForStudent(student.id, session, term)
      if (!existing) {
        setNotice('No saved result for that session and term yet. Fill the scores below.')
        setResultId(null)
        setRows(blankRows(student.class_id))
        setPosition('')
        setTotalStudents('')
        setTeacherComment('')
        setPrincipalComment('')
        setPublished(false)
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

  const addRow = () => setRows((current) => [...current, { subject: '', ca: '', exam: '' }])
  const removeRow = (index) => setRows((current) => current.filter((_, rowIndex) => rowIndex !== index))

  const persist = async () => {
    if (!student) {
      setError('Look up a student first.')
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
        teacher_comment: teacherComment || null,
        principal_comment: principalComment || null,
        published,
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
    setAdmission(row.students?.admission_no ?? '')
    setStudent({
      id: row.student_id,
      full_name: row.students?.full_name ?? '',
      admission_no: row.students?.admission_no ?? '',
      class_id: row.class_id,
    })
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
      if (resultId === row.id) clearForm()
      await loadList()
      setNotice('Result deleted.')
    } catch (deleteError) {
      setError(deleteError.message || 'Could not delete the result.')
    }
  }

  const filteredResults = results.filter((row) => {
    const term = listSearch.trim().toLowerCase()
    if (!term) return true
    return (
      row.students?.full_name?.toLowerCase().includes(term) ||
      row.students?.admission_no?.toLowerCase().includes(term) ||
      row.session?.toLowerCase().includes(term)
    )
  })

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl text-white">Term results</h2>
        <p className="mt-1 text-[12.5px] text-slate-400">
          Enter CA and exam scores. Totals, grades and the average are calculated automatically.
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
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <label className="relative block">
            <span className="field-label">Find student by admission number</span>
            <Search size={15} className="pointer-events-none absolute bottom-3.5 left-3.5 text-white/40" />
            <input
              value={admission}
              onChange={(event) => setAdmission(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  lookup()
                }
              }}
              placeholder="PIC/2026/001"
              className="field pl-10"
            />
          </label>
          <button
            type="button"
            onClick={lookup}
            disabled={lookupLoading}
            className="btn-primary self-end !px-5 !py-3 !text-[12px] disabled:opacity-60"
          >
            {lookupLoading ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
            {lookupLoading ? 'Looking…' : 'Look up'}
          </button>
        </div>
        {lookupError && <p className="mt-2 text-[11.5px] text-rose-300">{lookupError}</p>}

        {student && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-academic/25 bg-academic/10 px-4 py-3">
            <div>
              <p className="text-[13px] font-semibold text-white">{student.full_name}</p>
              <p className="text-[11px] text-white/55">
                {student.admission_no} · {student.class_id}
              </p>
            </div>
            <button type="button" onClick={clearForm} className="text-[11.5px] font-semibold text-white/55 hover:text-white">
              Clear
            </button>
          </div>
        )}

        {student && (
          <>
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

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-[12px]">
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
                    const graded = gradeFor(total, classId)
                    return (
                      <tr key={index} className="border-b border-white/5">
                        <td className="py-2 pr-2">
                          <input
                            value={row.subject}
                            onChange={(event) => updateRow(index, 'subject', event.target.value)}
                            className="field !py-2 !text-[12px]"
                          />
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

            <button type="button" onClick={addRow} className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-academic-200 hover:text-white">
              <Plus size={13} /> Add subject
            </button>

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

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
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
              <label className="flex items-center gap-2.5 self-end rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[12px] text-white/75">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(event) => setPublished(event.target.checked)}
                  className="h-4 w-4 accent-academic"
                />
                Publish to students and the public results page
              </label>
            </div>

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

            <button
              type="button"
              onClick={persist}
              disabled={saving}
              className="btn-primary mt-4 !px-5 !py-2.5 !text-[12px] disabled:opacity-60"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              {saving ? 'Saving…' : resultId ? 'Update result' : 'Save result'}
            </button>
          </>
        )}
      </section>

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
                    {row.students?.admission_no} · {row.session} · {row.term} · Avg {row.average ?? '—'}%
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
