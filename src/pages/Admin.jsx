import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  ClipboardCheck,
  ClipboardList,
  Eye,
  GraduationCap,
  LayoutDashboard,
  ListChecks,
  Loader2,
  Lock,
  LogOut,
  PenLine,
  RotateCcw,
  Wallet,
  Save,
  ShieldCheck,
  Users,
  UsersRound,
} from 'lucide-react'
import Crest from '../components/Crest'
import AdmissionsPanel from '../components/admin/AdmissionsPanel'
import AssignmentsPanel from '../components/admin/AssignmentsPanel'
import ClassesPanel from '../components/admin/ClassesPanel'
import FeesPanel from '../components/admin/FeesPanel'
import ResultsPanel from '../components/admin/ResultsPanel'
import SignaturesPanel from '../components/admin/SignaturesPanel'
import QuizzesPanel from '../components/admin/QuizzesPanel'
import StaffPanel from '../components/admin/StaffPanel'
import StudentsPanel from '../components/admin/StudentsPanel'
import { useContent } from '../content/ContentProvider'

const ADMIN_TABS = [
  { id: 'admissions', label: 'Admissions', icon: GraduationCap },
  { id: 'staff', label: 'Staff', icon: Users },
  { id: 'students', label: 'Students', icon: UsersRound },
  { id: 'classes', label: 'Classes', icon: BookOpen },
  { id: 'assignments', label: 'Assignment', icon: ClipboardCheck },
  { id: 'results', label: 'Resultsheet', icon: ClipboardList },
  { id: 'fees', label: 'Fees', icon: Wallet },
  { id: 'quizzes', label: 'CBT Quizzes', icon: ListChecks },
  { id: 'signatures', label: 'Signatures', icon: PenLine },
  { id: 'content', label: 'Website', icon: LayoutDashboard },
]

function Shell({ children, wide = false }) {
  return (
    <div className="min-h-screen bg-royal-900 px-4 py-10 text-white sm:py-14">
      <div className={`mx-auto w-full ${wide ? 'max-w-6xl' : 'max-w-3xl'}`}>
        <div className="mb-8 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3">
            <Crest className="h-11 w-11" />
            <span>
              <span className="block font-display text-[15px] font-semibold text-white">
                Pathfinders Islamic Model Schools
              </span>
              <span className="block text-[10.5px] font-bold uppercase tracking-[0.2em] text-academic-200">
                Administration
              </span>
            </span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-white/60 hover:text-white"
          >
            <ArrowLeft size={14} />
            View website
          </Link>
        </div>
        {children}
      </div>
    </div>
  )
}

function LoginForm() {
  const { signIn } = useContent()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await signIn(email.trim(), password, rememberMe)
    } catch (signInError) {
      setError(signInError.message || 'Sign in failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-7 shadow-premium sm:p-9">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-academic/20 text-academic-200">
        <Lock size={22} />
      </span>
      <h1 className="mt-5 text-2xl">Administrator sign in</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-slate-300">
        Only school administrators can edit the website. Visitors never see editing tools.
      </p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block">
          <span className="field-label">Email</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="field"
          />
        </label>
        <label className="block">
          <span className="field-label">Password</span>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="field"
          />
        </label>
        <label className="flex items-center gap-2 text-[12.5px] text-white/70">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)}
            className="h-4 w-4 rounded border-white/20 bg-white/5 text-academic focus:ring-academic/40"
          />
          Remember me
        </label>
        {error && <p className="text-[12.5px] text-rose-300">{error}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}

function SetupNotice() {
  return (
    <div className="rounded-3xl border border-amber-300/30 bg-amber-400/10 p-7 sm:p-9">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-200">
        <AlertTriangle size={22} />
      </span>
      <h1 className="mt-5 text-2xl">Connect the content database</h1>
      <p className="mt-3 text-[13.5px] leading-relaxed text-white/70">
        The editor needs the school&apos;s Supabase project. The site itself keeps working normally
        without it.
      </p>
      <ol className="mt-5 space-y-2.5 text-[13px] leading-relaxed text-white/70">
        <li>1. In Supabase, open SQL Editor and run everything in <code>supabase/schema.sql</code>.</li>
        <li>2. Create the administrator in Authentication → Users, then set its role to admin.</li>
        <li>3. Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to the build environment, then redeploy.</li>
      </ol>
      <p className="mt-4 text-[12px] text-white/50">
        Full steps are in <code>supabase/README.md</code>.
      </p>
    </div>
  )
}

export default function Admin() {
  const navigate = useNavigate()
  const {
    hasBackend,
    session,
    role,
    roleLoading,
    canEdit,
    startEditing,
    editingEnabled,
    setEditingEnabled,
    dirtyCount,
    hasDrafts,
    saveDraft,
    publish,
    discardDrafts,
    busy,
    signOut,
  } = useContent()

  const [tab, setTab] = useState('admissions')

  const openEditor = () => {
    startEditing()
    navigate('/')
  }

  if (!hasBackend) {
    return (
      <Shell>
        <SetupNotice />
      </Shell>
    )
  }

  if (!session) {
    return (
      <Shell>
        <LoginForm />
      </Shell>
    )
  }

  if (roleLoading) {
    return (
      <Shell>
        <p className="flex items-center gap-2 text-[13px] text-white/60">
          <Loader2 size={16} className="animate-spin" /> Checking your access…
        </p>
      </Shell>
    )
  }

  if (!canEdit) {
    return (
      <Shell>
        <p className="mx-auto mb-4 max-w-md rounded-xl border border-amber-300/30 bg-amber-400/10 p-3.5 text-[12.5px] leading-relaxed text-amber-100">
          You are signed in as <strong>{session.user.email}</strong>{' '}
          (<strong>{role ?? 'no role'}</strong>), which cannot open the administrator dashboard.
          Sign in below with an administrator account, or sign out to switch.
        </p>
        <LoginForm />
        <div className="mt-4 text-center">
          <button type="button" onClick={signOut} className="btn-outline !px-4 !py-2.5 !text-[12px]">
            <LogOut size={14} /> Sign out of {session.user.email}
          </button>
        </div>
      </Shell>
    )
  }

  return (
    <Shell wide>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl">Dashboard</h1>
            <p className="mt-1 text-[12.5px] text-white/60">
              Signed in as {session.user.email} · role {role}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/staff" className="btn-outline !px-3.5 !py-2.5 !text-[11.5px]">
              <Users size={13} /> Staff portal
            </Link>
            <Link to="/portal" className="btn-outline !px-3.5 !py-2.5 !text-[11.5px]">
              <GraduationCap size={13} /> Student portal
            </Link>
            <button type="button" onClick={signOut} className="btn-outline !px-4 !py-2.5 !text-[12px]">
              <LogOut size={14} />
              Sign out
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
          <nav
            className="flex flex-col gap-1 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5 lg:sticky lg:top-6 lg:w-56 lg:shrink-0"
            aria-label="Admin sections"
          >
            {ADMIN_TABS.map((item) => {
              const Icon = item.icon
              const active = tab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex w-full items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-[11.5px] font-semibold transition-colors ${
                    active ? 'bg-academic text-white' : 'text-white/55 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon size={14} />
                  {item.label}
                </button>
              )
            })}
          </nav>

          <div className="min-w-0 flex-1 space-y-5">
        {tab === 'content' && (
          <div className="space-y-5">
        <section className="rounded-3xl border border-academic/30 bg-white/[0.04] p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-lg">Visual website editor</h2>
              <p className="mt-1.5 max-w-md text-[12.5px] leading-relaxed text-white/60">
                Turn editing on, then change headings, text and images by clicking them on the
                website itself.
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] ${
                editingEnabled
                  ? 'bg-emerald-400/15 text-emerald-300'
                  : 'bg-white/10 text-white/50'
              }`}
            >
              {editingEnabled ? 'Enabled' : 'Disabled'}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            {editingEnabled ? (
              <button
                type="button"
                onClick={() => setEditingEnabled(false)}
                disabled={busy}
                className="btn-outline !px-4 !py-2.5 !text-[12px]"
              >
                Disable visual editing
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setEditingEnabled(true)}
                disabled={busy}
                className="btn-primary !px-4 !py-2.5 !text-[12px]"
              >
                Enable visual editing
              </button>
            )}
            <button
              type="button"
              onClick={openEditor}
              className="btn-white !px-4 !py-2.5 !text-[12px]"
            >
              <PenLine size={14} />
              Open website editor
            </button>
            <button type="button" onClick={openEditor} className="btn-ghost-light !px-4 !py-2.5 !text-[12px]">
              <Eye size={14} />
              Preview changes
            </button>
          </div>

          <div className="mt-6 grid gap-3 border-t border-white/10 pt-5 sm:grid-cols-2">
            <button
              type="button"
              onClick={saveDraft}
              disabled={busy || !dirtyCount}
              className="btn-outline !justify-start !px-4 !py-3 !text-[12.5px] disabled:opacity-40"
            >
              <Save size={15} />
              {dirtyCount ? 'Save current changes as draft' : 'No unsaved changes to save'}
            </button>
            <button
              type="button"
              onClick={publish}
              disabled={busy || (!dirtyCount && !hasDrafts)}
              className="btn-primary !justify-start !px-4 !py-3 !text-[12.5px] disabled:opacity-40"
            >
              <ShieldCheck size={15} />
              Publish draft to the website
            </button>
            <button
              type="button"
              onClick={discardDrafts}
              disabled={busy || !hasDrafts}
              className="btn-outline !justify-start !px-4 !py-3 !text-[12.5px] disabled:opacity-40"
            >
              <RotateCcw size={15} />
              Discard unpublished drafts
            </button>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[12px] text-white/55">
              {dirtyCount} unsaved change{dirtyCount === 1 ? '' : 's'} in this browser
              {hasDrafts ? ' · drafts waiting to publish' : ''}
            </div>
          </div>
        </section>

          </div>
        )}

        {tab === 'admissions' && <AdmissionsPanel />}
        {tab === 'staff' && <StaffPanel />}
        {tab === 'students' && <StudentsPanel />}
        {tab === 'classes' && <ClassesPanel />}
        {tab === 'assignments' && <AssignmentsPanel />}
        {tab === 'results' && <ResultsPanel />}
        {tab === 'fees' && <FeesPanel />}
        {tab === 'quizzes' && <QuizzesPanel />}
        {tab === 'signatures' && <SignaturesPanel />}
          </div>
        </div>
      </div>
    </Shell>
  )
}
