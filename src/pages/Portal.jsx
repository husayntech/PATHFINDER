import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Eye,
  EyeOff,
  CreditCard,
  GraduationCap,
  LineChart,
  Loader2,
  Lock,
  LogOut,
  PlayCircle,
  ReceiptText,
  Target,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import LoginDetailsCard from '../components/LoginDetailsCard'
import PageHero from '../components/PageHero'
import ReportSheet from '../components/ReportSheet'
import Reveal from '../components/Reveal'
import usePageMeta from '../hooks/usePageMeta'
import { useContent } from '../content/ContentProvider'
import { findClass } from '../data/classes'
import { formatDate } from '../lib/grades'
import {
  fetchMyAttempts,
  fetchMyStudent,
  fetchStudentResults,
  listFeePaymentsForStudent,
  listFeesForClasses,
  listPublishedQuizzes,
  portalEmailFor,
  verifyFeePayment,
} from '../lib/schoolApi'

const PAYSTACK_KEY = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY

function loadPaystack() {
  return new Promise((resolve, reject) => {
    if (window.PaystackPop) {
      resolve()
      return
    }
    const script = document.createElement('script')
    script.src = 'https://js.paystack.co/v1/inline.js'
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Could not load the payment window.'))
    document.body.appendChild(script)
  })
}

const money = (value) =>
  `₦${Number(value || 0).toLocaleString('en-NG', { maximumFractionDigits: 2 })}`

function LoginCard() {
  const { signIn } = useContent()
  const [admissionNo, setAdmissionNo] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!admissionNo.trim() || !password) {
      setError('Enter your admission number and password.')
      return
    }
    setLoading(true)
    try {
      await signIn(portalEmailFor(admissionNo), password, remember)
    } catch (authError) {
      setError(
        authError?.message === 'Invalid login credentials'
          ? 'Those details did not match. Check your admission number and password, or contact the school office.'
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
          <GraduationCap size={21} />
        </span>
        <div>
          <h2 className="text-[1.2rem] text-white">Student sign in</h2>
          <p className="mt-0.5 text-[12px] text-slate-400">Use the details issued by the school.</p>
        </div>
      </div>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block">
          <span className="field-label">Admission number</span>
          <input
            value={admissionNo}
            onChange={(event) => setAdmissionNo(event.target.value)}
            placeholder="PIC/2026/001"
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
          Portal accounts are created when an application is approved. Your admission number and
          temporary password are issued by the school office.
        </p>
        <p>
          Forgot your password? Contact the school on{' '}
          <a href="tel:+2348026665485" className="font-semibold text-academic-200">0802 666 5485</a>.
        </p>
        <p>
          Not a student yet?{' '}
          <Link to="/apply" className="font-semibold text-academic-200">Apply for admission</Link>.
        </p>
        <p>
          Member of staff?{' '}
          <Link to="/staff" className="font-semibold text-academic-200">Sign in to the staff portal</Link>.
        </p>
      </div>
    </div>
  )
}

const TERM_ORDER = { 'First Term': 0, 'Second Term': 1, 'Third Term': 2 }
const TERM_SHORT = { 'First Term': '1st', 'Second Term': '2nd', 'Third Term': '3rd' }

function resultAverageFor(result) {
  const stored = Number(result?.average)
  if (result?.average !== null && result?.average !== '' && Number.isFinite(stored)) {
    return Math.round(stored * 10) / 10
  }
  const rows = Array.isArray(result?.subjects) ? result.subjects : []
  const totals = rows
    .map((row) => Number(row?.total))
    .filter((value) => Number.isFinite(value) && value > 0)
  if (!totals.length) return null
  return Math.round((totals.reduce((sum, value) => sum + value, 0) / totals.length) * 10) / 10
}

function chronologicalResults(results) {
  return [...results].sort((a, b) => {
    const sessionCompare = String(a.session ?? '').localeCompare(String(b.session ?? ''))
    if (sessionCompare) return sessionCompare
    return (TERM_ORDER[a.term] ?? 9) - (TERM_ORDER[b.term] ?? 9)
  })
}

function shortSession(session) {
  const [start, end] = String(session ?? '').split('/')
  return end ? `${start.slice(-2)}/${end.slice(-2)}` : session
}

function TermTrendChart({ points }) {
  if (!points.length) return null
  const width = 320
  const left = 34
  const right = 306
  const top = 10
  const bottom = 95
  const xFor = (index) =>
    points.length === 1 ? (left + right) / 2 : left + (index / (points.length - 1)) * (right - left)
  const yFor = (average) => bottom - (average / 100) * (bottom - top)
  const line = points
    .map((point, index) => `${xFor(index).toFixed(1)},${yFor(point.average).toFixed(1)}`)
    .join(' ')

  return (
    <>
      <svg viewBox={`0 0 ${width} 110`} className="h-[130px] w-full" role="img" aria-label="Term-by-term average score trend">
        {[0, 50, 100].map((mark) => (
          <g key={mark}>
            <line
              x1={left}
              y1={yFor(mark)}
              x2={right}
              y2={yFor(mark)}
              stroke="rgba(255,255,255,0.1)"
              strokeDasharray={mark === 0 ? undefined : '3 4'}
            />
            <text x={left - 6} y={yFor(mark) + 3} textAnchor="end" fontSize="8" fill="rgba(255,255,255,0.35)">
              {mark}%
            </text>
          </g>
        ))}
        {points.length > 1 && (
          <polyline
            fill="none"
            stroke="#5aa9e6"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={line}
          />
        )}
        {points.map((point, index) => (
          <circle key={point.key} cx={xFor(index)} cy={yFor(point.average)} r="3.5" fill="#8ec9f0" />
        ))}
      </svg>
      <div className="mt-1 flex gap-1">
        {points.map((point) => (
          <span key={point.key} className="flex-1 whitespace-pre-line text-center text-[9px] leading-tight text-white/40">
            {point.label}
          </span>
        ))}
      </div>
    </>
  )
}

function ProgressChart({ attempts }) {
  const points = useMemo(() => {
    const series = [...attempts].reverse().slice(-10)
    if (series.length < 2) return null
    return series
      .map((attempt, index) => {
        const percent = attempt.total ? (attempt.score / attempt.total) * 100 : 0
        const x = (index / (series.length - 1)) * 280 + 10
        const y = 90 - (percent / 100) * 80
        return `${x.toFixed(1)},${y.toFixed(1)}`
      })
      .join(' ')
  }, [attempts])

  if (!points) {
    return (
      <div className="flex h-[120px] items-center justify-center rounded-xl border border-dashed border-white/10 text-center text-[11.5px] text-white/40">
        Complete at least two quizzes to see your progress line.
      </div>
    )
  }

  return (
    <svg viewBox="0 0 300 100" className="h-[120px] w-full" role="img" aria-label="Quiz score trend">
      <line x1="10" y1="90" x2="290" y2="90" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
      <line x1="10" y1="50" x2="290" y2="50" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 4" />
      <line x1="10" y1="10" x2="290" y2="10" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 4" />
      <polyline fill="none" stroke="#5aa9e6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" points={points} />
      {points.split(' ').map((point, index) => {
        const [x, y] = point.split(',')
        return <circle key={index} cx={x} cy={y} r="3" fill="#8ec9f0" />
      })}
    </svg>
  )
}

export default function Portal() {
  usePageMeta(
    'Student Portal',
    'Pathfinders Islamic Model Schools student portal: view your profile, CBT quizzes, results and progress.'
  )

  const { session, role, signOut } = useContent()
  const [student, setStudent] = useState(null)
  const [results, setResults] = useState([])
  const [attempts, setAttempts] = useState([])
  const [quizzes, setQuizzes] = useState([])
  const [selectedResult, setSelectedResult] = useState(null)
  const [fees, setFees] = useState([])
  const [feePayments, setFeePayments] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [feeError, setFeeError] = useState('')
  const [feeNotice, setFeeNotice] = useState('')
  const [payingFee, setPayingFee] = useState('')
  const loginRef = useRef(null)
  const scrollToLoginRef = useRef(false)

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

  useEffect(() => {
    let active = true
    if (!session?.user) {
      setStudent(null)
      setResults([])
      setAttempts([])
      setQuizzes([])
      return undefined
    }
    setLoading(true)
    setError('')
    fetchMyStudent(session.user.id)
      .then(async (record) => {
        if (!active) return
        setStudent(record)
        if (!record) return
        const recordClass = findClass(record.class_id)
        const [resultRows, attemptRows, quizRows, feeRows, paymentRows] = await Promise.all([
          fetchStudentResults(record.id),
          fetchMyAttempts(record.id),
          listPublishedQuizzes(record.class_id),
          listFeesForClasses([record.class_id, recordClass?.id, recordClass?.name].filter(Boolean)),
          listFeePaymentsForStudent(record.id),
        ])
        if (!active) return
        setResults(resultRows)
        setAttempts(attemptRows)
        setQuizzes(quizRows)
        setFees(feeRows)
        setFeePayments(paymentRows)
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Could not load your portal.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [session])

  const averagePercent = useMemo(() => {
    if (!attempts.length) return 0
    const totals = attempts.reduce(
      (acc, attempt) => ({
        score: acc.score + (attempt.score || 0),
        total: acc.total + (attempt.total || 0),
      }),
      { score: 0, total: 0 }
    )
    return totals.total ? Math.round((totals.score / totals.total) * 100) : 0
  }, [attempts])

  const subjectAccuracy = useMemo(() => {
    const map = new Map()
    attempts.forEach((attempt) => {
      const subject = attempt.quiz?.subject ?? 'General'
      const current = map.get(subject) ?? { score: 0, total: 0 }
      map.set(subject, {
        score: current.score + (attempt.score || 0),
        total: current.total + (attempt.total || 0),
      })
    })
    return [...map.entries()]
      .map(([subject, value]) => ({
        subject,
        percent: value.total ? Math.round((value.score / value.total) * 100) : 0,
      }))
      .sort((a, b) => b.percent - a.percent)
  }, [attempts])

  const schoolClass = student ? findClass(student.class_id) : null

  const performanceTrend = useMemo(
    () =>
      chronologicalResults(results)
        .map((result) => ({ result, average: resultAverageFor(result) }))
        .filter((row) => row.average !== null)
        .slice(-8)
        .map((row) => ({
          key: row.result.id,
          average: row.average,
          session: row.result.session,
          term: row.result.term,
          label: `${TERM_SHORT[row.result.term] ?? row.result.term}\n${shortSession(row.result.session)}`,
        })),
    [results]
  )

  const latestResult = useMemo(() => {
    const ordered = chronologicalResults(results.filter((result) => result.published))
    return ordered[ordered.length - 1] ?? null
  }, [results])

  const openResult = (result) => {
    if (!result) return
    if (fees.length > 0 && feeSummary.balance > 0) {
      document.getElementById('portal-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    setSelectedResult(result)
    setTimeout(() => {
      document.getElementById('portal-report')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
  }

  const checkResult = () => {
    if (fees.length > 0 && feeSummary.balance > 0) {
      document.getElementById('portal-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    if (latestResult) {
      openResult(latestResult)
      return
    }
    document.getElementById('portal-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const attendanceTerms = useMemo(
    () =>
      chronologicalResults(results)
        .map((result) => {
          const hasPresent = result.time_present !== null && result.time_present !== undefined && result.time_present !== ''
          const hasAbsent = result.time_absent !== null && result.time_absent !== undefined && result.time_absent !== ''
          return {
            key: result.id,
            session: result.session,
            term: result.term,
            present: hasPresent ? Number(result.time_present) || 0 : 0,
            absent: hasAbsent ? Number(result.time_absent) || 0 : 0,
            recorded: hasPresent || hasAbsent,
          }
        })
        .filter((row) => row.recorded),
    [results]
  )

  const attendanceSummary = useMemo(() => {
    const present = attendanceTerms.reduce((sum, row) => sum + row.present, 0)
    const absent = attendanceTerms.reduce((sum, row) => sum + row.absent, 0)
    const opened = present + absent
    return { present, absent, opened, rate: opened ? Math.round((present / opened) * 1000) / 10 : 0 }
  }, [attendanceTerms])

  const paidForFee = (feeId) =>
    feePayments
      .filter((payment) => payment.fee_id === feeId && payment.status === 'success')
      .reduce((sum, payment) => sum + Number(payment.amount || 0), 0)

  const feeSummary = useMemo(() => {
    const billed = fees.reduce((sum, fee) => sum + Number(fee.amount || 0), 0)
    const paid = fees.reduce((sum, fee) => sum + Math.min(paidForFee(fee.id), Number(fee.amount || 0)), 0)
    return { billed, paid, balance: Math.max(billed - paid, 0) }
  }, [fees, feePayments])

  const hasOutstandingFees = fees.length > 0 && feeSummary.balance > 0

  useEffect(() => {
    if (hasOutstandingFees) setSelectedResult(null)
  }, [hasOutstandingFees])

  const startPayment = async (fee) => {
    if (!PAYSTACK_KEY) {
      setFeeError(
        'Online card payment is not enabled yet. Please pay at the school office or contact the bursar.'
      )
      return
    }
    setPayingFee(fee.id)
    setFeeError('')
    setFeeNotice('')
    try {
      await loadPaystack()
      const reference = `PF-${student.admission_no.replace(/[^a-z0-9]/gi, '')}-${fee.id.slice(0, 8)}-${Date.now()}`
      const handler = window.PaystackPop.setup({
        key: PAYSTACK_KEY,
        email: student.email || portalEmailFor(student.admission_no),
        amount: Math.round(Number(fee.amount) * 100),
        currency: 'NGN',
        ref: reference,
        metadata: {
          student: student.full_name,
          admissionNo: student.admission_no,
          fee: fee.title,
        },
        callback: (response) => {
          verifyFeePayment(fee.id, response.reference)
            .then(async () => {
              const rows = await listFeePaymentsForStudent(student.id)
              setFeePayments(rows)
              setFeeNotice(`${fee.title} payment received. Thank you.`)
            })
            .catch((paymentError) => {
              setFeeError(paymentError.message || 'Could not record this payment.')
            })
            .finally(() => setPayingFee(''))
        },
        onClose: () => setPayingFee(''),
      })
      handler.openIframe()
    } catch (paymentError) {
      setFeeError(paymentError.message || 'Could not open the payment window.')
      setPayingFee('')
    }
  }

  return (
    <>
      {session && student && (
        <PageHero
          breadcrumb="Portal"
          eyebrow="Student Area"
          title={`Welcome, ${student.full_name.split(' ')[0]}`}
          text={`${findClass(student.class_id)?.name ?? student.class_id} · ${student.admission_no}`}
        />
      )}

      <section
        className={
          session && student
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
              <Loader2 size={17} className="animate-spin" /> Loading your portal…
            </div>
          ) : !student ? (
            <div className="mx-auto max-w-md">
              <p className="mb-4 rounded-xl border border-amber-300/30 bg-amber-400/10 p-3.5 text-[12.5px] leading-relaxed text-amber-100">
                You are signed in as <strong>{session.user.email}</strong>, which is not a student
                account. Enter a student admission number and password below to continue.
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

              <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
                <Reveal>
                  <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-academic-200">
                          Student profile
                        </p>
                        <h2 className="mt-1.5 text-2xl text-white">{student.full_name}</h2>
                        <p className="mt-1 font-mono text-[12.5px] text-white/55">{student.admission_no}</p>
                      </div>
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-academic/15 text-academic-200">
                        <GraduationCap size={24} />
                      </span>
                    </div>
                    <dl className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2">
                      {[
                        ['Class', findClass(student.class_id)?.name ?? student.class_id],
                        ['Gender', student.gender || '—'],
                        ['Guardian', student.guardian_name || '—'],
                        ['Guardian phone', student.guardian_phone || '—'],
                        ['Email', student.email || '—'],
                        ['Status', student.status],
                      ].map(([label, value]) => (
                        <div key={label} className="border-b border-white/10 pb-3">
                          <dt className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-slate-500">{label}</dt>
                          <dd className="mt-1 break-words text-[13px] font-medium text-white">{value}</dd>
                        </div>
                      ))}
                    </dl>
                    <div className="mt-5 flex flex-wrap gap-2.5">
                      {schoolClass && (
                        <Link to={`/classes/${schoolClass.id}`} className="btn-outline !px-4 !py-2 !text-[11.5px]">
                          <BookOpen size={13} /> Class page
                        </Link>
                      )}
                      <button type="button" onClick={checkResult} className="btn-primary !px-4 !py-2 !text-[11.5px]">
                        <ClipboardList size={13} /> Check result
                      </button>
                      <button type="button" onClick={handleSignOut} className="btn-outline !px-4 !py-2 !text-[11.5px]">
                        <LogOut size={13} /> Sign out
                      </button>
                    </div>
                  </div>
                </Reveal>

                <Reveal delay={80}>
                  <div className="grid h-full gap-4 sm:grid-cols-3 lg:grid-cols-1">
                    {[
                      ['Quizzes taken', attempts.length, <Target key="a" size={19} />],
                      ['Average score', `${averagePercent}%`, <TrendingUp key="b" size={19} />],
                      ['Results published', results.length, <CheckCircle2 key="c" size={19} />],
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
                </Reveal>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <Reveal>
                  <div className="h-full rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                    <h2 className="flex items-center gap-2 text-lg text-white">
                      <BarChart3 size={18} className="text-academic-200" /> Progress
                    </h2>
                    <p className="mt-1 text-[12px] text-slate-400">Your recent quiz scores.</p>
                    <div className="mt-4">
                      <ProgressChart attempts={attempts} />
                    </div>
                    {subjectAccuracy.length > 0 && (
                      <div className="mt-4 space-y-3">
                        {subjectAccuracy.slice(0, 5).map((row) => (
                          <div key={row.subject}>
                            <div className="flex items-center justify-between text-[11.5px]">
                              <span className="text-white/70">{row.subject}</span>
                              <span className="font-semibold text-academic-200">{row.percent}%</span>
                            </div>
                            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                              <div
                                className="h-full rounded-full bg-academic-300"
                                style={{ width: `${row.percent}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </Reveal>

                <Reveal delay={60}>
                  <div className="h-full rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                    <h2 className="flex items-center gap-2 text-lg text-white">
                      <PlayCircle size={18} className="text-academic-200" /> {findClass(student.class_id)?.name ?? student.class_id} quizzes
                    </h2>
                    {quizzes.length === 0 ? (
                      <p className="mt-4 rounded-xl border border-dashed border-white/10 p-4 text-[12px] leading-relaxed text-slate-400">
                        No practice quizzes have been published for your class yet.
                      </p>
                    ) : (
                      <ul className="mt-4 space-y-2">
                        {quizzes.map((quiz) => (
                          <li key={quiz.id}>
                            <Link
                              to={`/classes/${schoolClass?.id ?? 'jss-1'}/quiz/${quiz.id}`}
                              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 transition-colors hover:bg-white/[0.07]"
                            >
                              <span className="min-w-0">
                                <span className="block truncate text-[12.5px] font-semibold text-white">{quiz.title}</span>
                                <span className="text-[10.5px] text-white/45">{quiz.subject}{quiz.duration_minutes ? ` · ${quiz.duration_minutes} min` : ''}</span>
                              </span>
                              <ChevronRight size={15} className="shrink-0 text-academic-200" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </Reveal>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <Reveal>
                  <div className="h-full rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                    <h2 className="flex items-center gap-2 text-lg text-white">
                      <LineChart size={18} className="text-academic-200" /> Performance trend
                    </h2>
                    <p className="mt-1 text-[12px] text-slate-400">Your average score in each term.</p>
                    {performanceTrend.length === 0 ? (
                      <div className="mt-4 flex h-[150px] items-center justify-center rounded-xl border border-dashed border-white/10 px-4 text-center text-[11.5px] text-white/40">
                        Your term averages will appear here once results are published.
                      </div>
                    ) : (
                      (() => {
                        const latest = performanceTrend[performanceTrend.length - 1]
                        const previous = performanceTrend[performanceTrend.length - 2]
                        const delta = previous
                          ? Math.round((latest.average - previous.average) * 10) / 10
                          : null
                        return (
                          <>
                            <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-2">
                              <div>
                                <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/45">
                                  Latest average
                                </p>
                                <p className="text-2xl font-semibold text-white">{latest.average}%</p>
                              </div>
                              {delta !== null && (
                                <div>
                                  <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/45">
                                    Change
                                  </p>
                                  <p
                                    className={`flex items-center gap-1 text-[13px] font-semibold ${
                                      delta >= 0 ? 'text-emerald-200' : 'text-rose-200'
                                    }`}
                                  >
                                    {delta >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                                    {delta > 0 ? '+' : ''}{delta} pts
                                  </p>
                                </div>
                              )}
                            </div>
                            <div className="mt-3">
                              <TermTrendChart points={performanceTrend} />
                            </div>
                            <p className="mt-2 text-[10.5px] text-white/40">
                              {latest.session} · {latest.term}
                            </p>
                          </>
                        )
                      })()
                    )}
                  </div>
                </Reveal>

                <Reveal delay={60}>
                  <div className="h-full rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                    <h2 className="flex items-center gap-2 text-lg text-white">
                      <CalendarCheck size={18} className="text-academic-200" /> Attendance
                    </h2>
                    <p className="mt-1 text-[12px] text-slate-400">Recorded on your term results.</p>
                    {attendanceTerms.length === 0 ? (
                      <div className="mt-4 flex h-[150px] items-center justify-center rounded-xl border border-dashed border-white/10 px-4 text-center text-[11.5px] text-white/40">
                        Attendance will appear here once it is recorded on your term results.
                      </div>
                    ) : (
                      <>
                        <div className="mt-4 grid grid-cols-3 gap-3">
                          {[
                            ['Present', attendanceSummary.present],
                            ['Absent', attendanceSummary.absent],
                            ['Rate', `${attendanceSummary.rate}%`],
                          ].map(([label, value]) => (
                            <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/45">{label}</p>
                              <p className="mt-1 text-lg font-semibold text-white">{value}</p>
                            </div>
                          ))}
                        </div>
                        <ul className="mt-4 space-y-3">
                          {attendanceTerms.slice(-4).map((row) => {
                            const opened = row.present + row.absent
                            const rate = opened ? Math.round((row.present / opened) * 100) : 0
                            return (
                              <li key={row.key}>
                                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-[11.5px]">
                                  <span className="text-white/70">
                                    {TERM_SHORT[row.term] ?? row.term} term · {shortSession(row.session)}
                                  </span>
                                  <span className="text-white/55">
                                    {row.present} present · {row.absent} absent
                                  </span>
                                  <span className="font-semibold text-academic-200">{rate}%</span>
                                </div>
                                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                                  <div className="h-full rounded-full bg-emerald-300/80" style={{ width: `${rate}%` }} />
                                </div>
                              </li>
                            )
                          })}
                        </ul>
                        <p className="mt-3 text-[10.5px] text-white/40">
                          {attendanceSummary.opened} school days recorded across {attendanceTerms.length}{' '}
                          {attendanceTerms.length === 1 ? 'term' : 'terms'}.
                        </p>
                      </>
                    )}
                  </div>
                </Reveal>
              </div>

              <Reveal>
                <div id="portal-results" className="scroll-mt-28 rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="flex items-center gap-2 text-lg text-white">
                        <ClipboardList size={18} className="text-academic-200" /> Check Result
                      </h2>
                      <p className="mt-1 text-[12px] text-slate-400">
                        You are signed in. Open a term to see your report sheet. No admission number is needed.
                      </p>
                    </div>
                    {latestResult && !hasOutstandingFees && (
                      <button type="button" onClick={() => openResult(latestResult)} className="btn-primary !px-4 !py-2 !text-[11.5px]">
                        <ClipboardList size={13} /> Check latest result
                      </button>
                    )}
                  </div>
                  {hasOutstandingFees ? (
                    <div className="mt-4 rounded-xl border border-amber-300/30 bg-amber-400/10 p-4 text-[12px] leading-relaxed text-amber-100">
                      <p className="flex items-center gap-2 font-semibold">
                        <Lock size={15} /> Result locked
                      </p>
                      <p className="mt-1">
                        Your result is locked because your school fees are not fully paid. Pay the full
                        fees to see your result.
                      </p>
                      <p className="mt-1 font-semibold text-white">
                        Outstanding balance: {money(feeSummary.balance)}
                      </p>
                      <button
                        type="button"
                        onClick={() => document.getElementById('portal-fees')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                        className="btn-outline mt-3 !px-3.5 !py-2 !text-[11.5px]"
                      >
                        <Wallet size={13} /> Go to school fees
                      </button>
                    </div>
                  ) : results.length === 0 ? (
                    <p className="mt-4 rounded-xl border border-dashed border-white/10 p-4 text-[12px] text-slate-400">
                      No results have been published for your account yet.
                    </p>
                  ) : (
                    <ul className="mt-4 divide-y divide-white/10">
                      {results.map((result) => (
                        <li key={result.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                          <div>
                            <p className="text-[13px] font-semibold text-white">
                              {result.session} · {result.term}
                            </p>
                            <p className="text-[11px] text-white/45">
                              {result.class_id} · Average {result.average ?? '—'}%
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => openResult(result)}
                            className="btn-outline !px-3.5 !py-2 !text-[11.5px]"
                          >
                            <Eye size={13} /> View report
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Reveal>

              {selectedResult && !hasOutstandingFees && (
                <div id="portal-report" className="scroll-mt-28">
                  <ReportSheet
                    student={{
                      fullName: student.full_name,
                      admissionNo: student.admission_no,
                      classId: student.class_id,
                      gender: student.gender,
                      photoUrl: student.photo_url,
                    }}
                    result={selectedResult}
                  />
                  <div className="no-print mt-3 text-right">
                    <button type="button" onClick={() => setSelectedResult(null)} className="text-[12px] font-semibold text-white/55 hover:text-white">
                      Close report
                    </button>
                  </div>
                </div>
              )}

              <Reveal>
                <div id="portal-fees" className="scroll-mt-28 rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="flex items-center gap-2 text-lg text-white">
                        <Wallet size={18} className="text-academic-200" /> School fees
                      </h2>
                      <p className="mt-1 text-[12px] text-slate-400">
                        Tuition and other fees for {schoolClass?.name ?? student.class_id}.
                      </p>
                    </div>
                    <Link to="/contact" className="text-[11.5px] font-semibold text-academic-200 hover:text-white">
                      Need help? Contact the school →
                    </Link>
                  </div>

                  {feeError && (
                    <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-[12px] text-rose-200">
                      <AlertCircle size={15} className="mt-0.5 shrink-0" /> {feeError}
                    </p>
                  )}
                  {feeNotice && (
                    <p className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3 text-[12px] text-emerald-200">
                      <CheckCircle2 size={15} /> {feeNotice}
                    </p>
                  )}

                  <div className="mt-5 grid gap-4 sm:grid-cols-3">
                    {[
                      ['Total billed', money(feeSummary.billed)],
                      ['Paid', money(feeSummary.paid)],
                      ['Outstanding', money(feeSummary.balance)],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                        <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/45">{label}</p>
                        <p className="mt-1 text-xl font-semibold text-white">{value}</p>
                      </div>
                    ))}
                  </div>

                  {fees.length === 0 ? (
                    <p className="mt-5 rounded-xl border border-dashed border-white/10 p-4 text-[12px] text-slate-400">
                      No fees have been published for your class yet.
                    </p>
                  ) : (
                    <div className="mt-5 overflow-x-auto">
                      <table className="w-full min-w-[640px] border-collapse text-[12px]">
                        <thead>
                          <tr className="border-b border-white/10 text-left text-[9.5px] uppercase tracking-[0.12em] text-white/45">
                            <th className="py-2 pr-3 font-semibold">Fee</th>
                            <th className="px-3 py-2 font-semibold">Session / Term</th>
                            <th className="px-3 py-2 font-semibold">Due</th>
                            <th className="px-3 py-2 font-semibold">Amount</th>
                            <th className="px-3 py-2 font-semibold">Status</th>
                            <th className="px-3 py-2" />
                          </tr>
                        </thead>
                        <tbody>
                          {fees.map((fee) => {
                            const paid = paidForFee(fee.id) >= Number(fee.amount || 0)
                            return (
                              <tr key={fee.id} className="border-b border-white/5 align-top">
                                <td className="py-3 pr-3">
                                  <p className="font-semibold text-white">{fee.title}</p>
                                  {fee.description && <p className="mt-0.5 text-[10.5px] text-white/40">{fee.description}</p>}
                                </td>
                                <td className="px-3 py-3 text-white/65">{fee.session} · {fee.term}</td>
                                <td className="px-3 py-3 text-white/65">{fee.due_date ? formatDate(fee.due_date) : '—'}</td>
                                <td className="px-3 py-3 font-semibold text-white">{money(fee.amount)}</td>
                                <td className="px-3 py-3">
                                  <span className={`rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] ${
                                    paid ? 'bg-emerald-400/15 text-emerald-200' : 'bg-amber-400/15 text-amber-200'
                                  }`}>
                                    {paid ? 'Paid' : 'Outstanding'}
                                  </span>
                                </td>
                                <td className="px-3 py-3 text-right">
                                  {!paid && (
                                    <button
                                      type="button"
                                      onClick={() => startPayment(fee)}
                                      disabled={payingFee === fee.id}
                                      className="btn-primary !px-3.5 !py-2 !text-[11px] disabled:opacity-60"
                                    >
                                      {payingFee === fee.id ? <Loader2 size={12} className="animate-spin" /> : <CreditCard size={12} />}
                                      {payingFee === fee.id ? 'Opening…' : 'Pay now'}
                                    </button>
                                  )}
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {!PAYSTACK_KEY && fees.some((fee) => paidForFee(fee.id) < Number(fee.amount || 0)) && (
                    <p className="mt-3 text-[11px] leading-relaxed text-white/40">
                      Card payment is not configured yet. You can pay at the school office; the bursar will update
                      your record.
                    </p>
                  )}

                  {feePayments.length > 0 && (
                    <div className="mt-6 border-t border-white/10 pt-5">
                      <h3 className="flex items-center gap-2 text-[13px] font-semibold text-white">
                        <ReceiptText size={15} className="text-academic-200" /> Payment history
                      </h3>
                      <ul className="mt-3 divide-y divide-white/10">
                        {feePayments.map((payment) => {
                          const fee = fees.find((item) => item.id === payment.fee_id)
                          return (
                            <li key={payment.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                              <div>
                                <p className="text-[12px] font-medium text-white">{fee?.title ?? 'School fee'}</p>
                                <p className="text-[10px] text-white/40">
                                  {payment.method} · {formatDate(payment.paid_at)} · {payment.reference}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-[12px] font-semibold text-white">{money(payment.amount)}</p>
                                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-emerald-200">{payment.status}</p>
                              </div>
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              </Reveal>

              <LoginDetailsCard
                kind="student"
                currentEmail={student.email || ''}
                onSaved={(result) => {
                  if (result?.email) {
                    setStudent((prev) => (prev ? { ...prev, email: result.email } : prev))
                  }
                }}
              />

              <p className="text-[10.5px] text-white/35">
                Signed in as {session.user.email} · Last portal load {formatDate(new Date())}
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
