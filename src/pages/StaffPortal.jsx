import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  LogOut,
  PenLine,
  Save,
  Send,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import LoginDetailsCard from '../components/LoginDetailsCard'
import PageHero from '../components/PageHero'
import ReportSheet from '../components/ReportSheet'
import Reveal from '../components/Reveal'
import usePageMeta from '../hooks/usePageMeta'
import { useContent } from '../content/ContentProvider'
import { CLASSES, classById, findClass } from '../data/classes'
import { currentSession, gradeFor, scoreSplitFor, sessionOptions, TERMS } from '../lib/grades'
import { downloadReportSheets } from '../lib/sheetPdf'
import {
  addStudent,
  fetchMyStaffProfile,
  fetchNextAdmissionNo,
  fetchSubjectEntries,
  listClassSubjects,
  listResultsForClasses,
  listStudentsInClasses,
  publishClassResults,
  removeStudent,
  saveClassTeacherReview,
  saveSubjectEntry,
  setResultPublished,
} from '../lib/schoolApi'

const scoreKey = (slug, subject, studentId) => `${slug}|${subject}|${studentId}`

function LoginCard() {
  const { signIn } = useContent()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Enter your staff email and password.')
      return
    }
    setLoading(true)
    try {
      await signIn(email.trim(), password, remember)
    } catch (authError) {
      setError(
        authError?.message === 'Invalid login credentials'
          ? 'Those details did not match. Check your email and password, or contact the school administrator.'
          : authError?.message || 'Could not sign in. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-card sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-academic/15 text-academic-200">
          <ShieldCheck size={21} />
        </span>
        <div>
          <h2 className="text-[1.2rem] text-white">Staff sign in</h2>
        </div>
      </div>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block">
          <span className="field-label">Staff email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="sulyman@example.com"
            autoComplete="username"
            className="field"
          />
        </label>

        <label className="block">
          <span className="field-label">Password</span>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
              className="field pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </label>

        <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px] text-slate-300">
          <input
            type="checkbox"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
            className="h-4 w-4 rounded border-white/30 accent-academic"
          />
          Remember me on this device
        </label>

        {error && (
          <p role="alert" className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-[12px] leading-relaxed text-rose-200">
            <AlertCircle size={15} className="mt-0.5 shrink-0" /> {error}
          </p>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
          {loading ? <Loader2 size={16} className="animate-spin" /> : <LogOut size={16} className="rotate-180" />}
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <div className="mt-6 space-y-2 border-t border-white/10 pt-5 text-[11.5px] leading-relaxed text-slate-400">
        <p>
          Forgot your password? Contact the school office on{' '}
          <a href="tel:+2348026665485" className="font-semibold text-academic-200">0802 666 5485</a>.
        </p>
      </div>
    </div>
  )
}

const classNameFor = (slug) => classById(slug)?.name ?? slug
const slugFor = (value) => findClass(value)?.id ?? value

export default function StaffPortal() {
  usePageMeta(
    'Staff Portal',
    'Pathfinders Islamic Model Schools staff portal: sign in to view and manage your assigned classes.'
  )

  const { session, role, signOut } = useContent()
  const [profile, setProfile] = useState(null)
  const [students, setStudents] = useState([])
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [viewing, setViewing] = useState(null)
  const [addTarget, setAddTarget] = useState('')
  const [batchTarget, setBatchTarget] = useState('')
  const [addForm, setAddForm] = useState({ full_name: '', admission_no: '', gender: 'Male' })
  const [batchText, setBatchText] = useState('')
  const [savingStudent, setSavingStudent] = useState(false)
  const [selectedStudents, setSelectedStudents] = useState([])
  const [reviewOpen, setReviewOpen] = useState(false)
  const [savingReview, setSavingReview] = useState(false)
  const [publishingResult, setPublishingResult] = useState(false)
  const [publishingAll, setPublishingAll] = useState(false)
  const [studentError, setStudentError] = useState('')
  const [scoreSession, setScoreSession] = useState(currentSession())
  const [scoreTerm, setScoreTerm] = useState(TERMS[0])
  const [scoreDrafts, setScoreDrafts] = useState({})
  const [scoresLoading, setScoresLoading] = useState(false)
  const [savingScores, setSavingScores] = useState('')
  const [staffView, setStaffView] = useState('subject')
  const [selectedResults, setSelectedResults] = useState([])
  const [classSubjectRows, setClassSubjectRows] = useState([])
  const [selectingStudents, setSelectingStudents] = useState({})
  const [downloadingResults, setDownloadingResults] = useState(false)
  const sheetsRef = useRef(null)
  const previewBoxRef = useRef(null)
  const viewSheetRef = useRef(null)
  const loginRef = useRef(null)
  const scrollToLoginRef = useRef(false)
  const [previewZoom, setPreviewZoom] = useState(1)
  const [previewPanelWidth, setPreviewPanelWidth] = useState(null)
  const [downloadingView, setDownloadingView] = useState(false)

  const classValues = (slugs) => [...new Set(slugs.flatMap((slug) => [slug, classNameFor(slug)]))]

  // Every subject the class offers, so a sheet shows them all even when only
  // some subject teachers have entered scores.
  const withAllSubjects = (result) => {
    const slug = findClass(result?.class_id)?.id ?? result?.class_id
    const offered = classSubjectRows.filter((row) => row.class_slug === slug).map((row) => row.subject)
    if (!offered.length) return result
    const key = (value) => String(value ?? '').trim().toLowerCase()
    const saved = Array.isArray(result.subjects) ? result.subjects : []
    const rows = offered.map(
      (subject) => saved.find((row) => key(row.subject) === key(subject)) ?? { subject }
    )
    const extras = saved.filter((row) => !offered.some((subject) => key(subject) === key(row.subject)))
    return { ...result, subjects: [...rows, ...extras] }
  }

  const loadStudentsAndResults = async (slugs, classTeacherSlugs) => {
    if (!slugs.length) return
    const studentRows = await listStudentsInClasses(classValues(slugs))
    setStudents(studentRows)
    if (classTeacherSlugs.length) {
      setResults(await listResultsForClasses(classValues(classTeacherSlugs)))
    } else {
      setResults([])
    }
  }

  // After sign-out, jump to the sign-in form so the user does not scroll up.
  useEffect(() => {
    if (session || !scrollToLoginRef.current) return undefined
    scrollToLoginRef.current = false
    const frame = requestAnimationFrame(() => {
      loginRef.current?.scrollIntoView({ block: 'start' })
    })
    return () => cancelAnimationFrame(frame)
  }, [session])

  const handleSignOut = async () => {
    scrollToLoginRef.current = true
    await signOut()
  }

  const handleLoginSaved = (result) => {
    if (!result?.email) return
    setProfile((prev) =>
      prev ? { ...prev, staff: { ...prev.staff, email: result.email } } : prev
    )
  }

  useEffect(() => {
    let active = true
    if (!session?.user) {
      setProfile(null)
      setStudents([])
      setResults([])
      setViewing(null)
      return undefined
    }
    setLoading(true)
    setError('')
    fetchMyStaffProfile()
      .then(async (record) => {
        if (!active || !record) return
        setProfile(record)
        const slugs = [
          ...new Set([...(record.assignments ?? []).map((item) => item.class_slug), ...(record.class_teacher ?? [])]),
        ]
        await loadStudentsAndResults(slugs, record.class_teacher ?? [])
        if (!active) return
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Could not load your staff portal.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [session])

  useEffect(() => {
    if (!session?.user) {
      setClassSubjectRows([])
      return undefined
    }
    let active = true
    listClassSubjects()
      .then((rows) => {
        if (active) setClassSubjectRows(rows)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [session])

  useEffect(() => {
    if (!profile) return undefined
    let active = true
    setScoresLoading(true)
    fetchSubjectEntries(scoreSession, scoreTerm)
      .then((entries) => {
        if (!active) return
        const drafts = {}
        for (const entry of entries) {
          drafts[scoreKey(entry.class_slug, entry.subject, entry.student_id)] = {
            ca: entry.ca ?? '',
            exam: entry.exam ?? '',
          }
        }
        setScoreDrafts(drafts)
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Could not load your subject scores.')
      })
      .finally(() => {
        if (active) setScoresLoading(false)
      })
    return () => {
      active = false
    }
  }, [profile, scoreSession, scoreTerm])

  const classTeacherSlugs = useMemo(
    () => new Set((profile?.class_teacher ?? []).map((slug) => String(slug))),
    [profile]
  )

  const classes = useMemo(() => {
    if (!profile) return []
    const map = new Map()
    for (const slug of [...classTeacherSlugs]) {
      map.set(slug, { slug, name: classNameFor(slug), subjects: [] })
    }
    for (const assignment of profile.assignments ?? []) {
      if (!map.has(assignment.class_slug)) {
        map.set(assignment.class_slug, { slug: assignment.class_slug, name: classNameFor(assignment.class_slug), subjects: [] })
      }
      map.get(assignment.class_slug).subjects.push(assignment.subject)
    }
    return [...map.values()]
      .map((row) => ({
        ...row,
        subjects: [...new Set(row.subjects)].sort(),
        isClassTeacher: classTeacherSlugs.has(row.slug),
        students: students.filter((student) => findClass(student.class_id)?.id === row.slug),
        results: results.filter((result) => findClass(result.class_id)?.id === row.slug),
      }))
      .sort((a, b) => CLASSES.findIndex((item) => item.id === a.slug) - CLASSES.findIndex((item) => item.id === b.slug))
  }, [profile, students, results, classTeacherSlugs])

  const subjectRows = useMemo(() => {
    if (!profile) return []
    const seen = new Set()
    const rows = []
    for (const assignment of profile.assignments ?? []) {
      const key = `${assignment.class_slug}|${assignment.subject}`
      if (seen.has(key)) continue
      seen.add(key)
      rows.push({
        key,
        slug: assignment.class_slug,
        name: classNameFor(assignment.class_slug),
        subject: assignment.subject,
        students: students.filter((student) => findClass(student.class_id)?.id === assignment.class_slug),
      })
    }
    return rows.sort((a, b) => {
      const byClass = CLASSES.findIndex((item) => item.id === a.slug) - CLASSES.findIndex((item) => item.id === b.slug)
      return byClass || a.subject.localeCompare(b.subject)
    })
  }, [profile, students])

  const classRows = useMemo(() => classes.filter((row) => row.isClassTeacher), [classes])

  const staffTabs = []
  if (profile?.assignments?.length) staffTabs.push({ id: 'subject', label: 'Subject teacher', icon: BookOpen })
  if (classTeacherSlugs.size) staffTabs.push({ id: 'class', label: 'Class teacher', icon: ShieldCheck })
  const activeStaffView = staffTabs.some((tab) => tab.id === staffView)
    ? staffView
    : staffTabs[0]?.id ?? 'subject'

  const setScoreDraft = (key, field, value) => {
    setScoreDrafts((current) => ({
      ...current,
      [key]: { ca: '', exam: '', ...(current[key] ?? {}), [field]: value },
    }))
  }

  const saveSubjectScores = async (row, subject) => {
    setSavingScores(`${row.slug}|${subject}`)
    setError('')
    setNotice('')
    let saved = 0
    try {
      for (const student of row.students) {
        const key = scoreKey(row.slug, subject, student.id)
        const draft = scoreDrafts[key] ?? { ca: '', exam: '' }
        if (draft.ca === '' && draft.exam === '') continue
        await saveSubjectEntry({
          studentId: student.id,
          classId: student.class_id,
          subject,
          session: scoreSession,
          term: scoreTerm,
          ca: draft.ca,
          exam: draft.exam,
        })
        saved += 1
      }
      setNotice(
        saved
          ? `${subject}: ${saved} score${saved === 1 ? '' : 's'} saved for ${row.name} (${scoreTerm}, ${scoreSession}).`
          : 'Enter at least one score before saving.'
      )
      const entries = await fetchSubjectEntries(scoreSession, scoreTerm)
      const refreshed = {}
      for (const entry of entries) {
        if (entry.class_slug === row.slug && entry.subject === subject) {
          refreshed[scoreKey(entry.class_slug, entry.subject, entry.student_id)] = {
            ca: entry.ca ?? '',
            exam: entry.exam ?? '',
          }
        }
      }
      setScoreDrafts((current) => ({ ...current, ...refreshed }))
    } catch (saveError) {
      setError(saveError.message || 'Could not save these scores.')
    } finally {
      setSavingScores('')
    }
  }

  const openAdd = async (row) => {
    setAddTarget(row.slug)
    setBatchTarget('')
    setStudentError('')
    setAddForm({ full_name: '', admission_no: '', gender: 'Male' })
    try {
      const admissionNo = await fetchNextAdmissionNo()
      setAddForm((current) => ({ ...current, admission_no: admissionNo }))
    } catch {
      // The admission number can still be typed in by hand.
    }
  }

  const openBatch = (row) => {
    setBatchTarget(row.slug)
    setAddTarget('')
    setStudentError('')
    setBatchText('')
  }

  const saveAdd = async (event) => {
    event.preventDefault()
    const row = classes.find((item) => item.slug === addTarget)
    if (!row) return
    if (!addForm.full_name.trim() || !addForm.admission_no.trim()) {
      setStudentError('Name and admission number are required.')
      return
    }
    setSavingStudent(true)
    setStudentError('')
    setNotice('')
    try {
      const saved = await addStudent({
        full_name: addForm.full_name.trim(),
        admission_no: addForm.admission_no.trim(),
        class_id: row.name,
        gender: addForm.gender || null,
      })
      setStudents((current) => [...current, saved])
      setNotice(`${saved.full_name} added to ${row.name}.`)
      setAddTarget('')
      setAddForm({ full_name: '', admission_no: '', gender: 'Male' })
    } catch (saveError) {
      setStudentError(saveError.message || 'Could not add this student.')
    } finally {
      setSavingStudent(false)
    }
  }

  const saveBatch = async (event) => {
    event.preventDefault()
    const row = classes.find((item) => item.slug === batchTarget)
    if (!row) return
    const lines = batchText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
    if (!lines.length) {
      setStudentError('Add at least one line: Full name | Admission no | Gender.')
      return
    }
    setSavingStudent(true)
    setStudentError('')
    setNotice('')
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
          const admissionNo = admissionPart || (await fetchNextAdmissionNo())
          const saved = await addStudent({
            full_name: fullName,
            admission_no: admissionNo,
            class_id: row.name,
            gender: genderPart || null,
          })
          added.push(saved)
        } catch {
          failed.push(line)
        }
      }
      if (added.length) setStudents((current) => [...current, ...added])
      setBatchText('')
      setNotice(
        `${added.length} student${added.length === 1 ? '' : 's'} added to ${row.name}.` +
          (failed.length ? ` ${failed.length} line${failed.length === 1 ? '' : 's'} could not be added.` : '')
      )
      if (!failed.length) setBatchTarget('')
    } finally {
      setSavingStudent(false)
    }
  }

  const toggleSelected = (row, student) => {
    const ticked = selectedStudents.includes(student.id)
    setSelectedStudents((current) =>
      ticked ? current.filter((id) => id !== student.id) : [...current, student.id]
    )
    const resultIds = row.results.filter((item) => item.student_id === student.id).map((item) => item.id)
    if (resultIds.length) {
      setSelectedResults((current) =>
        ticked
          ? current.filter((id) => !resultIds.includes(id))
          : [...new Set([...current, ...resultIds])]
      )
    }
  }

  const toggleClassStudents = (row) => {
    const ids = row.students.map((student) => student.id)
    const resultIds = row.results.map((result) => result.id)
    const allSelected = ids.length > 0 && ids.every((id) => selectedStudents.includes(id))
    setSelectedStudents((current) =>
      allSelected ? current.filter((id) => !ids.includes(id)) : [...new Set([...current, ...ids])]
    )
    setSelectedResults((current) =>
      allSelected
        ? current.filter((id) => !resultIds.includes(id))
        : [...new Set([...current, ...resultIds])]
    )
  }

  const toggleStudentSelectMode = (row) => {
    const isOn = Boolean(selectingStudents[row.slug])
    setSelectingStudents((current) => ({ ...current, [row.slug]: !isOn }))
    if (isOn) {
      const ids = row.students.map((student) => student.id)
      const resultIds = row.results.map((result) => result.id)
      setSelectedStudents((current) => current.filter((id) => !ids.includes(id)))
      setSelectedResults((current) => current.filter((id) => !resultIds.includes(id)))
    }
  }

  const removeSelected = async (row) => {
    const ids = row.isClassTeacher
      ? row.students.filter((student) => selectedStudents.includes(student.id)).map((student) => student.id)
      : []
    if (!ids.length) return
    if (!window.confirm(`Remove ${ids.length} student${ids.length === 1 ? '' : 's'} from ${row.name}? Their results will also be removed.`)) return
    setError('')
    setNotice('')
    try {
      for (const id of ids) await removeStudent(id)
      setStudents((current) => current.filter((student) => !ids.includes(student.id)))
      setResults((current) => current.filter((result) => !ids.includes(result.student_id)))
      setSelectedStudents((current) => current.filter((id) => !ids.includes(id)))
      const resultIds = results.filter((item) => ids.includes(item.student_id)).map((item) => item.id)
      setSelectedResults((current) => current.filter((id) => !resultIds.includes(id)))
      if (viewing && ids.includes(viewing.student?.id)) setViewing(null)
      setNotice(`${ids.length} student${ids.length === 1 ? '' : 's'} removed.`)
    } catch (removeError) {
      setError(removeError.message || 'Could not remove the selected students.')
    }
  }

  const removeOne = async (student) => {
    if (!window.confirm(`Remove ${student.full_name}? Their results will also be removed.`)) return
    setError('')
    try {
      await removeStudent(student.id)
      setStudents((current) => current.filter((item) => item.id !== student.id))
      setResults((current) => current.filter((result) => result.student_id !== student.id))
      if (viewing?.student?.id === student.id) setViewing(null)
      setNotice(`${student.full_name} removed.`)
    } catch (removeError) {
      setError(removeError.message || 'Could not remove this student.')
    }
  }

  const openResult = (result, student) => {
    setViewing({ result: withAllSubjects({ ...result, ratings: result.ratings ?? {} }), student })
    setReviewOpen(false)
    setPreviewZoom(1)
    setPreviewPanelWidth(null)
    setNotice('')
  }

  // Show the report sheet at its full size (like the printed page) and let the
  // preview box scroll. Only shrink the sheet when the screen is too narrow.
  // The height of the box never changes the size, so opening the edit panel
  // does not shrink the sheet.
  useEffect(() => {
    if (!viewing) return undefined
    const fit = () => {
      const box = previewBoxRef.current
      const inner = box?.firstElementChild
      if (!box || !inner) return
      inner.style.zoom = '1'
      const sheet = inner.querySelector('.rs-sheet')
      const naturalWidth = sheet ? sheet.offsetWidth || 820 : inner.scrollWidth || 820
      const avail = box.clientWidth > 0 ? box.clientWidth : window.innerWidth - 12
      const next = Math.max(0.35, Math.min(1, Math.floor((avail / naturalWidth) * 1000) / 1000))
      inner.style.zoom = String(next)
      setPreviewZoom((current) => (Math.abs(current - next) < 0.002 ? current : next))
      const scrollbar = Math.max(0, box.offsetWidth - box.clientWidth)
      const sheetWidth = sheet ? sheet.getBoundingClientRect().width : naturalWidth * next
      const desired = Math.min(
        window.innerWidth,
        Math.max(Math.min(320, window.innerWidth), Math.ceil(sheetWidth) + 1 + scrollbar)
      )
      setPreviewPanelWidth((current) =>
        current !== null && Math.abs(current - desired) <= 1 ? current : desired
      )
    }
    const frame = requestAnimationFrame(fit)
    const timer = setTimeout(fit, 400)
    window.addEventListener('resize', fit)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      window.removeEventListener('resize', fit)
    }
  }, [viewing, previewPanelWidth])

  const downloadSelectedResults = async () => {
    if (!selectedResults.length || downloadingResults) return
    setDownloadingResults(true)
    setError('')
    setNotice('')
    try {
      // Give the hidden sheets a moment to render before capturing them.
      await new Promise((resolve) => setTimeout(resolve, 350))
      const nodes = sheetsRef.current ? Array.from(sheetsRef.current.querySelectorAll('.rs-sheet')) : []
      if (!nodes.length) throw new Error('Select at least one saved result to download.')
      const rows = results.filter((row) => selectedResults.includes(row.id))
      const classLabel = rows[0] ? classNameFor(rows[0].class_id) : 'Class'
      const fileName = [
        classLabel,
        rows[0]?.session ?? '',
        rows[0]?.term ?? '',
        'results',
      ].join(' ')
      const count = await downloadReportSheets(nodes, fileName)
      setNotice(`${count} result${count === 1 ? '' : 's'} downloaded as one PDF.`)
    } catch (downloadError) {
      setError(downloadError.message || 'Could not build the PDF. Please try again.')
    } finally {
      setDownloadingResults(false)
    }
  }

  const downloadViewing = async () => {
    const node = viewSheetRef.current?.querySelector('.rs-sheet')
    if (!node || downloadingView || !viewing) return
    setDownloadingView(true)
    setError('')
    try {
      const fileName = [
        viewing.student?.full_name ?? 'Report sheet',
        viewing.result?.term ?? '',
        viewing.result?.session ?? '',
      ]
        .join(' ')
        .replace(/[^a-z0-9]+/gi, '-')
        .replace(/^-+|-+$/g, '')
      await downloadReportSheets([node], fileName || 'report-sheet')
    } catch (downloadError) {
      setError(downloadError.message || 'Could not build the PDF. Please try again.')
    } finally {
      setDownloadingView(false)
    }
  }

  const updateViewingField = (field, value) => {
    setViewing((current) =>
      current ? { ...current, result: { ...current.result, [field]: value } } : current
    )
  }

  const updateViewingRating = (label, value) => {
    setViewing((current) => {
      if (!current) return current
      const ratings = { ...(current.result.ratings ?? {}) }
      if (Number(ratings[label]) === value) delete ratings[label]
      else ratings[label] = value
      return { ...current, result: { ...current.result, ratings } }
    })
  }

  const togglePublishViewing = async () => {
    if (!viewing) return
    setPublishingResult(true)
    setError('')
    setNotice('')
    try {
      const next = !viewing.result.published
      await setResultPublished(viewing.result.id, next)
      setResults((current) =>
        current.map((row) =>
          row.id === viewing.result.id ? { ...row, published: next } : row
        )
      )
      setViewing((current) =>
        current ? { ...current, result: { ...current.result, published: next } } : current
      )
      setNotice(next ? 'Result published. Students can now see it.' : 'Result saved as a draft.')
    } catch (publishError) {
      setError(publishError.message || 'Could not change the published state.')
    } finally {
      setPublishingResult(false)
    }
  }

  const publishAllViewing = async () => {
    if (!viewing) return
    setPublishingAll(true)
    setError('')
    setNotice('')
    try {
      const changed = await publishClassResults(
        viewing.result.class_id,
        viewing.result.session,
        viewing.result.term,
        true
      )
      setResults((current) =>
        current.map((row) =>
          slugFor(row.class_id) === slugFor(viewing.result.class_id) &&
          row.session === viewing.result.session &&
          row.term === viewing.result.term
            ? { ...row, published: true }
            : row
        )
      )
      setViewing((current) =>
        current ? { ...current, result: { ...current.result, published: true } } : current
      )
      setNotice(
        changed
          ? `${changed} result${changed === 1 ? '' : 's'} published for ${classNameFor(slugFor(viewing.result.class_id))} · ${viewing.result.term}.`
          : 'All results for this class and term are already published.'
      )
    } catch (publishError) {
      setError(publishError.message || 'Could not publish the results.')
    } finally {
      setPublishingAll(false)
    }
  }

  const saveReview = async () => {
    if (!viewing) return
    setSavingReview(true)
    setError('')
    setNotice('')
    try {
      await saveClassTeacherReview(
        viewing.result.id,
        viewing.result.ratings ?? {},
        viewing.result.teacher_comment ?? null
      )
      setResults((current) =>
        current.map((row) =>
          row.id === viewing.result.id
            ? { ...row, ratings: viewing.result.ratings, teacher_comment: viewing.result.teacher_comment }
            : row
        )
      )
      setNotice('Ratings and remark saved.')
      setReviewOpen(false)
    } catch (saveError) {
      setError(saveError.message || 'Could not save the review.')
    } finally {
      setSavingReview(false)
    }
  }

  const selectedStudentsIn = (row) => row.students.filter((student) => selectedStudents.includes(student.id))
  const selectedResultsIn = (row) => row.results.filter((result) => selectedResults.includes(result.id))

  const viewingIsClassTeacher = viewing
    ? classTeacherSlugs.has(slugFor(viewing.result.class_id))
    : false
  const viewingDrafts = viewing
    ? results.filter(
        (row) =>
          slugFor(row.class_id) === slugFor(viewing.result.class_id) &&
          row.session === viewing.result.session &&
          row.term === viewing.result.term &&
          !row.published
      ).length
    : 0
  const renderSubjectScoreCard = (entry) => {
    const split = scoreSplitFor(entry.name)
    const blockKey = `${entry.slug}|${entry.subject}`
    const blockSaving = savingScores === blockKey
    return (
      <div key={entry.key} className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-academic-200">{entry.name}</p>
            <h2 className="mt-1 flex items-center gap-2 text-xl text-white">
              <BookOpen size={17} className="text-academic-200" /> {entry.subject}
            </h2>
            <p className="mt-1 text-[11.5px] text-white/45">
              {entry.students.length} student{entry.students.length === 1 ? '' : 's'} · CA {split.ca} · Exam {split.exam}
            </p>
          </div>
        </div>

        {entry.students.length === 0 ? (
          <p className="mt-3 text-[12px] text-slate-400">No students in this class yet.</p>
        ) : (
          <>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-[11.5px]">
                <thead>
                  <tr className="border-b border-white/10 text-left text-[9.5px] uppercase tracking-[0.12em] text-white/45">
                    <th className="py-2 pr-2 font-semibold">Student</th>
                    <th className="w-24 px-2 py-2 font-semibold">CA ({split.ca})</th>
                    <th className="w-24 px-2 py-2 font-semibold">Exam ({split.exam})</th>
                    <th className="w-16 px-2 py-2 font-semibold">Total</th>
                    <th className="w-16 px-2 py-2 font-semibold">Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {entry.students.map((student) => {
                    const key = scoreKey(entry.slug, entry.subject, student.id)
                    const draft = scoreDrafts[key] ?? { ca: '', exam: '' }
                    const total = (Number(draft.ca) || 0) + (Number(draft.exam) || 0)
                    return (
                      <tr key={student.id} className="border-b border-white/5">
                        <td className="py-1.5 pr-2">
                          <p className="text-[11.5px] font-medium text-white">{student.full_name}</p>
                          <p className="font-mono text-[9.5px] text-white/35">{student.admission_no}</p>
                        </td>
                        <td className="px-1 py-1.5">
                          <input
                            type="number"
                            min="0"
                            max={split.ca}
                            value={draft.ca}
                            onChange={(event) => setScoreDraft(key, 'ca', event.target.value)}
                            className="field !px-2 !py-1.5 !text-[11.5px]"
                          />
                        </td>
                        <td className="px-1 py-1.5">
                          <input
                            type="number"
                            min="0"
                            max={split.exam}
                            value={draft.exam}
                            onChange={(event) => setScoreDraft(key, 'exam', event.target.value)}
                            className="field !px-2 !py-1.5 !text-[11.5px]"
                          />
                        </td>
                        <td className="px-2 py-1.5 font-semibold text-white">{total || ''}</td>
                        <td className="px-2 py-1.5 font-semibold text-academic-200">
                          {total ? gradeFor(total, entry.name).grade : '—'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <button
              type="button"
              onClick={() => saveSubjectScores(entry, entry.subject)}
              disabled={blockSaving}
              className="btn-primary mt-3 !px-4 !py-2 !text-[11.5px] disabled:opacity-60"
            >
              {blockSaving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
              {blockSaving ? 'Saving…' : `Save ${entry.subject} scores`}
            </button>
          </>
        )}
      </div>
    )
  }

  return (
    <>
      {session && profile && (
        <PageHero
          breadcrumb="Staff"
          eyebrow="Staff Area"
          title={`Welcome, ${profile.staff.full_name.split(' ')[0]}`}
          text={`${(profile.staff.roles ?? []).join(' · ') || 'Staff'} · ${profile.staff.employment_type ?? 'Full Staff'} · ${profile.assignments?.length ?? 0} subject assignment${(profile.assignments?.length ?? 0) === 1 ? '' : 's'}${classTeacherSlugs.size ? ` · Class teacher for ${classTeacherSlugs.size} class${classTeacherSlugs.size === 1 ? '' : 'es'}` : ''}`}
        />
      )}

      <section
        className={
          session && profile
            ? 'section bg-royal-800'
            : 'min-h-screen bg-royal-800 px-4 pb-16 pt-[112px] sm:pt-[140px]'
        }
      >
        <div className="container-x">
          {!session ? (
            <div ref={loginRef} className="scroll-mt-24">
              <Reveal>
                <LoginCard />
              </Reveal>
            </div>
          ) : loading ? (
            <div className="flex items-center gap-2 text-[13px] text-white/60">
              <Loader2 size={17} className="animate-spin" /> Loading your assignments…
            </div>
          ) : !profile ? (
            <div className="mx-auto max-w-md">
              <p className="mb-4 rounded-xl border border-amber-300/30 bg-amber-400/10 p-3.5 text-[12.5px] leading-relaxed text-amber-100">
                You are signed in as <strong>{session.user.email}</strong>, which is not a staff
                account. Enter a staff email and password below to continue.
              </p>
              <div ref={loginRef} className="scroll-mt-24">
                <LoginCard />
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                {(role === 'admin' || role === 'editor') && (
                  <Link to="/admin" className="btn-primary !px-4 !py-2.5 !text-[12px]">
                    Open admin dashboard
                  </Link>
                )}
                <Link to="/portal" className="btn-outline !px-4 !py-2.5 !text-[12px]">Student portal</Link>
                <button type="button" onClick={handleSignOut} className="btn-outline !px-4 !py-2.5 !text-[12px]">
                  Sign out of {session.user.email}
                </button>
              </div>
              {error && (
                <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3.5 text-[12.5px] text-rose-200">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-8">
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

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ['Classes', classes.length, <BookOpen key="a" size={19} />],
                  ['Students', students.length, <Users key="b" size={19} />],
                  ['Subject assignments', profile.assignments?.length ?? 0, <ClipboardList key="c" size={19} />],
                  ['Class teacher', classTeacherSlugs.size ? `${classTeacherSlugs.size} class${classTeacherSlugs.size === 1 ? '' : 'es'}` : 'Not assigned', <ShieldCheck key="d" size={19} />],
                ].map(([label, value, icon]) => (
                  <div key={label} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-academic/15 text-academic-200">
                      {icon}
                    </span>
                    <div>
                      <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/45">{label}</p>
                      <p className="text-lg font-semibold text-white">{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {staffTabs.length > 0 && (
                <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-white/[0.04] p-1.5">
                  {staffTabs.map((tab) => {
                    const Icon = tab.icon
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setStaffView(tab.id)}
                        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[12px] font-semibold transition-colors ${
                          activeStaffView === tab.id
                            ? 'bg-academic text-royal-900'
                            : 'text-white/60 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <Icon size={14} /> {tab.label}
                      </button>
                    )
                  })}
                </div>
              )}

              {activeStaffView === 'subject' ? (
                <div className="space-y-5">
                  <p className="rounded-xl border border-academic-300/25 bg-academic/5 p-3.5 text-[12px] leading-relaxed text-academic-100">
                    You only see and fill scores for the subjects the administrator assigned to you.
                    Resultsheets are private to the administrator and the class teacher.
                  </p>
                  <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-academic-200">Subject score entry</p>
                      <p className="mt-1 text-[11.5px] text-white/45">
                        Enter CA and exam scores for each student, one subject at a time.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-end gap-2">
                      <label className="block">
                        <span className="field-label">Session</span>
                        <input
                          list="staff-score-sessions"
                          value={scoreSession}
                          onChange={(event) => setScoreSession(event.target.value)}
                          className="field !w-36 !py-2 !text-[11.5px]"
                        />
                        <datalist id="staff-score-sessions">
                          {sessionOptions().map((value) => <option key={value} value={value} />)}
                        </datalist>
                      </label>
                      <label className="block">
                        <span className="field-label">Term</span>
                        <select
                          value={scoreTerm}
                          onChange={(event) => setScoreTerm(event.target.value)}
                          className="field !w-36 !py-2 !text-[11.5px]"
                        >
                          {TERMS.map((value) => <option key={value}>{value}</option>)}
                        </select>
                      </label>
                      {scoresLoading && <Loader2 size={14} className="mb-2.5 animate-spin text-white/50" />}
                    </div>
                  </div>
                  {subjectRows.length === 0 ? (
                    <p className="rounded-2xl border border-dashed border-white/15 p-6 text-[13px] leading-relaxed text-slate-400">
                      No subject has been assigned to you yet. The school administrator assigns
                      subjects from the admin dashboard.
                    </p>
                  ) : (
                    subjectRows.map((entry) => renderSubjectScoreCard(entry))
                  )}
                </div>
              ) : classRows.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-white/15 p-6 text-[13px] leading-relaxed text-slate-400">
                  You are not a class teacher yet. The school administrator assigns class teachers
                  from the admin dashboard. Use the Subject teacher tab for your score entry.
                </p>
              ) : (
                classRows.map((row, index) => (
                  <Reveal key={row.slug} delay={index * 40}>
                    <div className="max-w-2xl rounded-3xl border border-white/10 bg-white/[0.04] p-4 sm:p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-academic-200">Class</p>
                            {row.isClassTeacher && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-academic/20 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-academic-100">
                                <ShieldCheck size={10} /> Class Teacher
                              </span>
                            )}
                          </div>
                          <h2 className="mt-1 text-2xl text-white">{row.name}</h2>
                          <p className="mt-1 text-[11.5px] text-white/45">
                            {row.students.length} student{row.students.length === 1 ? '' : 's'}
                            {row.isClassTeacher
                              ? ` · ${row.results.length} result${row.results.length === 1 ? '' : 's'}`
                              : ` · ${row.subjects.length} subject${row.subjects.length === 1 ? '' : 's'} to fill`}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {row.isClassTeacher && (
                            <>
                              <button
                                type="button"
                                onClick={() => openAdd(row)}
                                className="btn-outline !px-3.5 !py-2 !text-[11px]"
                              >
                                <UserPlus size={13} /> Add student
                              </button>
                              <button
                                type="button"
                                onClick={() => openBatch(row)}
                                className="btn-outline !px-3.5 !py-2 !text-[11px]"
                              >
                                <Users size={13} /> Add several
                              </button>
                            </>
                          )}
                          <Link to={`/classes/${row.slug}`} className="btn-outline !px-4 !py-2 !text-[11.5px]">
                            <GraduationCap size={13} /> Class page
                          </Link>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {row.subjects.map((subject) => (
                          <span key={subject} className="rounded-full border border-academic-300/30 bg-academic/10 px-3 py-1 text-[10.5px] font-semibold text-academic-200">
                            {subject}
                          </span>
                        ))}
                      </div>

                      {addTarget === row.slug && (
                        <form onSubmit={saveAdd} className="mt-5 rounded-2xl border border-academic/25 bg-academic/5 p-4">
                          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-academic-200">Add student to {row.name}</p>
                          <div className="mt-3 grid gap-3 sm:grid-cols-3">
                            <label className="block">
                              <span className="field-label">Full name</span>
                              <input
                                value={addForm.full_name}
                                onChange={(event) => setAddForm((current) => ({ ...current, full_name: event.target.value }))}
                                className="field"
                                placeholder="Sulyman Abdurrafiu"
                              />
                            </label>
                            <label className="block">
                              <span className="field-label">Admission number</span>
                              <input
                                value={addForm.admission_no}
                                onChange={(event) => setAddForm((current) => ({ ...current, admission_no: event.target.value }))}
                                className="field"
                                placeholder="PIC/2026/001"
                              />
                            </label>
                            <label className="block">
                              <span className="field-label">Sex</span>
                              <select
                                value={addForm.gender}
                                onChange={(event) => setAddForm((current) => ({ ...current, gender: event.target.value }))}
                                className="field"
                              >
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                              </select>
                            </label>
                          </div>
                          {studentError && <p className="mt-2 text-[11.5px] text-rose-300">{studentError}</p>}
                          <div className="mt-3 flex gap-2">
                            <button type="submit" disabled={savingStudent} className="btn-primary !px-4 !py-2 !text-[11.5px] disabled:opacity-60">
                              {savingStudent ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                              Add student
                            </button>
                            <button type="button" onClick={() => setAddTarget('')} className="btn-outline !px-4 !py-2 !text-[11.5px]">
                              Cancel
                            </button>
                          </div>
                        </form>
                      )}

                      {batchTarget === row.slug && (
                        <form onSubmit={saveBatch} className="mt-5 rounded-2xl border border-academic/25 bg-academic/5 p-4">
                          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-academic-200">Add several students to {row.name}</p>
                          <p className="mt-1 text-[11px] text-white/45">
                            One student per line: Full name | Admission no (optional) | Gender
                          </p>
                          <textarea
                            rows={5}
                            value={batchText}
                            onChange={(event) => setBatchText(event.target.value)}
                            placeholder="Sulyman Abdurrafiu | PIC/2026/001 | Male"
                            className="field mt-2 resize-y font-mono !text-[11.5px]"
                          />
                          {studentError && <p className="mt-2 text-[11.5px] text-rose-300">{studentError}</p>}
                          <div className="mt-3 flex gap-2">
                            <button type="submit" disabled={savingStudent} className="btn-primary !px-4 !py-2 !text-[11.5px] disabled:opacity-60">
                              {savingStudent ? <Loader2 size={13} className="animate-spin" /> : <Users size={13} />}
                              Add students
                            </button>
                            <button type="button" onClick={() => setBatchTarget('')} className="btn-outline !px-4 !py-2 !text-[11.5px]">
                              Cancel
                            </button>
                          </div>
                        </form>
                      )}

                      {row.isClassTeacher ? (
                      <div className="mt-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="flex items-center gap-2 text-[13px] font-semibold text-white">
                            <Users size={15} className="text-academic-200" /> Students
                          </h3>
                          {row.students.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => toggleStudentSelectMode(row)}
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                                  selectingStudents[row.slug]
                                    ? 'border-white/15 text-white/70 hover:text-white'
                                    : 'border-academic-300/40 bg-academic/10 text-academic-100 hover:bg-academic/20'
                                }`}
                              >
                                <CheckCircle2 size={11} />
                                {selectingStudents[row.slug] ? 'Done' : 'Select'}
                              </button>
                              {selectingStudents[row.slug] && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => toggleClassStudents(row)}
                                    className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-semibold text-white/70 hover:text-white"
                                  >
                                    {row.students.length > 0 && row.students.every((student) => selectedStudents.includes(student.id))
                                      ? 'Unselect all'
                                      : 'Select all'}
                                  </button>
                                  {selectedResultsIn(row).length > 0 && (
                                    <button
                                      type="button"
                                      onClick={downloadSelectedResults}
                                      disabled={downloadingResults}
                                      className="inline-flex items-center gap-1 rounded-full border border-academic-300/40 bg-academic/10 px-2.5 py-1 text-[10px] font-semibold text-academic-100 hover:bg-academic/20 disabled:opacity-40"
                                    >
                                      {downloadingResults ? (
                                        <Loader2 size={11} className="animate-spin" />
                                      ) : (
                                        <Download size={11} />
                                      )}
                                      {downloadingResults
                                        ? 'Building PDF…'
                                        : `Download selected (${selectedResultsIn(row).length})`}
                                    </button>
                                  )}
                                  {selectedStudentsIn(row).length > 0 && (
                                    <button
                                      type="button"
                                      onClick={() => removeSelected(row)}
                                      className="inline-flex items-center gap-1 rounded-full border border-rose-400/40 px-3 py-1 text-[10.5px] font-semibold text-rose-200 hover:bg-rose-500/10"
                                    >
                                      <Trash2 size={11} /> Remove selected ({selectedStudentsIn(row).length})
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          )}
                        </div>
                        {row.students.length === 0 ? (
                          <p className="mt-3 text-[12px] text-slate-400">No students in this class yet.</p>
                        ) : (
                          <ul className="mt-2 divide-y divide-white/10">
                            {row.students.map((student) => {
                              const result = row.results.find((item) => item.student_id === student.id)
                              const canOpen = Boolean(result) && !selectingStudents[row.slug]
                              return (
                                <li
                                  key={student.id}
                                  onClick={canOpen ? () => openResult(result, result.students ?? student) : undefined}
                                  className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-1.5 ${
                                    canOpen ? 'cursor-pointer hover:bg-white/[0.04]' : ''
                                  }`}
                                >
                                  <div className="flex min-w-0 items-center gap-2">
                                    {selectingStudents[row.slug] && (
                                      <input
                                        type="checkbox"
                                        checked={selectedStudents.includes(student.id)}
                                        onChange={() => toggleSelected(row, student)}
                                        aria-label={`Select ${student.full_name}`}
                                        className="h-3.5 w-3.5 accent-academic"
                                      />
                                    )}
                                    <div className="min-w-0">
                                      <p className="truncate text-[12px] font-medium text-white">{student.full_name}</p>
                                      <p className="font-mono text-[10px] text-white/40">{student.admission_no}</p>
                                    </div>
                                  </div>
                                  <div className="ml-auto flex flex-wrap items-center justify-end gap-x-2 gap-y-1">
                                    {!result && <span className="text-[10px] text-white/30">No result yet</span>}
                                    <button
                                      type="button"
                                      onClick={(event) => {
                                        event.stopPropagation()
                                        removeOne(student)
                                      }}
                                      aria-label={`Remove ${student.full_name}`}
                                      className="text-white/30 hover:text-rose-300"
                                    >
                                      <Trash2 size={13} />
                                    </button>
                                  </div>
                                </li>
                              )
                            })}
                          </ul>
                        )}
                      </div>
                      ) : (
                        <div className="mt-6 space-y-4">
                          <p className="text-[11.5px] text-white/45">
                            Enter CA and exam scores for your subjects only. The rest of the report
                            sheet stays hidden.
                          </p>
                          {row.subjects.map((subject) => {
                            const split = scoreSplitFor(row.name)
                            const blockKey = `${row.slug}|${subject}`
                            const blockSaving = savingScores === blockKey
                            return (
                              <div key={subject} className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <h3 className="flex items-center gap-2 text-[13px] font-semibold text-white">
                                    <BookOpen size={14} className="text-academic-200" /> {subject}
                                  </h3>
                                  <span className="text-[10.5px] text-white/40">
                                    CA {split.ca} · Exam {split.exam}
                                  </span>
                                </div>
                                {row.students.length === 0 ? (
                                  <p className="mt-3 text-[12px] text-slate-400">No students in this class yet.</p>
                                ) : (
                                  <>
                                    <div className="mt-3 overflow-x-auto">
                                      <table className="w-full min-w-[520px] border-collapse text-[11.5px]">
                                        <thead>
                                          <tr className="border-b border-white/10 text-left text-[9.5px] uppercase tracking-[0.12em] text-white/45">
                                            <th className="py-2 pr-2 font-semibold">Student</th>
                                            <th className="w-24 px-2 py-2 font-semibold">CA ({split.ca})</th>
                                            <th className="w-24 px-2 py-2 font-semibold">Exam ({split.exam})</th>
                                            <th className="w-16 px-2 py-2 font-semibold">Total</th>
                                            <th className="w-16 px-2 py-2 font-semibold">Grade</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {row.students.map((student) => {
                                            const key = scoreKey(row.slug, subject, student.id)
                                            const draft = scoreDrafts[key] ?? { ca: '', exam: '' }
                                            const total = (Number(draft.ca) || 0) + (Number(draft.exam) || 0)
                                            return (
                                              <tr key={student.id} className="border-b border-white/5">
                                                <td className="py-1.5 pr-2">
                                                  <p className="text-[11.5px] font-medium text-white">{student.full_name}</p>
                                                  <p className="font-mono text-[9.5px] text-white/35">{student.admission_no}</p>
                                                </td>
                                                <td className="px-1 py-1.5">
                                                  <input
                                                    type="number"
                                                    min="0"
                                                    max={split.ca}
                                                    value={draft.ca}
                                                    onChange={(event) => setScoreDraft(key, 'ca', event.target.value)}
                                                    className="field !px-2 !py-1.5 !text-[11.5px]"
                                                  />
                                                </td>
                                                <td className="px-1 py-1.5">
                                                  <input
                                                    type="number"
                                                    min="0"
                                                    max={split.exam}
                                                    value={draft.exam}
                                                    onChange={(event) => setScoreDraft(key, 'exam', event.target.value)}
                                                    className="field !px-2 !py-1.5 !text-[11.5px]"
                                                  />
                                                </td>
                                                <td className="px-2 py-1.5 font-semibold text-white">{total || ''}</td>
                                                <td className="px-2 py-1.5 font-semibold text-academic-200">
                                                  {total ? gradeFor(total, row.name).grade : '—'}
                                                </td>
                                              </tr>
                                            )
                                          })}
                                        </tbody>
                                      </table>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => saveSubjectScores(row, subject)}
                                      disabled={blockSaving}
                                      className="btn-primary mt-3 !px-4 !py-2 !text-[11.5px] disabled:opacity-60"
                                    >
                                      {blockSaving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                                      {blockSaving ? 'Saving…' : `Save ${subject} scores`}
                                    </button>
                                  </>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  </Reveal>
                ))
              )}

              {viewing && createPortal((
                <div className="no-print fixed inset-0 z-50 flex justify-end">
                  <button
                    type="button"
                    aria-label="Close result preview"
                    onClick={() => setViewing(null)}
                    className="absolute inset-0 bg-transparent"
                  />
                  <aside className="relative z-10 flex h-full w-full max-w-[860px] flex-col overflow-hidden border-l border-white/10 bg-royal-800 shadow-2xl"
                  style={previewPanelWidth ? { width: `${previewPanelWidth}px` } : undefined}>
                  <div className="no-print flex flex-wrap items-center justify-between gap-2 px-2 py-1.5">
                    <p className="text-[10.5px] text-white/55">
                      Report sheet preview
                    </p>
                    <div className="flex items-center gap-2">
                      {viewingIsClassTeacher && (
                        <span
                          className={`rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] ${
                            viewing.result.published
                              ? 'bg-emerald-400/15 text-emerald-200'
                              : 'bg-white/10 text-white/50'
                          }`}
                        >
                          {viewing.result.published ? 'Published' : 'Draft'}
                        </span>
                      )}
                      {viewingIsClassTeacher && viewingDrafts > 0 && (
                        <button
                          type="button"
                          onClick={publishAllViewing}
                          disabled={publishingAll}
                          className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 text-[11px] font-semibold text-white/75 hover:text-white disabled:opacity-60"
                        >
                          {publishingAll ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}
                          {publishingAll ? 'Publishing…' : `Publish all (${viewingDrafts})`}
                        </button>
                      )}
                      {viewingIsClassTeacher && (
                        <button
                          type="button"
                          onClick={togglePublishViewing}
                          disabled={publishingResult}
                          className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 text-[11px] font-semibold text-white/75 hover:text-white disabled:opacity-60"
                        >
                          {publishingResult ? <Loader2 size={12} className="animate-spin" /> : null}
                          {publishingResult
                            ? 'Saving…'
                            : viewing.result.published
                              ? 'Unpublish'
                              : 'Publish'}
                        </button>
                      )}
                      {viewingIsClassTeacher && !reviewOpen && (
                        <button
                          type="button"
                          onClick={() => setReviewOpen(true)}
                          className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 text-[11px] font-semibold text-white/75 hover:text-white"
                        >
                          <PenLine size={12} /> Edit ratings &amp; remark
                        </button>
                      )}
                      {viewingIsClassTeacher && reviewOpen && (
                        <>
                          <button
                            type="button"
                            onClick={() => setReviewOpen(false)}
                            className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 text-[11px] font-semibold text-white/75 hover:text-white"
                          >
                            Done editing
                          </button>
                          <button
                            type="button"
                            onClick={saveReview}
                            disabled={savingReview}
                            className="btn-primary !px-3.5 !py-1.5 !text-[11px] disabled:opacity-60"
                          >
                            {savingReview ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
                            {savingReview ? 'Saving…' : 'Save'}
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={downloadViewing}
                        disabled={downloadingView}
                        className="btn-primary !px-3.5 !py-1.5 !text-[11px] disabled:opacity-60"
                      >
                        {downloadingView ? <Loader2 size={12} className="animate-spin" /> : <Download size={12} />}
                        {downloadingView ? 'Building PDF…' : 'Download PDF'}
                      </button>
                      <button type="button" onClick={() => setViewing(null)} className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-white/55 hover:text-white">
                        <X size={13} /> Close
                      </button>
                    </div>
                  </div>

                  <div ref={previewBoxRef} className="rs-preview-scroll min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-white">
                    <div style={{ zoom: previewZoom }}>
                      <ReportSheet
                        student={{
                          fullName: viewing.student?.full_name,
                          admissionNo: viewing.student?.admission_no,
                          classId: viewing.result.class_id,
                          gender: viewing.student?.gender,
                          photoUrl: viewing.student?.photo_url,
                        }}
                        result={viewing.result}
                        ratingsEditable={reviewOpen && viewingIsClassTeacher}
                        teacherRemarkEditable={reviewOpen && viewingIsClassTeacher}
                        actions={false}
                        onFieldChange={updateViewingField}
                        onRateChange={updateViewingRating}
                      />
                    </div>
                  </div>
                  </aside>
                </div>
              ), document.body)}

              <LoginDetailsCard
                kind="staff"
                currentEmail={profile.staff.email || session.user.email}
                onSaved={handleLoginSaved}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                <p className="text-[10.5px] text-white/35">
                  Signed in as {session.user.email} · You can only see classes assigned to you.
                </p>
                <button type="button" onClick={handleSignOut} className="btn-outline !px-4 !py-2 !text-[11.5px]">
                  <LogOut size={13} /> Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Hidden copies of the selected sheets, captured into one PDF. */}
      <div
        ref={sheetsRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-[-12000px] top-0 w-[820px]"
      >
        {results
          .filter((row) => selectedResults.includes(row.id))
          .map((row) => {
            const student = students.find((item) => item.id === row.student_id)
            return (
              <ReportSheet
                key={row.id}
                actions={false}
                student={{
                  fullName: student?.full_name ?? row.students?.full_name,
                  admissionNo: student?.admission_no ?? row.students?.admission_no,
                  classId: row.class_id,
                  gender: student?.gender ?? row.students?.gender,
                  photoUrl: student?.photo_url ?? row.students?.photo_url,
                }}
                result={withAllSubjects(row)}
              />
            )
          })}
      </div>

      {/* Hidden copy of the open result, used for the single Download PDF button. */}
      {viewing && (
        <div
          ref={viewSheetRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-[-12000px] top-0 w-[820px]"
        >
          <ReportSheet
            actions={false}
            student={{
              fullName: viewing.student?.full_name,
              admissionNo: viewing.student?.admission_no,
              classId: viewing.result.class_id,
              gender: viewing.student?.gender,
              photoUrl: viewing.student?.photo_url,
            }}
            result={viewing.result}
          />
        </div>
      )}
    </>
  )
}
