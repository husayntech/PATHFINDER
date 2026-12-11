export const TERMS = ['First Term', 'Second Term', 'Third Term']

export const isSeniorClass = (classId) => String(classId ?? '').toUpperCase().startsWith('SSS')

// Senior classes are scored CA 30 + exam 70; junior classes CA 40 + exam 60.
export function scoreSplitFor(classId) {
  return isSeniorClass(classId) ? { ca: 30, exam: 70 } : { ca: 40, exam: 60 }
}

export function gradeFor(total, classId) {
  const score = Number(total) || 0

  if (isSeniorClass(classId)) {
    if (score >= 75) return { grade: 'A1', remark: 'Excellent' }
    if (score >= 70) return { grade: 'B2', remark: 'Very good' }
    if (score >= 65) return { grade: 'B3', remark: 'Good' }
    if (score >= 60) return { grade: 'C4', remark: 'Credit' }
    if (score >= 55) return { grade: 'C5', remark: 'Credit' }
    if (score >= 50) return { grade: 'C6', remark: 'Credit' }
    if (score >= 45) return { grade: 'D7', remark: 'Pass' }
    if (score >= 40) return { grade: 'E8', remark: 'Pass' }
    return { grade: 'F9', remark: 'Fail' }
  }

  if (score >= 70) return { grade: 'A', remark: 'Excellent' }
  if (score >= 50) return { grade: 'C', remark: 'Credit' }
  if (score >= 40) return { grade: 'P', remark: 'Pass' }
  return { grade: 'F', remark: 'Fail' }
}

export function buildSubjectRows(rows, classId) {
  const limits = scoreSplitFor(classId)
  return rows.map((row) => {
    const ca = clamp(Number(row.ca) || 0, 0, limits.ca)
    const exam = clamp(Number(row.exam) || 0, 0, limits.exam)
    const total = ca + exam
    const { grade, remark } = gradeFor(total, classId)
    return {
      subject: row.subject.trim(),
      ca,
      exam,
      total,
      grade,
      remark,
    }
  })
}

export function subjectAverage(subjects) {
  const rows = subjects.filter((row) => row.subject)
  if (!rows.length) return 0
  const sum = rows.reduce((acc, row) => acc + (Number(row.total) || 0), 0)
  return Math.round((sum / rows.length) * 10) / 10
}

export function sessionOptions() {
  const current = new Date().getFullYear()
  const options = []
  for (let year = current + 1; year >= current - 4; year -= 1) {
    options.push(`${year - 1}/${year}`)
  }
  return options
}

export function currentSession() {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1
  return month >= 9 ? `${year}/${year + 1}` : `${year - 1}/${year}`
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export function formatDate(value) {
  if (!value) return '—'
  try {
    return new Date(value).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return '—'
  }
}
