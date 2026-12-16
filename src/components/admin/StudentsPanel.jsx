import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  FileText,
  Loader2,
  Pencil,
  RefreshCw,
  Save,
  Search,
  Trash2,
  Upload,
  UserPlus,
  UserRound,
  X,
} from 'lucide-react'
import ReportSheet from '../ReportSheet'
import { uploadImage } from '../../lib/contentApi'
import {
  addStudent,
  deleteStudent,
  fetchStudentResults,
  listClassSubjects,
  listStudents,
  updateStudent,
  updateStudentPhoto,
} from '../../lib/schoolApi'
import { ADMISSION_CLASSES } from '../../data/site'
import { CLASSES, findClass } from '../../data/classes'

const EMPTY_ADD_FORM = {
  full_name: '',
  admission_no: '',
  class_id: ADMISSION_CLASSES[0],
  gender: '',
  dob: '',
  email: '',
  phone: '',
  guardian_name: '',
  guardian_phone: '',
  status: 'Active',
}

export default function StudentsPanel() {
  const [students, setStudents] = useState([])
  const [classSubjects, setClassSubjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('All classes')
  const [adding, setAdding] = useState(false)
  const [batchOpen, setBatchOpen] = useState(false)
  const [batchText, setBatchText] = useState('')
  const [batchClass, setBatchClass] = useState(ADMISSION_CLASSES[0])
  const [batchSaving, setBatchSaving] = useState(false)
  const [batchError, setBatchError] = useState('')
  const [addForm, setAddForm] = useState(EMPTY_ADD_FORM)
  const [addSaving, setAddSaving] = useState(false)
  const [addError, setAddError] = useState('')
  const [selected, setSelected] = useState(null)
  const [results, setResults] = useState([])
  const [resultsLoading, setResultsLoading] = useState(false)
  const [viewing, setViewing] = useState(null)
  const [photoUploading, setPhotoUploading] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState(null)
  const [editSaving, setEditSaving] = useState(false)
  const [editError, setEditError] = useState('')
  const photoInputRef = useRef(null)

  const load = async () => {
    setLoading(true)
    try {
      const [rows, subjectRows] = await Promise.all([
        listStudents(),
        listClassSubjects().catch(() => []),
      ])
      setStudents(rows)
      setClassSubjects(subjectRows)
      setError('')
    } catch (loadError) {
      setError(loadError.message || 'Could not load students.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const remove = async (student) => {
    if (!window.confirm(`Delete ${student.full_name} and all their results?`)) return
    setError('')
    setNotice('')
    try {
      await deleteStudent(student.id)
      if (selected?.id === student.id) setSelected(null)
      setNotice(`${student.full_name} deleted.`)
      await load()
    } catch (deleteError) {
      setError(deleteError.message || 'Could not delete this student.')
    }
  }

  const open = async (student, { showResultsheet = false } = {}) => {
    setSelected(student)
    setViewing(null)
    setPhotoError('')
    setEditing(false)
    setEditForm(null)
    setEditError('')
    setResults([])
    setResultsLoading(true)
    try {
      const rows = await fetchStudentResults(student.id)
      setResults(rows)
      if (showResultsheet && rows.length) setViewing(rows[0])
    } catch (loadError) {
      setError(loadError.message || 'Could not load this student’s results.')
    } finally {
      setResultsLoading(false)
    }
  }

  const openResultsheet = async (student) => {
    setSelected(student)
    setViewing(null)
    setPhotoError('')
    setEditing(false)
    setEditForm(null)
    setEditError('')
    setResults([])
    setResultsLoading(true)
    try {
      const rows = await fetchStudentResults(student.id)
      setResults(rows)
      if (rows.length) setViewing(rows[0])
    } catch (loadError) {
      setError(loadError.message || 'Could not load this student’s results.')
    } finally {
      setResultsLoading(false)
    }
  }

  const openEdit = async (student) => {
    setSelected(student)
    setViewing(null)
    setPhotoError('')
    setResults([])
    setResultsLoading(true)
    setEditing(true)
    setEditError('')
    setEditForm({
      full_name: student.full_name ?? '',
      admission_no: student.admission_no ?? '',
      class_id: student.class_id ?? '',
      gender: student.gender ?? '',
      dob: student.dob ? String(student.dob).slice(0, 10) : '',
      email: student.email ?? '',
      phone: student.phone ?? '',
      guardian_name: student.guardian_name ?? '',
      guardian_phone: student.guardian_phone ?? '',
      status: student.status ?? 'Active',
    })
    try {
      setResults(await fetchStudentResults(student.id))
    } catch (loadError) {
      setError(loadError.message || 'Could not load this student’s results.')
    } finally {
      setResultsLoading(false)
    }
  }

  const close = () => {
    setSelected(null)
    setViewing(null)
    setPhotoError('')
    setEditing(false)
    setEditForm(null)
    setEditError('')
    setResults([])
  }

  const nextAdmissionNo = () => {
    const year = new Date().getFullYear()
    let highest = 0
    for (const row of students) {
      const match = /(\d{4})\/(\d+)\s*$/.exec(row.admission_no ?? '')
      if (match && Number(match[1]) === year) highest = Math.max(highest, Number(match[2]))
    }
    return `PIC/${year}/${String(highest + 1).padStart(3, '0')}`
  }

  const openAdd = () => {
    setAdding(true)
    setBatchOpen(false)
    setAddError('')
    setNotice('')
    setAddForm({
      ...EMPTY_ADD_FORM,
      admission_no: nextAdmissionNo(),
      class_id: classFilter === 'All classes' ? ADMISSION_CLASSES[0] : classFilter,
    })
  }

  const updateAdd = (field, value) =>
    setAddForm((current) => ({ ...current, [field]: value }))

  const saveAdd = async (event) => {
    event.preventDefault()
    if (!addForm.full_name.trim() || !addForm.admission_no.trim() || !addForm.class_id) {
      setAddError('Name, admission number and class are required.')
      return
    }
    setAddSaving(true)
    setAddError('')
    setNotice('')
    try {
      const saved = await addStudent({
        full_name: addForm.full_name.trim(),
        admission_no: addForm.admission_no.trim(),
        class_id: addForm.class_id,
        gender: addForm.gender || null,
        dob: addForm.dob || null,
        email: addForm.email.trim() || null,
        phone: addForm.phone.trim() || null,
        guardian_name: addForm.guardian_name.trim() || null,
        guardian_phone: addForm.guardian_phone.trim() || null,
        status: addForm.status || 'Active',
      })
      setStudents((rows) => [saved, ...rows])
      setAdding(false)
      setAddForm(EMPTY_ADD_FORM)
      setNotice(`${saved.full_name} added to ${saved.class_id}.`)
      setError('')
    } catch (saveError) {
      setAddError(saveError.message || 'Could not add this student.')
    } finally {
      setAddSaving(false)
    }
  }

  const openBatch = () => {
    setBatchOpen(true)
    setAdding(false)
    setBatchError('')
    setNotice('')
    setBatchClass(classFilter === 'All classes' ? ADMISSION_CLASSES[0] : classFilter)
  }

  const saveBatch = async (event) => {
    event.preventDefault()
    const lines = batchText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
    if (!lines.length) {
      setBatchError('Add at least one line: Full name | Admission no | Gender.')
      return
    }
    setBatchSaving(true)
    setBatchError('')
    setNotice('')

    const nextNo = nextAdmissionNo()
    const match = /(\d+)$/.exec(nextNo)
    let seq = match ? Number(match[1]) : 1
    const prefix = match ? nextNo.slice(0, match.index) : `PIC/${new Date().getFullYear()}/`
    const autoAdmission = () => `${prefix}${String(seq++).padStart(3, '0')}`

    const added = []
    const failed = []
    try {
      for (const line of lines) {
        const [namePart, admissionPart, genderPart] = line.split('|').map((part) => part?.trim())
        const fullName = namePart?.replace(/,/g, ' ').trim()
        if (!fullName) {
          failed.push(line)
          continue
        }
        try {
          const saved = await addStudent({
            full_name: fullName,
            admission_no: admissionPart || autoAdmission(),
            class_id: batchClass,
            gender: genderPart || null,
            status: 'Active',
          })
          added.push(saved)
        } catch {
          failed.push(line)
        }
      }
      if (added.length) setStudents((rows) => [...added, ...rows])
      setBatchText('')
      setNotice(
        `${added.length} student${added.length === 1 ? '' : 's'} added to ${batchClass}.` +
          (failed.length ? ` ${failed.length} line${failed.length === 1 ? '' : 's'} could not be added.` : '')
      )
      if (!failed.length) setBatchOpen(false)
    } finally {
      setBatchSaving(false)
    }
  }

  const startEdit = () => {
    if (!selected) return
    setEditing(true)
    setEditError('')
    setEditForm({
      full_name: selected.full_name ?? '',
      admission_no: selected.admission_no ?? '',
      class_id: selected.class_id ?? '',
      gender: selected.gender ?? '',
      dob: selected.dob ? String(selected.dob).slice(0, 10) : '',
      email: selected.email ?? '',
      phone: selected.phone ?? '',
      guardian_name: selected.guardian_name ?? '',
      guardian_phone: selected.guardian_phone ?? '',
      status: selected.status ?? 'Active',
    })
  }

  const updateEdit = (field, value) =>
    setEditForm((current) => (current ? { ...current, [field]: value } : current))

  const saveEdit = async (event) => {
    event.preventDefault()
    if (!selected || !editForm) return
    if (!editForm.full_name.trim() || !editForm.admission_no.trim() || !editForm.class_id) {
      setEditError('Name, admission number and class are required.')
      return
    }
    setEditSaving(true)
    setEditError('')
    try {
      const saved = await updateStudent(selected.id, {
        full_name: editForm.full_name.trim(),
        admission_no: editForm.admission_no.trim(),
        class_id: editForm.class_id,
        gender: editForm.gender || null,
        dob: editForm.dob || null,
        email: editForm.email.trim() || null,
        phone: editForm.phone.trim() || null,
        guardian_name: editForm.guardian_name.trim() || null,
        guardian_phone: editForm.guardian_phone.trim() || null,
        status: editForm.status || 'Active',
      })
      setStudents((rows) => rows.map((row) => (row.id === saved.id ? saved : row)))
      setSelected(saved)
      setEditing(false)
      setEditForm(null)
      setError('')
    } catch (saveError) {
      setEditError(saveError.message || 'Could not update this student.')
    } finally {
      setEditSaving(false)
    }
  }

  const uploadPhoto = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !selected) return
    if (!file.type.startsWith('image/')) {
      setPhotoError('Choose an image file.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError('Student photos must be smaller than 5 MB.')
      return
    }
    setPhotoError('')
    setPhotoUploading(true)
    try {
      const url = await uploadImage(file)
      await updateStudentPhoto(selected.id, url)
      setStudents((rows) => rows.map((row) => (row.id === selected.id ? { ...row, photo_url: url } : row)))
      setSelected((row) => (row ? { ...row, photo_url: url } : row))
    } catch (uploadError) {
      setPhotoError(uploadError.message || 'Could not upload the photo.')
    } finally {
      setPhotoUploading(false)
    }
  }

  const subjectCountByClass = useMemo(() => {
    const savedBySlug = new Map()
    for (const row of classSubjects) {
      const set = savedBySlug.get(row.class_slug) ?? new Set()
      set.add(row.subject)
      savedBySlug.set(row.class_slug, set)
    }
    const counts = {}
    for (const schoolClass of CLASSES) {
      const saved = savedBySlug.get(schoolClass.id)
      counts[schoolClass.name] = saved && saved.size ? saved.size : schoolClass.subjects.length
    }
    return counts
  }, [classSubjects])

  const classOptions = useMemo(() => {
    const names = new Set(ADMISSION_CLASSES)
    students.forEach((row) => row.class_id && names.add(row.class_id))
    return ['All classes', ...names]
  }, [students])

  const subjectsCountFor = (className) => {
    if (subjectCountByClass[className] !== undefined) return subjectCountByClass[className]
    return findClass(className)?.subjects.length ?? 0
  }

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return students.filter((row) => {
      const matchesClass = classFilter === 'All classes' || row.class_id === classFilter
      const matchesSearch =
        !term ||
        row.full_name?.toLowerCase().includes(term) ||
        row.admission_no?.toLowerCase().includes(term) ||
        row.guardian_name?.toLowerCase().includes(term) ||
        row.guardian_phone?.includes(term)
      return matchesClass && matchesSearch
    })
  }, [students, search, classFilter])

  const groupedByClass = useMemo(() => {
    const map = new Map()
    for (const row of filtered) {
      const key = row.class_id || 'Unassigned'
      const list = map.get(key) ?? []
      list.push(row)
      map.set(key, list)
    }
    const order = (name) => {
      const index = ADMISSION_CLASSES.indexOf(name)
      return index === -1 ? ADMISSION_CLASSES.length : index
    }
    return Array.from(map.entries()).sort((a, b) => order(a[0]) - order(b[0]))
  }, [filtered])

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-academic-200">Registry</p>
          <h1 className="mt-1 text-xl text-white">Student registration</h1>
          <p className="mt-1 max-w-2xl text-[12.5px] text-slate-400">
            Register learners with their full details and subjects. These records feed the
            attendance sheet, resultsheets and the student portal.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={batchOpen ? () => setBatchOpen(false) : openBatch}
            className="btn-outline !px-4 !py-2.5 !text-[12px]"
          >
            <UserRound size={14} /> Batch add
          </button>
          <button
            type="button"
            onClick={adding ? () => setAdding(false) : openAdd}
            className="btn-primary !px-4 !py-2.5 !text-[12px]"
          >
            <UserPlus size={14} /> Register learner
          </button>
          <button type="button" onClick={load} aria-label="Refresh students" className="btn-outline !px-3 !py-2.5 !text-[12px]">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </header>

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

      {adding && (
        <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[15px] font-semibold text-white">Register a learner</h3>
          </div>
          <form onSubmit={saveAdd} className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="field-label">Full name</span>
              <input
                value={addForm.full_name}
                onChange={(event) => updateAdd('full_name', event.target.value)}
                placeholder="Sulyman Abdurrafiu"
                className="field"
              />
            </label>
            <label className="block">
              <span className="field-label">Admission number</span>
              <input
                value={addForm.admission_no}
                onChange={(event) => updateAdd('admission_no', event.target.value)}
                placeholder="PIC/2026/001"
                className="field"
              />
            </label>
            <label className="block">
              <span className="field-label">Class</span>
              <select
                value={addForm.class_id}
                onChange={(event) => updateAdd('class_id', event.target.value)}
                className="field"
              >
                {ADMISSION_CLASSES.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="field-label">Gender</span>
              <select
                value={addForm.gender}
                onChange={(event) => updateAdd('gender', event.target.value)}
                className="field"
              >
                <option value="">Not set</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </label>
            <label className="block">
              <span className="field-label">Date of birth</span>
              <input
                type="date"
                value={addForm.dob}
                onChange={(event) => updateAdd('dob', event.target.value)}
                className="field"
              />
            </label>
            <label className="block">
              <span className="field-label">Status</span>
              <select
                value={addForm.status}
                onChange={(event) => updateAdd('status', event.target.value)}
                className="field"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </label>
            <label className="block">
              <span className="field-label">Email</span>
              <input
                type="email"
                value={addForm.email}
                onChange={(event) => updateAdd('email', event.target.value)}
                placeholder="sulyman@example.com"
                className="field"
              />
            </label>
            <label className="block">
              <span className="field-label">Phone</span>
              <input
                value={addForm.phone}
                onChange={(event) => updateAdd('phone', event.target.value)}
                placeholder="08103300529"
                className="field"
              />
            </label>
            <label className="block">
              <span className="field-label">Guardian name</span>
              <input
                value={addForm.guardian_name}
                onChange={(event) => updateAdd('guardian_name', event.target.value)}
                placeholder="Sulyman Abdurrafiu"
                className="field"
              />
            </label>
            <label className="block">
              <span className="field-label">Guardian phone</span>
              <input
                value={addForm.guardian_phone}
                onChange={(event) => updateAdd('guardian_phone', event.target.value)}
                placeholder="08103300529"
                className="field"
              />
            </label>
            {addError && <p className="sm:col-span-2 text-[11.5px] text-rose-300">{addError}</p>}
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <button
                type="submit"
                disabled={addSaving}
                className="btn-primary !px-5 !py-2.5 !text-[12px] disabled:opacity-60"
              >
                {addSaving ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />}
                {addSaving ? 'Saving…' : 'Register learner'}
              </button>
            </div>
          </form>
        </section>
      )}

      {batchOpen && (
        <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <h3 className="text-[15px] font-semibold text-white">Batch add learners</h3>
          <p className="mt-1 text-[11.5px] text-white/45">
            One learner per line: Full name | Admission no (optional) | Gender
          </p>
          <form onSubmit={saveBatch} className="mt-3 space-y-3">
            <label className="block sm:max-w-xs">
              <span className="field-label">Class for all these learners</span>
              <select
                value={batchClass}
                onChange={(event) => setBatchClass(event.target.value)}
                className="field"
              >
                {ADMISSION_CLASSES.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </label>
            <textarea
              rows={6}
              value={batchText}
              onChange={(event) => setBatchText(event.target.value)}
              placeholder="Sulyman Abdurrafiu | PIC/2026/001 | Male"
              className="field resize-y font-mono !text-[11.5px]"
            />
            {batchError && <p className="text-[11.5px] text-rose-300">{batchError}</p>}
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={batchSaving}
                className="btn-primary !px-5 !py-2.5 !text-[12px] disabled:opacity-60"
              >
                {batchSaving ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />}
                {batchSaving ? 'Adding…' : 'Batch add'}
              </button>
              <button
                type="button"
                onClick={() => setBatchOpen(false)}
                className="btn-outline !px-4 !py-2.5 !text-[12px]"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <div className={`grid gap-5 ${selected ? 'xl:grid-cols-[1fr_420px]' : ''}`}>
        <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
          <div className="border-b border-white/10 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[15px] font-semibold text-white">Registered learners</h2>
              <p className="text-[11.5px] text-white/45">
                {filtered.length} of {students.length} records in view
              </p>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_190px]">
              <label className="relative block">
                <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name or admission no."
                  aria-label="Search name or admission no."
                  className="field pl-10"
                />
              </label>
              <select
                value={classFilter}
                onChange={(event) => setClassFilter(event.target.value)}
                aria-label="Filter by class"
                className="field"
              >
                {classOptions.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center gap-2 p-6 text-[13px] text-white/55">
              <Loader2 size={16} className="animate-spin" /> Loading learners…
            </div>
          ) : groupedByClass.length === 0 ? (
            <p className="p-6 text-[12.5px] text-slate-400">
              No learners match this view. Use “Register learner” above to create one, or approve an
              application.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] font-bold uppercase tracking-[0.14em] text-white/40">
                    <th className="px-4 py-3">Learner</th>
                    <th className="px-4 py-3">Guardian</th>
                    <th className="px-4 py-3">Subjects</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Record</th>
                  </tr>
                </thead>
                <tbody>
                  {groupedByClass.map(([className, learners]) => (
                    <React.Fragment key={className}>
                      <tr className="border-b border-white/10 bg-white/[0.03]">
                        <td colSpan={5} className="px-4 py-2.5">
                          <strong className="text-[12px] font-semibold text-white">{className}</strong>
                          <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white/40">
                            {' '}— {learners.length} learner{learners.length === 1 ? '' : 's'}
                          </span>
                        </td>
                      </tr>
                      {learners.map((learner) => (
                        <tr
                          key={learner.id}
                          className={`border-b border-white/[0.06] align-middle transition-colors hover:bg-white/[0.03] ${
                            selected?.id === learner.id ? 'bg-white/[0.05]' : ''
                          }`}
                        >
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => open(learner)}
                              className="block text-left"
                            >
                              <span className="block text-[12.5px] font-semibold text-white hover:text-academic-200">
                                {learner.full_name}
                              </span>
                              <span className="mt-0.5 block font-mono text-[10.5px] text-white/45">
                                {learner.admission_no}
                              </span>
                            </button>
                          </td>
                          <td className="px-4 py-3 text-[12px] text-white/70">
                            {learner.guardian_name || '—'}
                          </td>
                          <td className="px-4 py-3 text-[12px] text-white/70">
                            {subjectsCountFor(learner.class_id)} subjects
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                                learner.status === 'Inactive'
                                  ? 'border-white/15 bg-white/[0.04] text-white/50'
                                  : 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                              }`}
                            >
                              {learner.status || 'Active'}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openResultsheet(learner)}
                                className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[10.5px] font-semibold text-white/75 hover:border-academic-300/50 hover:text-white"
                              >
                                <FileText size={11} /> Resultsheet
                              </button>
                              <button
                                type="button"
                                onClick={() => openEdit(learner)}
                                className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[10.5px] font-semibold text-white/75 hover:border-academic-300/50 hover:text-white"
                              >
                                <Pencil size={11} /> Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => remove(learner)}
                                aria-label={`Delete ${learner.full_name}`}
                                className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[10.5px] font-semibold text-white/55 hover:border-rose-400/40 hover:text-rose-300"
                              >
                                <Trash2 size={11} /> Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selected && (
          <div className="space-y-4 xl:sticky xl:top-6 xl:self-start">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-white/[0.06]">
                    {selected.photo_url ? (
                      <img
                        src={selected.photo_url}
                        alt={`${selected.full_name} photograph`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center text-white/30">
                        <UserRound size={22} />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-academic-200">
                      Learner record
                    </p>
                    <h3 className="mt-1 text-[15px] font-semibold text-white">{selected.full_name}</h3>
                    <p className="font-mono text-[11px] text-white/45">{selected.admission_no}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => photoInputRef.current?.click()}
                        disabled={photoUploading}
                        className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-academic-200 hover:text-white disabled:opacity-60"
                      >
                        {photoUploading ? <Loader2 size={11} className="animate-spin" /> : <Upload size={11} />}
                        {photoUploading ? 'Uploading…' : selected.photo_url ? 'Replace photo' : 'Upload photo'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (editing) {
                            setEditing(false)
                            setEditForm(null)
                            setEditError('')
                          } else {
                            startEdit()
                          }
                        }}
                        className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-white/60 hover:text-white"
                      >
                        <Pencil size={11} /> {editing ? 'Cancel edit' : 'Edit details'}
                      </button>
                    </div>
                  </div>
                </div>
                <button type="button" onClick={close} aria-label="Close learner" className="text-white/45 hover:text-white">
                  <X size={17} />
                </button>
              </div>
              <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={uploadPhoto} />
              {photoError && <p className="mt-2 text-[11px] text-rose-300">{photoError}</p>}

              {editing && editForm ? (
                <form onSubmit={saveEdit} className="mt-4 grid grid-cols-2 gap-3">
                  <label className="col-span-2 block">
                    <span className="field-label">Full name</span>
                    <input
                      value={editForm.full_name}
                      onChange={(event) => updateEdit('full_name', event.target.value)}
                      className="field !py-2 !text-[11.5px]"
                    />
                  </label>
                  <label className="block">
                    <span className="field-label">Admission number</span>
                    <input
                      value={editForm.admission_no}
                      onChange={(event) => updateEdit('admission_no', event.target.value)}
                      className="field !py-2 !text-[11.5px]"
                    />
                  </label>
                  <label className="block">
                    <span className="field-label">Class</span>
                    <select
                      value={editForm.class_id}
                      onChange={(event) => updateEdit('class_id', event.target.value)}
                      className="field !py-2 !text-[11.5px]"
                    >
                      {ADMISSION_CLASSES.map((name) => (
                        <option key={name} value={name}>{name}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="field-label">Gender</span>
                    <select
                      value={editForm.gender}
                      onChange={(event) => updateEdit('gender', event.target.value)}
                      className="field !py-2 !text-[11.5px]"
                    >
                      <option value="">Not set</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="field-label">Date of birth</span>
                    <input
                      type="date"
                      value={editForm.dob}
                      onChange={(event) => updateEdit('dob', event.target.value)}
                      className="field !py-2 !text-[11.5px]"
                    />
                  </label>
                  <label className="block">
                    <span className="field-label">Status</span>
                    <select
                      value={editForm.status}
                      onChange={(event) => updateEdit('status', event.target.value)}
                      className="field !py-2 !text-[11.5px]"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="field-label">Email</span>
                    <input
                      type="email"
                      value={editForm.email}
                      onChange={(event) => updateEdit('email', event.target.value)}
                      className="field !py-2 !text-[11.5px]"
                    />
                  </label>
                  <label className="block">
                    <span className="field-label">Phone</span>
                    <input
                      value={editForm.phone}
                      onChange={(event) => updateEdit('phone', event.target.value)}
                      className="field !py-2 !text-[11.5px]"
                    />
                  </label>
                  <label className="block">
                    <span className="field-label">Guardian name</span>
                    <input
                      value={editForm.guardian_name}
                      onChange={(event) => updateEdit('guardian_name', event.target.value)}
                      className="field !py-2 !text-[11.5px]"
                    />
                  </label>
                  <label className="col-span-2 block">
                    <span className="field-label">Guardian phone</span>
                    <input
                      value={editForm.guardian_phone}
                      onChange={(event) => updateEdit('guardian_phone', event.target.value)}
                      className="field !py-2 !text-[11.5px]"
                    />
                  </label>
                  {editError && <p className="col-span-2 text-[11px] text-rose-300">{editError}</p>}
                  <div className="col-span-2 flex flex-wrap gap-2">
                    <button
                      type="submit"
                      disabled={editSaving}
                      className="btn-primary !px-4 !py-2 !text-[11.5px] disabled:opacity-60"
                    >
                      {editSaving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
                      {editSaving ? 'Saving…' : 'Save changes'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(false)
                        setEditForm(null)
                        setEditError('')
                      }}
                      className="btn-outline !px-3.5 !py-2 !text-[11.5px]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-[11.5px]">
                  {[
                    ['Class', selected.class_id],
                    ['Gender', selected.gender || '—'],
                    ['Status', selected.status],
                    ['Email', selected.email || '—'],
                    ['Guardian', selected.guardian_name || '—'],
                    ['Guardian phone', selected.guardian_phone || '—'],
                  ].map(([label, value]) => (
                    <div key={label} className="min-w-0">
                      <dt className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/40">{label}</dt>
                      <dd className="mt-0.5 break-words text-white/80">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <h3 className="flex items-center gap-2 text-[13px] font-semibold text-white">
                <FileText size={15} className="text-academic-200" /> Results
              </h3>
              {resultsLoading ? (
                <p className="mt-3 flex items-center gap-2 text-[12px] text-white/50">
                  <Loader2 size={13} className="animate-spin" /> Loading…
                </p>
              ) : results.length === 0 ? (
                <p className="mt-3 text-[12px] text-slate-400">No results recorded for this learner.</p>
              ) : (
                <ul className="mt-3 divide-y divide-white/10">
                  {results.map((result) => (
                    <li key={result.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <div className="min-w-0">
                        <p className="text-[12px] font-semibold text-white">
                          {result.session} · {result.term}
                        </p>
                        <p className="text-[10.5px] text-white/45">
                          Avg {result.average ?? '—'}% · {result.published ? 'Published' : 'Draft'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setViewing(result)}
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-semibold text-white/70 hover:text-white"
                      >
                        <Eye size={11} /> View
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>

      {!selected && (
        <p className="flex items-center gap-2 text-[11.5px] text-white/35">
          <UserRound size={13} /> Select a learner or use “Resultsheet” to see their details and results.
        </p>
      )}

      {viewing && selected && (
        <div className="fixed inset-0 z-[80] overflow-y-auto bg-black/80 p-3 sm:p-6">
          <div className="mx-auto max-w-5xl">
            <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-royal-900/95 px-4 py-2.5 text-white">
              <p className="text-[12px] font-semibold">
                {selected.full_name} · {viewing.session} · {viewing.term}
              </p>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-white/55 hover:text-white"
              >
                <X size={13} /> Close report
              </button>
            </div>
            <ReportSheet
              student={{
                fullName: selected.full_name,
                admissionNo: selected.admission_no,
                classId: selected.class_id,
                gender: selected.gender,
                photoUrl: selected.photo_url,
              }}
              result={viewing}
            />
          </div>
        </div>
      )}
    </div>
  )
}
