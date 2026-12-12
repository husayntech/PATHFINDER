import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  BookOpen,
  ClipboardList,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  LogOut,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import PageHero from '../components/PageHero'
import ReportSheet from '../components/ReportSheet'
import Reveal from '../components/Reveal'
import usePageMeta from '../hooks/usePageMeta'
import { useContent } from '../content/ContentProvider'
import { CLASSES, classById } from '../data/classes'
import {
  fetchMyStaffProfile,
  listResultsForClasses,
  listStudentsInClasses,
} from '../lib/schoolApi'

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
          <p className="mt-0.5 text-[12px] text-slate-400">Use the login created by the school.</p>
        </div>
      </div>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block">
          <span className="field-label">Staff email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="staff@school.com"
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
              placeholder="Your temporary password"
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
          Staff logins are created by the school administrator. You will only see the classes you
          are assigned to teach.
        </p>
        <p>
          Student?{' '}
          <Link to="/portal" className="font-semibold text-academic-200">Use the student portal</Link>.
        </p>
        <p>
          Forgot your password? Contact the school office on{' '}
          <a href="tel:+2348026665485" className="font-semibold text-academic-200">0802 666 5485</a>.
        </p>
      </div>
    </div>
  )
}

const classNameFor = (slug) => classById(slug)?.name ?? slug

export default function StaffPortal() {
  usePageMeta(
    'Staff Portal',
    'Pathfinders Islamic Model Schools staff portal: sign in to view the classes and subjects you are assigned to.'
  )

  const { session, role, signOut } = useContent()
  const [profile, setProfile] = useState(null)
  const [students, setStudents] = useState([])
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [viewing, setViewing] = useState(null)

  useEffect(() => {
    let active = true
    if (!session?.user) {
      setProfile(null)
      setStudents([])
      setResults([])
      return undefined
    }
    setLoading(true)
    setError('')
    fetchMyStaffProfile()
      .then(async (record) => {
        if (!active || !record) return
        setProfile(record)
        const classNames = [...new Set(record.assignments.map((item) => classNameFor(item.class_slug)))]
        const [studentRows, resultRows] = await Promise.all([
          listStudentsInClasses(classNames),
          listResultsForClasses(classNames),
        ])
        if (!active) return
        setStudents(studentRows)
        setResults(resultRows)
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

  const classes = useMemo(() => {
    if (!profile) return []
    const map = new Map()
    profile.assignments.forEach((assignment) => {
      const name = classNameFor(assignment.class_slug)
      if (!map.has(assignment.class_slug)) {
        map.set(assignment.class_slug, { slug: assignment.class_slug, name, subjects: [] })
      }
      map.get(assignment.class_slug).subjects.push(assignment.subject)
    })
    return [...map.values()]
      .map((row) => ({
        ...row,
        subjects: [...new Set(row.subjects)].sort(),
        students: students.filter((student) => student.class_id === row.name),
        results: results.filter((result) => result.class_id === row.name),
      }))
      .sort((a, b) => CLASSES.findIndex((item) => item.id === a.slug) - CLASSES.findIndex((item) => item.id === b.slug))
  }, [profile, students, results])

  return (
    <>
      <PageHero
        breadcrumb="Staff"
        eyebrow="Staff Area"
        title={session && profile ? `Welcome, ${profile.staff.full_name.split(' ')[0]}` : 'Staff Portal'}
        text={
          session && profile
            ? `${(profile.staff.roles ?? []).join(' · ') || 'Staff'} · ${profile.staff.employment_type ?? 'Full Staff'} · ${profile.assignments.length} assignment${profile.assignments.length === 1 ? '' : 's'}`
            : 'Sign in to see the classes, students and results for the classes you are assigned to.'
        }
      />

      <section className="section bg-royal-800">
        <div className="container-x">
          {!session ? (
            <Reveal>
              <LoginCard />
            </Reveal>
          ) : loading ? (
            <div className="flex items-center gap-2 text-[13px] text-white/60">
              <Loader2 size={17} className="animate-spin" /> Loading your assignments…
            </div>
          ) : !profile ? (
            <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-white/[0.04] p-7 text-center">
              <ShieldCheck size={28} className="mx-auto text-academic-200" />
              <h2 className="mt-3 text-xl text-white">No staff record linked</h2>
              <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
                This account is signed in but is not linked to a staff record. Ask the school
                administrator to create your staff login, or use the student portal if you are a
                student.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {(role === 'admin' || role === 'editor') && (
                  <Link to="/admin" className="btn-primary">Open admin dashboard</Link>
                )}
                <Link to="/portal" className="btn-outline">Student portal</Link>
                <button type="button" onClick={signOut} className="btn-outline">Sign out</button>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {error && (
                <p role="alert" className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3.5 text-[12.5px] text-rose-200">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
                </p>
              )}

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ['Classes assigned', classes.length, <BookOpen key="a" size={19} />],
                  ['Subjects', profile.assignments.length, <ClipboardList key="b" size={19} />],
                  ['Students', students.length, <Users key="c" size={19} />],
                  ['Staff type', profile.staff.employment_type ?? 'Full Staff', <ShieldCheck key="d" size={19} />],
                ].map(([label, value, icon]) => (
                  <div key={label} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-academic/15 text-academic-200">
                      {icon}
                    </span>
                    <div>
                      <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/45">{label}</p>
                      <p className="text-xl font-semibold text-white">{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {classes.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-white/15 p-6 text-[13px] leading-relaxed text-slate-400">
                  No classes have been assigned to you yet. The school administrator assigns
                  classes and subjects from the admin dashboard.
                </p>
              ) : (
                classes.map((row, index) => (
                  <Reveal key={row.slug} delay={index * 40}>
                    <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-academic-200">Class</p>
                          <h2 className="mt-1 text-2xl text-white">{row.name}</h2>
                          <p className="mt-1 text-[11.5px] text-white/45">
                            {row.students.length} student{row.students.length === 1 ? '' : 's'} · {row.results.length} result{row.results.length === 1 ? '' : 's'}
                          </p>
                        </div>
                        <Link to={`/classes/${row.slug}`} className="btn-outline !px-4 !py-2 !text-[11.5px]">
                          <GraduationCap size={13} /> Class page
                        </Link>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {row.subjects.map((subject) => (
                          <span key={subject} className="rounded-full border border-academic-300/30 bg-academic/10 px-3 py-1 text-[10.5px] font-semibold text-academic-200">
                            {subject}
                          </span>
                        ))}
                      </div>

                      <div className="mt-6 grid gap-5 lg:grid-cols-2">
                        <div>
                          <h3 className="flex items-center gap-2 text-[13px] font-semibold text-white">
                            <Users size={15} className="text-academic-200" /> Students
                          </h3>
                          {row.students.length === 0 ? (
                            <p className="mt-3 text-[12px] text-slate-400">No students in this class yet.</p>
                          ) : (
                            <ul className="mt-3 divide-y divide-white/10">
                              {row.students.map((student) => (
                                <li key={student.id} className="flex items-center justify-between gap-3 py-2">
                                  <div className="min-w-0">
                                    <p className="truncate text-[12px] font-medium text-white">{student.full_name}</p>
                                    <p className="font-mono text-[10px] text-white/40">{student.admission_no}</p>
                                  </div>
                                  <span className="text-[10px] text-white/40">{student.gender ?? '—'}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>

                        <div>
                          <h3 className="flex items-center gap-2 text-[13px] font-semibold text-white">
                            <ClipboardList size={15} className="text-academic-200" /> Results
                          </h3>
                          {row.results.length === 0 ? (
                            <p className="mt-3 text-[12px] text-slate-400">No results recorded for this class yet.</p>
                          ) : (
                            <ul className="mt-3 divide-y divide-white/10">
                              {row.results.map((result) => (
                                <li key={result.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                                  <div className="min-w-0">
                                    <p className="truncate text-[12px] font-medium text-white">
                                      {result.students?.full_name ?? 'Student'}
                                    </p>
                                    <p className="text-[10px] text-white/40">
                                      {result.session} · {result.term} · Avg {result.average ?? '—'}%
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className={`rounded-full px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.12em] ${
                                      result.published ? 'bg-emerald-400/15 text-emerald-200' : 'bg-white/10 text-white/50'
                                    }`}>
                                      {result.published ? 'Published' : 'Draft'}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => setViewing({ result, student: result.students })}
                                      className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-semibold text-white/70 hover:text-white"
                                    >
                                      <Eye size={11} /> View
                                    </button>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </div>
                  </Reveal>
                ))
              )}

              {viewing && (
                <div className="scroll-mt-28 rounded-3xl border border-white/10 bg-white/[0.04] p-4 sm:p-6">
                  <div className="no-print mb-3 flex items-center justify-between gap-3">
                    <p className="text-[11.5px] text-white/55">Report sheet preview</p>
                    <button type="button" onClick={() => setViewing(null)} className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-white/55 hover:text-white">
                      <X size={13} /> Close
                    </button>
                  </div>
                  <ReportSheet
                    student={{
                      fullName: viewing.student?.full_name,
                      admissionNo: viewing.student?.admission_no,
                      classId: viewing.result.class_id,
                      gender: viewing.student?.gender,
                      photoUrl: viewing.student?.photo_url,
                    }}
                    result={viewing.result}
                    actions={false}
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                <p className="text-[10.5px] text-white/35">
                  Signed in as {session.user.email} · You can only see classes assigned to you.
                </p>
                <button type="button" onClick={signOut} className="btn-outline !px-4 !py-2 !text-[11.5px]">
                  <LogOut size={13} /> Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
