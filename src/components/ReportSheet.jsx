import { useEffect, useRef, useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { SCHOOL } from '../data/site'
import { CLASSES, findClass } from '../data/classes'
import { gradeFor, isSeniorClass, scoreSplitFor } from '../lib/grades'
import { fetchSheetSignatures, listClassSubjectStats, listClassSubjects } from '../lib/schoolApi'
import {
  BEHAVIOUR_SKILLS,
  PRACTICAL_SKILLS,
  RATING_COLUMNS,
  averageRating,
} from '../lib/ratings'
import '../styles/report-sheet.css'

const SCHOOL_PHONES = '08054508624, 08032096267, 08060391189'

// Suggested class teacher's remarks. The teacher picks one with a click, or types
// a different remark in the box. Groups keep the long list easy to browse.
const CLASS_TEACHER_REMARK_GROUPS = [
  {
    title: 'Outstanding performance',
    items: [
      'An outstanding result. Keep up the excellent work.',
      'An excellent result. You are a shining example to your classmates.',
      'Brilliant performance. Maintain this high standard next term.',
      'A very impressive result. Keep aiming for the top.',
      'Excellent all-round performance. Well done and keep it up.',
      'Superb result. Your hard work has paid off greatly.',
      'A truly remarkable performance. Continue to excel.',
      'Exceptional result. You have made the school proud.',
    ],
  },
  {
    title: 'Very good',
    items: [
      'A very good result. Keep working hard to reach the top.',
      'Very good performance. A little more effort will make it excellent.',
      'A strong result. Stay focused and keep improving.',
      'Well done. You have done very well this term.',
      'A commendable result. Keep up the good effort.',
      'Very good work. Continue to revise and aim higher.',
      'A pleasing performance. You are on the right path.',
      'Great result. Keep this momentum going next term.',
    ],
  },
  {
    title: 'Good',
    items: [
      'A good result. With more consistency you can reach the top.',
      'Good performance. Revise more and aim higher next term.',
      'A steady result. Keep working hard and stay focused.',
      'Well done. A little more effort will take you further.',
      'A good result. Pay more attention to the weaker subjects.',
      'Good work this term. Keep building on this progress.',
      'A fair result with room for growth. Keep pushing forward.',
      'You have done well. More practice will bring better grades.',
    ],
  },
  {
    title: 'Average / fair',
    items: [
      'A fair result. More study time will improve your scores.',
      'You can do better. Pay more attention in class and revise.',
      'An average result. Work on the weaker subjects next term.',
      'Keep improving. Consistent revision will raise your grade.',
      'A moderate result. You need to put in more effort.',
      'This result is not bad, but you can achieve much more.',
      'You are capable of better. Study harder next term.',
      'An average performance. Focus on daily revision and ask questions.',
    ],
  },
  {
    title: 'Needs improvement',
    items: [
      'This result needs serious improvement. Please study harder.',
      'Work much harder next term and attend extra lessons.',
      'A poor result. Seek help in the weak subjects and revise daily.',
      'You must take your studies more seriously next term.',
      'This result is below your ability. Make a fresh start next term.',
      'More effort is needed. Do not give up; work harder.',
      'You need to improve greatly. Attend lessons and revise regularly.',
      'A weak result. Set a clear study plan for next term.',
    ],
  },
  {
    title: 'Behaviour & conduct',
    items: [
      'Your conduct this term is very good. Keep it up.',
      'You are well behaved and respectful. Well done.',
      'A polite and obedient student. Continue to be a good example.',
      'Your behaviour has improved greatly. Keep it up.',
      'You are friendly and helpful to others. Well done.',
      'Be more attentive and avoid distractions in class.',
      'You need to improve your behaviour and follow class rules.',
      'Control your talking in class and focus on your studies.',
    ],
  },
  {
    title: 'Effort & attitude',
    items: [
      'You show a positive attitude to learning. Keep it up.',
      'You are hardworking and diligent. Well done.',
      'Your effort in class is commendable. Keep working hard.',
      'You need to participate more actively in class activities.',
      'Be more serious with your studies and avoid lateness to class.',
      'You need to complete your assignments regularly.',
      'Your attitude to school work is encouraging. Keep it up.',
      'Put more effort into your studies and be more focused.',
    ],
  },
  {
    title: 'Attendance & punctuality',
    items: [
      'Your attendance this term is very good. Keep it up.',
      'You are punctual and regular in school. Well done.',
      'Your attendance is satisfactory. Continue to be regular.',
      'You need to improve your attendance next term.',
      'Avoid absenting yourself from school without a good reason.',
      'Be more regular and punctual in school next term.',
    ],
  },
  {
    title: 'General encouragement',
    items: [
      'I am proud of your progress this term. Keep it up.',
      'Have a wonderful holiday, and come back ready to learn.',
      'You have great potential. Work hard to achieve it.',
      'Do not give up. With determination you will improve.',
      'Believe in yourself and keep working hard.',
      'Stay disciplined and focused next term.',
      'Your parents will be happy with this result. Keep it up.',
      'We look forward to better performance next term.',
    ],
  },
]

function ordinal(value) {
  const number = Number(value)
  if (!number) return '—'
  const mod100 = number % 100
  if (mod100 >= 11 && mod100 <= 13) return `${number}th`
  const mod10 = number % 10
  if (mod10 === 1) return `${number}st`
  if (mod10 === 2) return `${number}nd`
  if (mod10 === 3) return `${number}rd`
  return `${number}th`
}

function SkillRows({ items, ratings = {}, editable = false, onRate }) {
  return items.map((label) => {
    const score = Number(ratings[label])
    return (
      <tr key={label} className={score ? undefined : 'rs-empty-row'}>
        <td className="rs-subj">{label}</td>
        {RATING_COLUMNS.map((column) => (
          <td
            key={column}
            className={`${score === column ? 'rs-rating-on' : ''}${editable ? ' rs-rating-cell' : ''}`}
            onClick={editable && onRate ? () => onRate(label, column) : undefined}
            title={editable ? `${label}: ${column}` : undefined}
          >
            {score === column ? '✓' : ''}
          </td>
        ))}
      </tr>
    )
  })
}

async function waitForImages() {
  const images = Array.from(document.querySelectorAll('.report-sheet img'))
  await Promise.all(
    images.map((image) =>
      image.complete
        ? Promise.resolve()
        : new Promise((resolve) => {
            image.addEventListener('load', resolve, { once: true })
            image.addEventListener('error', resolve, { once: true })
          })
    )
  )
}

export default function ReportSheet({
  student,
  result,
  actions = true,
  editable = false,
  ratingsEditable = false,
  teacherRemarkEditable = false,
  onStudentChange,
  onFieldChange,
  onSubjectChange,
  onRateChange,
}) {
  const classId = result?.class_id ?? student?.classId ?? '—'
  const photoUrl = student?.photoUrl ?? student?.photo_url ?? ''
  const senior = isSeniorClass(classId)
  const split = scoreSplitFor(classId)
  const session = result?.session ?? ''
  const term = result?.term ?? ''
  const ratings = result?.ratings && typeof result.ratings === 'object' ? result.ratings : {}
  const behaviourScore = averageRating(ratings, BEHAVIOUR_SKILLS)
  const skillsScore = averageRating(ratings, PRACTICAL_SKILLS)

  const canEdit = editable
  const canEditRatings = editable || ratingsEditable
  const canEditTeacherRemark = editable || teacherRemarkEditable
  const editStudent = onStudentChange
  const editField = onFieldChange
  const editSubject = onSubjectChange
  const editRate = onRateChange

  const sheetRef = useRef(null)
  const remarkEditorRef = useRef(null)
  const remarkPickerRef = useRef(null)
  const [downloading, setDownloading] = useState(false)
  const [classStats, setClassStats] = useState({})
  const [classSubjectNames, setClassSubjectNames] = useState([])
  const [signatures, setSignatures] = useState(null)
  const [remarkListOpen, setRemarkListOpen] = useState(false)
  const [remarkQuery, setRemarkQuery] = useState('')

  // Close the remark list when the teacher clicks outside it or presses Escape.
  useEffect(() => {
    if (!remarkListOpen) return undefined
    const onPointerDown = (event) => {
      if (remarkEditorRef.current && !remarkEditorRef.current.contains(event.target)) {
        setRemarkListOpen(false)
      }
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setRemarkListOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [remarkListOpen])

  // When the list opens near the bottom of the screen, scroll the preview box
  // so the teacher can see the suggestions at once without scrolling by hand.
  useEffect(() => {
    if (!remarkListOpen) return undefined
    const frame = requestAnimationFrame(() => {
      remarkPickerRef.current?.scrollIntoView({ block: 'nearest' })
    })
    return () => cancelAnimationFrame(frame)
  }, [remarkListOpen])

  useEffect(() => {
    if (!canEditTeacherRemark) {
      setRemarkListOpen(false)
      setRemarkQuery('')
    }
  }, [canEditTeacherRemark])

  const remarkSearch = remarkQuery.trim().toLowerCase()
  const visibleRemarkGroups = CLASS_TEACHER_REMARK_GROUPS.map((group) => ({
    ...group,
    items: remarkSearch
      ? group.items.filter((item) => item.toLowerCase().includes(remarkSearch))
      : group.items,
  })).filter((group) => group.items.length > 0)

  useEffect(() => {
    if (!classId || classId === '—' || !session || !term) {
      setClassStats({})
      return undefined
    }
    let active = true
    setClassStats({})
    const resolved = findClass(classId)
    const classIds = [...new Set([classId, resolved?.id, resolved?.name].filter(Boolean))]
    listClassSubjectStats(classIds, session, term)
      .then((stats) => {
        if (active) setClassStats(stats)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [classId, session, term])

  useEffect(() => {
    if (!classId || classId === '—') return undefined
    let active = true
    fetchSheetSignatures(classId)
      .then((values) => {
        if (active) setSignatures(values)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [classId])

  // List every subject in the class, even when no teacher has uploaded scores yet.
  useEffect(() => {
    if (!classId || classId === '—') {
      setClassSubjectNames([])
      return undefined
    }
    let active = true
    const resolved = findClass(classId)
    const classSlugs = new Set(
      [classId, resolved?.id, resolved?.name]
        .filter(Boolean)
        .map((value) => String(value).trim().toLowerCase())
    )
    listClassSubjects()
      .then((rows) => {
        if (!active) return
        const names = []
        const seen = new Set()
        rows.forEach((row) => {
          if (!classSlugs.has(String(row.class_slug ?? '').trim().toLowerCase())) return
          const name = String(row.subject ?? '').trim()
          const key = name.toLowerCase()
          if (!name || seen.has(key)) return
          seen.add(key)
          names.push(name)
        })
        setClassSubjectNames(names)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [classId])

  // A subject with no scores yet still prints on the sheet, but with no total and no grade.
  const hasScore = (value) => value !== null && value !== undefined && value !== ''
  const recordedSubjects = Array.isArray(result?.subjects) ? result.subjects : []
  const subjects = (() => {
    if (canEdit || classSubjectNames.length === 0) return recordedSubjects
    const byName = new Map(
      recordedSubjects.map((row) => [String(row.subject ?? '').trim().toLowerCase(), row])
    )
    const used = new Set()
    const merged = classSubjectNames.map((name) => {
      const key = name.toLowerCase()
      used.add(key)
      return byName.get(key) ?? { subject: name, ca: '', exam: '', total: '' }
    })
    recordedSubjects.forEach((row) => {
      const key = String(row.subject ?? '').trim().toLowerCase()
      if (!used.has(key)) {
        used.add(key)
        merged.push(row)
      }
    })
    return merged
  })()
  const rows = subjects.map((row) => {
    const scored = hasScore(row.ca) || hasScore(row.exam) || hasScore(row.total)
    const total = scored ? Number(row.total) || (Number(row.ca) || 0) + (Number(row.exam) || 0) : ''
    const stats = classStats[row.subject] ?? {}
    return {
      ...row,
      scored,
      total,
      grade: total === '' ? '' : gradeFor(total, classId).grade,
      class_highest: row.class_highest ?? row.classHighest ?? stats.highest ?? '',
      class_lowest: row.class_lowest ?? row.classLowest ?? stats.lowest ?? '',
      class_average: row.class_average ?? row.classAverage ?? stats.average ?? '',
    }
  })
  const scoredRows = rows.filter((row) => row.scored)
  const totalScore = scoredRows.reduce((sum, row) => sum + (Number(row.total) || 0), 0)
  const average =
    result?.average ??
    (scoredRows.length ? Math.round((totalScore / scoredRows.length) * 10) / 10 : 0)
  const passed = scoredRows.filter((row) => Number(row.total) >= 40).length
  const failed = scoredRows.length - passed
  const termLabel = result?.term ? String(result.term).toUpperCase() : 'TERM'
  const subjectNote = String(classId).startsWith('JSS')
    ? classId === 'JSS 1'
      ? 'ICT (Information and Communication Technology), PVS (Pre-Vocational Studies), PHE (Physical and Health Education)'
      : 'BST (Basic Science & Technology), PVS (Pre-Vocational Studies)'
    : null

  // Build the PDF in the browser so one click downloads the same sheet that is
  // on screen, without going through the print dialog. Images are inlined as
  // data URLs first, otherwise the canvas would drop cross-origin photos.
  const downloadPdf = async () => {
    const node = sheetRef.current
    if (!node || downloading) return
    setDownloading(true)
    const restored = []
    try {
      await waitForImages()
      for (const image of Array.from(node.querySelectorAll('img'))) {
        if (!image.src || image.src.startsWith('data:')) continue
        try {
          const response = await fetch(image.src, { mode: 'cors' })
          if (!response.ok) continue
          const blob = await response.blob()
          const dataUrl = await new Promise((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = () => resolve(reader.result)
            reader.onerror = reject
            reader.readAsDataURL(blob)
          })
          restored.push([image, image.getAttribute('src')])
          image.setAttribute('src', String(dataUrl))
          await new Promise((resolve) => {
            if (image.complete) resolve()
            else {
              image.addEventListener('load', resolve, { once: true })
              image.addEventListener('error', resolve, { once: true })
            }
          })
        } catch {
          // Leave that image as-is; the rest of the sheet still downloads.
        }
      }

      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ])
      const canvas = await html2canvas(node, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false,
        windowWidth: node.scrollWidth,
      })

      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const margin = 6
      const pageWidth = 210
      const pageHeight = 297
      const maxWidth = pageWidth - margin * 2
      const maxHeight = pageHeight - margin * 2
      let width = maxWidth
      let height = (canvas.height * width) / canvas.width
      if (height > maxHeight) {
        height = maxHeight
        width = (canvas.width * height) / canvas.height
      }
      pdf.addImage(
        canvas.toDataURL('image/jpeg', 0.95),
        'JPEG',
        (pageWidth - width) / 2,
        margin,
        width,
        height
      )
      const fileName = [
        student?.fullName ?? 'Report sheet',
        term,
        session,
      ]
        .join(' ')
        .replace(/[^a-z0-9]+/gi, '-')
        .replace(/^-+|-+$/g, '')
      pdf.save(`${fileName || 'report-sheet'}.pdf`)
    } catch {
      window.alert('Could not build the PDF. Please try again.')
    } finally {
      for (const [image, src] of restored) {
        if (src) image.setAttribute('src', src)
      }
      setDownloading(false)
    }
  }

  return (
    <div className="report-sheet">
      <article className="rs-sheet" ref={sheetRef}>
        <div className="rs-content">
          <header className="rs-header">
            <div className="rs-logo-box">
              <img src="/images/school-logo.png" alt={`${SCHOOL.name} logo`} />
            </div>
            <div className="rs-school-meta">
              <div className="rs-school-name">{SCHOOL.name}</div>
              <div className="rs-school-motto">Motto: Illuminating The World</div>
              <div className="rs-school-address">{SCHOOL.address}</div>
              <div className="rs-school-tel">Tel: {SCHOOL_PHONES}</div>
            </div>
            <div className={`rs-photo-box${photoUrl ? ' rs-photo-has-img' : ''}`}>
              {photoUrl ? (
                <img src={photoUrl} alt={`${student?.fullName ?? 'Student'} photograph`} />
              ) : (
                <>
                  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" stroke="currentColor" aria-hidden="true">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
                  </svg>
                  STUDENT
                  <br />
                  PHOTO
                </>
              )}
            </div>
          </header>

          <div className="rs-banner">
            {termLabel} REPORT SHEET — {result?.session ?? 'SESSION'} SESSION
          </div>

          <section className="rs-info">
            <div className="rs-info-field">
              <label>Name of Student:</label>
              <span className="rs-line">
                {canEdit && editStudent ? (
                  <input
                    className="rs-edit-input"
                    value={student?.fullName ?? ''}
                    onChange={(event) => editStudent('full_name', event.target.value)}
                  />
                ) : (
                  student?.fullName ?? '—'
                )}
              </span>
            </div>
            <div className="rs-info-field">
              <label>Sex:</label>
              <span className="rs-line">
                {canEdit && editStudent ? (
                  <select
                    className="rs-edit-select"
                    value={student?.gender ?? ''}
                    onChange={(event) => editStudent('gender', event.target.value)}
                  >
                    <option value="">—</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                ) : (
                  student?.gender ?? '—'
                )}
              </span>
            </div>
            <div className="rs-info-field">
              <label>Class:</label>
              <span className="rs-line">
                {canEdit && editStudent ? (
                  <select
                    className="rs-edit-select"
                    value={findClass(student?.classId ?? classId)?.id ?? ''}
                    onChange={(event) => editStudent('class_id', event.target.value)}
                  >
                    {CLASSES.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  findClass(classId)?.name ?? classId
                )}
              </span>
            </div>
            <div className="rs-info-field">
              <label>No. in Class:</label>
              <span className="rs-line">
                {canEdit && editField ? (
                  <input
                    className="rs-edit-input"
                    type="number"
                    min="0"
                    value={result?.total_students ?? ''}
                    onChange={(event) => editField('total_students', event.target.value)}
                  />
                ) : (
                  result?.total_students ?? ''
                )}
              </span>
            </div>
            <div className="rs-info-field">
              <label>Time Present:</label>
              <span className="rs-line">
                {canEdit && editField ? (
                  <input
                    className="rs-edit-input"
                    type="number"
                    min="0"
                    value={result?.time_present ?? ''}
                    onChange={(event) => editField('time_present', event.target.value)}
                  />
                ) : (
                  result?.time_present ?? ''
                )}
              </span>
            </div>
            <div className="rs-info-field">
              <label>Time Absent:</label>
              <span className="rs-line">
                {canEdit && editField ? (
                  <input
                    className="rs-edit-input"
                    type="number"
                    min="0"
                    value={result?.time_absent ?? ''}
                    onChange={(event) => editField('time_absent', event.target.value)}
                  />
                ) : (
                  result?.time_absent ?? ''
                )}
              </span>
            </div>
            <div className="rs-info-field">
              <label>Percentage:</label>
              <span className="rs-line">{`${average}%`}</span>
            </div>
            <div className="rs-info-field">
              <label>Position:</label>
              <span className="rs-line">
                {canEdit && editField ? (
                  <input
                    className="rs-edit-input"
                    type="number"
                    min="1"
                    value={result?.position ?? ''}
                    onChange={(event) => editField('position', event.target.value)}
                  />
                ) : result?.position ? (
                  ordinal(result.position)
                ) : (
                  ''
                )}
              </span>
            </div>
            <div className="rs-info-field">
              <label>Session:</label>
              <span className="rs-line">
                {canEdit && editField ? (
                  <input
                    className="rs-edit-input"
                    value={result?.session ?? ''}
                    onChange={(event) => editField('session', event.target.value)}
                  />
                ) : (
                  result?.session ?? '—'
                )}
              </span>
            </div>
          </section>

          <div className="rs-main">
            <div>
              <table>
                <thead>
                  <tr>
                    <th style={{ width: '28%', textAlign: 'left', paddingLeft: 6 }}>SUBJECTS</th>
                    <th>CA<br />({split.ca})</th>
                    <th>EXAM<br />({split.exam})</th>
                    <th>TOTAL<br />(100)</th>
                    <th>CLASS<br />HIGHEST<br />(100)</th>
                    <th>CLASS<br />LOWEST<br />(100)</th>
                    <th>CLASS<br />AVG<br />(100)</th>
                    <th>GRADE</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={8} style={{ padding: '14px 6px', color: '#64748b' }}>
                        No subject scores were recorded for this term.
                      </td>
                    </tr>
                  )}
                  {rows.map((row, index) => (
                    <tr key={`${row.subject}-${index}`}>
                      <td className={`rs-subj${canEdit && editSubject ? ' rs-edit-cell' : ''}`}>
                        {canEdit && editSubject ? (
                          <input
                            className="rs-edit-input rs-edit-left"
                            value={row.subject ?? ''}
                            onChange={(event) => editSubject(index, 'subject', event.target.value)}
                          />
                        ) : (
                          row.subject
                        )}
                      </td>
                      <td className={canEdit && editSubject ? 'rs-edit-cell' : undefined}>
                        {canEdit && editSubject ? (
                          <input
                            className="rs-edit-input"
                            type="number"
                            min="0"
                            max={split.ca}
                            value={row.ca ?? ''}
                            onChange={(event) => editSubject(index, 'ca', event.target.value)}
                          />
                        ) : (
                          row.ca ?? ''
                        )}
                      </td>
                      <td className={canEdit && editSubject ? 'rs-edit-cell' : undefined}>
                        {canEdit && editSubject ? (
                          <input
                            className="rs-edit-input"
                            type="number"
                            min="0"
                            max={split.exam}
                            value={row.exam ?? ''}
                            onChange={(event) => editSubject(index, 'exam', event.target.value)}
                          />
                        ) : (
                          row.exam ?? ''
                        )}
                      </td>
                      <td>{row.total ?? ''}</td>
                      <td>{row.class_highest ?? row.classHighest ?? ''}</td>
                      <td>{row.class_lowest ?? row.classLowest ?? ''}</td>
                      <td>{row.class_average ?? row.classAverage ?? ''}</td>
                      <td>{row.grade}</td>
                    </tr>
                  ))}
                  <tr className="rs-total-row">
                    <td className="rs-subj">Total</td>
                    <td>{rows.reduce((sum, row) => sum + (Number(row.ca) || 0), 0)}</td>
                    <td>{rows.reduce((sum, row) => sum + (Number(row.exam) || 0), 0)}</td>
                    <td>{totalScore}</td>
                    <td colSpan={4} />
                  </tr>
                </tbody>
              </table>

              <table style={{ marginTop: 6 }}>
                <tbody>
                  <tr>
                    <td className="rs-subj" style={{ width: '45%' }}>TOTAL NUMBER OF SUBJECTS OFFERED:</td>
                    <td style={{ width: '15%' }}>{rows.length}</td>
                    <td className="rs-subj" style={{ width: '28%' }}>SUBJECTS PASSED:</td>
                    <td>{passed}</td>
                  </tr>
                  <tr>
                    <td className="rs-subj">TOTAL SUBJECTS FAILED:</td>
                    <td>{failed}</td>
                    <td className="rs-subj">OVERALL GRADE:</td>
                    <td>{gradeFor(average, classId).grade}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div>
              <table>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', paddingLeft: 6 }}>SKILLS &amp; BEHAVIOUR</th>
                    <th>5</th>
                    <th>4</th>
                    <th>3</th>
                    <th>2</th>
                    <th>1</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="rs-subhead"><td colSpan={6}>BEHAVIOUR</td></tr>
                  <SkillRows
                    items={BEHAVIOUR_SKILLS}
                    ratings={ratings}
                    editable={canEditRatings}
                    onRate={editRate}
                  />
                  <tr className="rs-subhead"><td colSpan={6}>SKILLS</td></tr>
                  <SkillRows
                    items={PRACTICAL_SKILLS}
                    ratings={ratings}
                    editable={canEditRatings}
                    onRate={editRate}
                  />
                </tbody>
              </table>
            </div>
          </div>

          {subjectNote && (
            <div className="rs-note-line">
              <strong>NOTE:</strong> {subjectNote}
            </div>
          )}

          <div className="rs-summary-row">
            <div className="rs-summary-box">
              <div className="rs-summary-title">Performance Summary — Cognitive (Academic)</div>
              <div className="rs-summary-val">{rows.length ? `${average}%` : ''}</div>
            </div>
            <div className="rs-summary-box">
              <div className="rs-summary-title">Affective (Behavioural)</div>
              <div className="rs-summary-val">{behaviourScore ? `${behaviourScore} / 5` : ''}</div>
            </div>
            <div className="rs-summary-box">
              <div className="rs-summary-title">Psychomotive (Skills)</div>
              <div className="rs-summary-val">{skillsScore ? `${skillsScore} / 5` : ''}</div>
            </div>
          </div>

          <div className={`rs-keys-box${senior ? ' rs-keys-senior' : ''}`}>
            <div className="rs-key-group">
              <span className="rs-key-title">Academics:</span>
              {senior ? (
                <>
                  <span className="rs-k-pill rs-g-a"><b>A1</b> 75–100</span>
                  <span className="rs-k-pill rs-g-a"><b>B2</b> 70–74</span>
                  <span className="rs-k-pill rs-g-c"><b>B3</b> 65–69</span>
                  <span className="rs-k-pill rs-g-c"><b>C4</b> 60–64</span>
                  <span className="rs-k-pill rs-g-c"><b>C5</b> 55–59</span>
                  <span className="rs-k-pill rs-g-c"><b>C6</b> 50–54</span>
                  <span className="rs-k-pill rs-g-p"><b>D7</b> 45–49</span>
                  <span className="rs-k-pill rs-g-p"><b>E8</b> 40–44</span>
                  <span className="rs-k-pill rs-g-f"><b>F9</b> 0–39</span>
                </>
              ) : (
                <>
                  <span className="rs-k-pill rs-g-a"><b>A</b> Exc 70–100</span>
                  <span className="rs-k-pill rs-g-c"><b>C</b> Credit 50–69</span>
                  <span className="rs-k-pill rs-g-p"><b>P</b> Pass 40–49</span>
                  <span className="rs-k-pill rs-g-f"><b>F</b> Fail 0–39</span>
                </>
              )}
            </div>
            <div className="rs-key-group">
              <span className="rs-key-title">Skills &amp; Behaviour:</span>
              <span className="rs-k-pill rs-g-a"><b>5</b> Exc</span>
              <span className="rs-k-pill rs-g-c"><b>4</b> Good</span>
              <span className="rs-k-pill rs-g-p"><b>3</b> Fairly Good</span>
              <span className="rs-k-pill rs-g-f"><b>2</b> Poor</span>
              <span className="rs-k-pill rs-g-f"><b>1</b> V.Poor</span>
            </div>
          </div>

          <div className="rs-footer-grid">
            <div className="rs-remark-card">
              <div className="rs-r-label">Class Teacher’s Remark:</div>
              {canEditTeacherRemark && editField ? (
                <div className="rs-remark-editor" ref={remarkEditorRef}>
                  <textarea
                    className="rs-edit-remark"
                    rows={2}
                    value={result?.teacher_comment ?? ''}
                    placeholder="Click here to choose a remark, or type your own."
                    onFocus={() => setRemarkListOpen(true)}
                    onClick={() => setRemarkListOpen(true)}
                    onChange={(event) => editField('teacher_comment', event.target.value)}
                  />
                  {remarkListOpen && (
                    <div className="rs-remark-picker" ref={remarkPickerRef}>
                      <div className="rs-remark-picker-head">
                        <input
                          className="rs-remark-search"
                          type="text"
                          value={remarkQuery}
                          placeholder="Search remarks…"
                          onChange={(event) => setRemarkQuery(event.target.value)}
                        />
                        <button
                          type="button"
                          className="rs-remark-close"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => setRemarkListOpen(false)}
                        >
                          Close
                        </button>
                      </div>
                      <div className="rs-remark-picker-list">
                        {visibleRemarkGroups.length === 0 && (
                          <div className="rs-remark-empty">No remark matches your search. You can still type your own remark above.</div>
                        )}
                        {visibleRemarkGroups.map((group) => (
                          <div key={group.title} className="rs-remark-group">
                            <div className="rs-remark-group-title">{group.title}</div>
                            {group.items.map((remark) => (
                              <button
                                key={remark}
                                type="button"
                                className={`rs-remark-option${result?.teacher_comment === remark ? ' rs-remark-option-on' : ''}`}
                                onMouseDown={(event) => event.preventDefault()}
                                onClick={() => {
                                  editField('teacher_comment', remark)
                                  setRemarkListOpen(false)
                                  setRemarkQuery('')
                                }}
                              >
                                {remark}
                              </button>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rs-r-line">{result?.teacher_comment || ''}</div>
              )}
              <div className="rs-sig-row">
                <span className="rs-sig-line">
                  {signatures?.class_teacher_signature_url && (
                    <img
                      className="rs-sig-img"
                      src={signatures.class_teacher_signature_url}
                      alt="Class teacher signature"
                    />
                  )}
                  <span>Signature: ______________________</span>
                </span>
                <span>Date: ____________</span>
              </div>
            </div>
            <div className="rs-remark-card">
              <div className="rs-r-label">Principal’s Remark:</div>
              {canEdit && editField ? (
                <textarea
                  className="rs-edit-remark"
                  rows={2}
                  value={result?.principal_comment ?? ''}
                  onChange={(event) => editField('principal_comment', event.target.value)}
                />
              ) : (
                <div className="rs-r-line">{result?.principal_comment || ''}</div>
              )}
              <div className="rs-sig-row">
                <span className="rs-sig-line">
                  {signatures?.principal_signature_url && (
                    <img
                      className="rs-sig-img"
                      src={signatures.principal_signature_url}
                      alt="Principal signature"
                    />
                  )}
                  <span>Signature: ______________________</span>
                </span>
                <span>Date: ____________</span>
              </div>
            </div>
          </div>

          <div className="rs-bottom-bar">
            <span>
              NEXT TERM BEGINS:{' '}
              {canEdit && editField ? (
                <input
                  className="rs-edit-input rs-edit-inline"
                  value={result?.next_term_begins ?? ''}
                  onChange={(event) => editField('next_term_begins', event.target.value)}
                />
              ) : result?.next_term_begins ? (
                result.next_term_begins
              ) : (
                '____________________'
              )}
            </span>
            <span className="rs-stamp-box">OFFICIAL SCHOOL STAMP</span>
          </div>
        </div>
      </article>

      {actions && (
        <div className="no-print mx-auto mt-2 flex max-w-[820px] flex-wrap items-center justify-between gap-2">
          <p className="text-[12px] text-white/55">
            Check the preview above, then download the same sheet as a PDF.
          </p>
          <button
            type="button"
            onClick={downloadPdf}
            disabled={downloading}
            className="btn-primary !px-5 !py-2.5 !text-[12px] disabled:opacity-60"
          >
            {downloading ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
            {downloading ? 'Building PDF…' : 'Download PDF'}
          </button>
        </div>
      )}
    </div>
  )
}
