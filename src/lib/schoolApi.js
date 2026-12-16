import { supabase } from './supabase'

function client() {
  if (!supabase) throw new Error('The school database is not configured yet.')
  return supabase
}

function fail(error) {
  const message =
    error?.message ||
    error?.error_description ||
    'Something went wrong. Please check your connection and try again.'
  throw new Error(message)
}

export function portalEmailFor(admissionNo) {
  return `${String(admissionNo).replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}@students.pathfinders.local`
}

// Signed-in staff and students change their own email and/or password.
export async function updateMyLogin({ email = null, password = null }) {
  const { data, error } = await client().rpc('update_my_login', {
    p_email: email,
    p_password: password,
  })
  if (error) fail(error)
  if (email) {
    try {
      await client().auth.refreshSession()
    } catch {
      // The next sign-in will use the new email.
    }
  }
  return data
}

/* ------------------------------------------------------------ admissions */

export async function submitSchoolApplication(values) {
  const { data, error } = await client().rpc('submit_application', {
    payload: {
      studentName: values.studentName,
      dob: values.dob,
      gender: values.gender,
      classApplying: values.classApplying,
      parentName: values.parentName,
      parentPhone: values.parentPhone,
      email: values.email,
      address: values.address,
      previousSchool: values.previousSchool,
      additionalInfo: values.additionalInfo,
    },
  })
  if (error) fail(error)
  return data
}

export async function lookupApplication(reference) {
  const { data, error } = await client().rpc('application_status', {
    reference_input: reference.trim(),
  })
  if (error) fail(error)
  return data
}

/* ------------------------------------------------------------ results */

export async function lookupResult(admissionNo, session, term) {
  const { data, error } = await client().rpc('find_result', {
    admission_input: admissionNo.trim(),
    session_input: session || null,
    term_input: term || null,
  })
  if (error) fail(error)
  return data
}

export async function fetchStudentResults(studentId) {
  const { data, error } = await client()
    .from('results')
    .select('*')
    .eq('student_id', studentId)
    .order('session', { ascending: false })
    .order('term', { ascending: false })
  if (error) fail(error)
  return data ?? []
}

export async function saveResult(row) {
  const { data, error } = await client()
    .from('results')
    .upsert(row, { onConflict: 'student_id,session,term' })
    .select()
    .single()
  if (error) fail(error)
  return data
}

export async function getResult(id) {
  const { data, error } = await client().from('results').select('*').eq('id', id).single()
  if (error) fail(error)
  return data
}

export async function findResultForStudent(studentId, session, term) {
  const { data, error } = await client()
    .from('results')
    .select('*')
    .eq('student_id', studentId)
    .eq('session', session)
    .eq('term', term)
    .maybeSingle()
  if (error) fail(error)
  return data
}

// Highest, lowest and average total per subject across the saved results for a
// class, session and term. Used to fill the report sheet's class columns.
export async function listClassSubjectStats(classIds, session, term) {
  const ids = [...new Set((Array.isArray(classIds) ? classIds : [classIds]).filter(Boolean))]
  if (!ids.length) return {}
  const { data, error } = await client()
    .from('results')
    .select('subjects')
    .in('class_id', ids)
    .eq('session', session)
    .eq('term', term)
  if (error) fail(error)

  const buckets = {}
  for (const result of data ?? []) {
    for (const row of Array.isArray(result.subjects) ? result.subjects : []) {
      const subject = String(row?.subject ?? '').trim()
      const total = Number(row?.total) || (Number(row?.ca) || 0) + (Number(row?.exam) || 0)
      if (!subject || !Number.isFinite(total) || total <= 0) continue
      const bucket = (buckets[subject] ??= { sum: 0, count: 0, highest: total, lowest: total })
      bucket.sum += total
      bucket.count += 1
      bucket.highest = Math.max(bucket.highest, total)
      bucket.lowest = Math.min(bucket.lowest, total)
    }
  }

  const stats = {}
  for (const [subject, bucket] of Object.entries(buckets)) {
    stats[subject] = {
      highest: bucket.highest,
      lowest: bucket.lowest,
      average: Math.round((bucket.sum / bucket.count) * 10) / 10,
    }
  }
  return stats
}

export async function updateResult(id, patch) {
  const { error } = await client().from('results').update(patch).eq('id', id)
  if (error) fail(error)
}

export async function deleteResult(id) {
  const { error } = await client().from('results').delete().eq('id', id)
  if (error) fail(error)
}

export async function listResults() {
  const { data, error } = await client()
    .from('results')
    .select('id,student_id,session,term,class_id,average,published,created_at,students(full_name,admission_no,gender,photo_url)')
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) fail(error)
  return data ?? []
}

/* ------------------------------------------------------------ students */

export async function fetchMyStudent(userId) {
  const { data, error } = await client()
    .from('students')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) fail(error)
  return data
}

export async function findStudentByAdmission(admissionNo) {
  const { data, error } = await client()
    .from('students')
    .select('*')
    .ilike('admission_no', admissionNo.trim())
    .maybeSingle()
  if (error) fail(error)
  return data
}

export async function addStudent(values) {
  const { data, error } = await client().from('students').insert(values).select().single()
  if (error) fail(error)
  return data
}

export async function updateStudent(studentId, values) {
  const { data, error } = await client()
    .from('students')
    .update(values)
    .eq('id', studentId)
    .select()
    .single()
  if (error) fail(error)
  return data
}

export async function deleteStudent(studentId) {
  const { error } = await client().rpc('remove_student', { student_uuid: studentId })
  if (error) fail(error)
}

export async function updateStudentPhoto(studentId, photoUrl) {
  const { error } = await client()
    .from('students')
    .update({ photo_url: photoUrl })
    .eq('id', studentId)
  if (error) fail(error)
}

export async function listStudents() {
  const { data, error } = await client()
    .from('students')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(300)
  if (error) fail(error)
  return data ?? []
}

/* ------------------------------------------------------------ fees */

export async function listFeesForClasses(classSlugs) {
  const values = [...new Set((classSlugs ?? []).filter(Boolean))]
  if (!values.length) return []
  const { data, error } = await client()
    .from('fee_items')
    .select('*')
    .in('class_slug', [...values, 'all'])
    .eq('active', true)
    .order('session', { ascending: false })
    .order('term')
  if (error) fail(error)
  return data ?? []
}

export async function listFeePaymentsForStudent(studentId) {
  const { data, error } = await client()
    .from('fee_payments')
    .select('id,fee_id,amount,reference,method,status,paid_at')
    .eq('student_id', studentId)
    .order('paid_at', { ascending: false })
  if (error) fail(error)
  return data ?? []
}

export async function verifyFeePayment(feeId, reference) {
  const { data } = await client().auth.getSession()
  const token = data?.session?.access_token
  if (!token) throw new Error('Please sign in again.')
  const response = await fetch('/api/verify-payment', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ feeId, reference }),
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload.error || 'This payment could not be verified.')
  return payload
}

export async function listFeeItems() {
  const { data, error } = await client()
    .from('fee_items')
    .select('*')
    .order('class_slug')
    .order('session', { ascending: false })
    .order('term')
  if (error) fail(error)
  return data ?? []
}

export async function addFeeItem(values) {
  const { data, error } = await client().from('fee_items').insert(values).select().single()
  if (error) fail(error)
  return data
}

export async function updateFeeItem(id, values) {
  const { data, error } = await client().from('fee_items').update(values).eq('id', id).select().single()
  if (error) fail(error)
  return data
}

export async function deleteFeeItem(id) {
  const { error } = await client().from('fee_items').delete().eq('id', id)
  if (error) fail(error)
}

export async function listFeePayments() {
  const { data, error } = await client()
    .from('fee_payments')
    .select('id,amount,reference,method,status,paid_at,fee_id,student_id,students(id,full_name,admission_no,class_id),fee_items(title,term,session)')
    .order('paid_at', { ascending: false })
    .limit(300)
  if (error) fail(error)
  return data ?? []
}

/* ------------------------------------------------------------ analytics */

export async function fetchMyAttempts(studentId) {
  const { data, error } = await client()
    .from('quiz_attempts')
    .select('id,score,total,completed_at,quiz:quizzes(id,title,subject,class_id)')
    .eq('student_id', studentId)
    .order('completed_at', { ascending: false })
    .limit(60)
  if (error) fail(error)
  return data ?? []
}

/* ------------------------------------------------------------ quizzes */

export async function listPublishedQuizzes(classId) {
  const { data, error } = await client()
    .from('quizzes')
    .select('id,class_id,subject,title,description,duration_minutes,published')
    .eq('class_id', classId)
    .eq('published', true)
    .order('subject')
  if (error) fail(error)
  return data ?? []
}

export async function fetchQuizPayload(quizId) {
  const { data, error } = await client().rpc('quiz_payload', { quiz_input: quizId })
  if (error) fail(error)
  return data
}

export async function gradeQuiz(quizId, answers) {
  const { data, error } = await client().rpc('submit_quiz', {
    quiz_input: quizId,
    answers,
  })
  if (error) fail(error)
  return data
}

export async function listAllQuizzes() {
  const { data, error } = await client()
    .from('quizzes')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) fail(error)
  return data ?? []
}

export async function createQuiz(values) {
  const { data, error } = await client().from('quizzes').insert(values).select().single()
  if (error) fail(error)
  return data
}

export async function updateQuiz(id, patch) {
  const { error } = await client().from('quizzes').update(patch).eq('id', id)
  if (error) fail(error)
}

export async function deleteQuiz(id) {
  const { error } = await client().from('quizzes').delete().eq('id', id)
  if (error) fail(error)
}

export async function listQuizQuestions(quizId) {
  const { data, error } = await client()
    .from('quiz_questions')
    .select('*')
    .eq('quiz_id', quizId)
    .order('order_index')
    .order('created_at')
  if (error) fail(error)
  return data ?? []
}

export async function addQuizQuestion(values) {
  const { error } = await client().from('quiz_questions').insert(values)
  if (error) fail(error)
}

export async function deleteQuizQuestion(id) {
  const { error } = await client().from('quiz_questions').delete().eq('id', id)
  if (error) fail(error)
}

/* ------------------------------------------------------------ staff */

export async function listStaff() {
  const { data, error } = await client()
    .from('staff')
    .select('*')
    .order('full_name')
  if (error) fail(error)
  return data ?? []
}

export async function addStaff(values) {
  const { data, error } = await client().from('staff').insert(values).select().single()
  if (error) fail(error)
  return data
}

export async function updateStaff(id, values) {
  const { data, error } = await client().from('staff').update(values).eq('id', id).select().single()
  if (error) fail(error)
  return data
}

export async function deleteStaff(id) {
  const { error } = await client().rpc('remove_staff', { staff_uuid: id })
  if (error) fail(error)
}

export async function createStaffAccount(staffId, password) {
  const { data, error } = await client().rpc('create_staff_account', {
    staff_uuid: staffId,
    portal_password: password || null,
  })
  if (error) fail(error)
  return data
}

export async function fetchMyStaffProfile() {
  const { data, error } = await client().rpc('my_staff_profile')
  if (error) fail(error)
  return data
}

export async function listStudentsInClasses(classIds) {
  if (!classIds.length) return []
  const { data, error } = await client()
    .from('students')
    .select('*')
    .in('class_id', classIds)
    .order('full_name')
  if (error) fail(error)
  return data ?? []
}

export async function listResultsForClasses(classIds) {
  if (!classIds.length) return []
  const { data, error } = await client()
    .from('results')
    .select('*, students(full_name,admission_no,gender,photo_url)')
    .in('class_id', classIds)
    .order('session', { ascending: false })
    .order('term', { ascending: false })
  if (error) fail(error)
  return data ?? []
}

export async function saveClassTeacherReview(resultId, ratings, teacherComment) {
  const { error } = await client().rpc('class_teacher_save_review', {
    result_uuid: resultId,
    ratings_input: ratings ?? {},
    teacher_comment_input: teacherComment ?? null,
  })
  if (error) fail(error)
}

// Admin or the class teacher publishes or unpublishes one result.
export async function setResultPublished(resultId, published) {
  const { error } = await client().rpc('set_result_published', {
    result_uuid: resultId,
    published_input: Boolean(published),
  })
  if (error) fail(error)
}

// Admin or the class teacher publishes or unpublishes every result for a
// class, session and term. Returns the number of results that changed.
export async function publishClassResults(classValue, session, term, published = true) {
  const { data, error } = await client().rpc('publish_class_results', {
    class_input: classValue,
    session_input: session,
    term_input: term,
    published_input: Boolean(published),
  })
  if (error) fail(error)
  return Number(data) || 0
}

export async function removeStudent(studentId) {
  const { error } = await client().rpc('remove_student', { student_uuid: studentId })
  if (error) fail(error)
}

export async function fetchNextAdmissionNo() {
  const { data, error } = await client().rpc('next_admission_no')
  if (error) fail(error)
  return data
}

/* ------------------------------------------------------- class teachers */

export async function listClassTeachers() {
  const { data, error } = await client()
    .from('class_teachers')
    .select('class_slug,staff_id,created_at,staff(full_name,roles,signature_url)')
    .order('class_slug')
  if (error) fail(error)
  return data ?? []
}

export async function saveClassTeacher(classSlug, staffId) {
  const { data, error } = await client()
    .from('class_teachers')
    .upsert({ class_slug: classSlug, staff_id: staffId }, { onConflict: 'class_slug' })
    .select('class_slug,staff_id,created_at,staff(full_name,roles,signature_url)')
    .single()
  if (error) fail(error)
  return data
}

export async function deleteClassTeacher(classSlug) {
  const { error } = await client().from('class_teachers').delete().eq('class_slug', classSlug)
  if (error) fail(error)
}

export async function getSchoolSettings() {
  const { data, error } = await client()
    .from('school_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle()
  if (error) fail(error)
  return data
}

export async function savePrincipalSignature(signatureUrl) {
  const { error } = await client()
    .from('school_settings')
    .upsert({ id: 1, principal_signature_url: signatureUrl, updated_at: new Date().toISOString() })
  if (error) fail(error)
}

export async function fetchSubjectEntries(session, term) {
  const { data, error } = await client().rpc('subject_entries', {
    session_input: session,
    term_input: term,
  })
  if (error) fail(error)
  return data ?? []
}

export async function saveSubjectEntry({
  studentId,
  classId,
  subject,
  session,
  term,
  ca,
  exam,
}) {
  const { error } = await client().rpc('save_subject_entry', {
    student_uuid: studentId,
    class_input: classId,
    subject_input: subject,
    session_input: session,
    term_input: term,
    ca_input: Number(ca) || 0,
    exam_input: Number(exam) || 0,
  })
  if (error) fail(error)
}

export async function fetchSheetSignatures(classId) {
  if (!classId) return null
  const { data, error } = await client().rpc('sheet_signatures', { klass: classId })
  if (error) fail(error)
  return data
}

/* ------------------------------------------------------------ classes */

export async function listClassSubjects() {
  const { data, error } = await client()
    .from('class_subjects')
    .select('class_slug,subject,position,textbook,price')
    .order('class_slug')
    .order('position', { nullsFirst: false })
    .order('created_at')
  if (!error) return data ?? []

  // Older installs do not have the order, textbook and price columns yet.
  const fallback = await client()
    .from('class_subjects')
    .select('class_slug,subject')
    .order('class_slug')
    .order('subject')
  if (fallback.error) fail(fallback.error)
  return fallback.data ?? []
}

// Saves the full ordered subject list for a class with textbook and price.
// Returns { complete: false } when the database still lacks the new columns;
// in that case the subject names and order are still saved.
export async function saveClassSubjectsDetailed(classSlug, rows) {
  const { error: deleteError } = await client()
    .from('class_subjects')
    .delete()
    .eq('class_slug', classSlug)
  if (deleteError) fail(deleteError)
  if (!rows.length) return { complete: true }

  const detailed = rows.map((row, index) => ({
    class_slug: classSlug,
    subject: row.subject,
    position: index + 1,
    textbook: String(row.textbook ?? '').trim() || null,
    price:
      row.price === '' || row.price === null || row.price === undefined
        ? null
        : Number(row.price),
  }))
  const { error } = await client().from('class_subjects').insert(detailed)
  if (!error) return { complete: true }

  const missingColumn =
    error.code === '42703' ||
    error.code === 'PGRST204' ||
    /column .* does not exist|could not find the .* column/i.test(error.message || '')
  if (!missingColumn) fail(error)

  const { error: plainError } = await client()
    .from('class_subjects')
    .insert(rows.map((row) => ({ class_slug: classSlug, subject: row.subject })))
  if (plainError) fail(plainError)
  return { complete: false }
}

export async function saveClassSubjects(classSlug, subjects) {
  const { error: deleteError } = await client()
    .from('class_subjects')
    .delete()
    .eq('class_slug', classSlug)
  if (deleteError) fail(deleteError)

  if (!subjects.length) return
  const { error } = await client()
    .from('class_subjects')
    .insert(subjects.map((subject) => ({ class_slug: classSlug, subject })))
  if (error) fail(error)
}

/* ------------------------------------------------------------ assignments */

export async function listAssignments() {
  const { data, error } = await client()
    .from('teaching_assignments')
    .select('id,staff_id,class_slug,subject,staff(full_name,roles)')
    .order('class_slug')
    .order('subject')
  if (error) fail(error)
  return data ?? []
}

export async function addAssignment(values) {
  const { data, error } = await client()
    .from('teaching_assignments')
    .insert(values)
    .select('id,staff_id,class_slug,subject,staff(full_name,roles)')
    .single()
  if (error) fail(error)
  return data
}

export async function deleteAssignment(id) {
  const { error } = await client().from('teaching_assignments').delete().eq('id', id)
  if (error) fail(error)
}

/* ------------------------------------------------------------ admin admissions */

export async function listApplications() {
  const { data, error } = await client()
    .from('applications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(300)
  if (error) fail(error)
  return data ?? []
}

export async function updateApplication(id, patch) {
  const { data, error } = await client()
    .from('applications')
    .update(patch)
    .eq('id', id)
    .select()
    .single()
  if (error) fail(error)
  return data
}

export async function approveApplication(id, password) {
  const { data, error } = await client().rpc('approve_application', {
    app_id: id,
    portal_password: password || null,
  })
  if (error) fail(error)
  return data
}
