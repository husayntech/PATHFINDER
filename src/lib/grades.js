export const TERMS = ['First Term', 'Second Term', 'Third Term']

export function gradeFor(total) {
  const score = Number(total) || 0
  if (score >= 75) return { grade: 'A', remark: 'Excellent' }
  if (score >= 65) return { grade: 'B', remark: 'Very good' }
  if (score >= 55) return { grade: 'C', remark: 'Good' }
  if (score >= 45) return { grade: 'D', remark: 'Fair' }
  if (score >= 40) return { grade: 'E', remark: 'Pass' }
  return { grade: 'F', remark: 'Needs improvement' }
}

export function buildSubjectRows(rows) {
  return rows.map((row) => {
    const ca = clamp(Number(row.ca) || 0, 0, 40)
    const exam = clamp(Number(row.exam) || 0, 0, 60)
    const total = ca + exam
    const { grade, remark } = gradeFor(total)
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
