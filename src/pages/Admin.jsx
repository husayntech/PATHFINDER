import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  ClipboardList,
  Eye,
  GraduationCap,
  History,
  LayoutDashboard,
  ListChecks,
  Loader2,
  Lock,
  LogOut,
  PenLine,
  RotateCcw,
  Save,
  ShieldCheck,
} from 'lucide-react'
import Crest from '../components/Crest'
import AdmissionsPanel from '../components/admin/AdmissionsPanel'
import ResultsPanel from '../components/admin/ResultsPanel'
import QuizzesPanel from '../components/admin/QuizzesPanel'
import { useContent } from '../content/ContentProvider'
import { fetchRevisions, restoreRevision } from '../lib/contentApi'

const ADMIN_TABS = [
  { id: 'content', label: 'Website', icon: LayoutDashboard },
  { id: 'admissions', label: 'Admissions', icon: GraduationCap },
  { id: 'results', label: 'Results', icon: ClipboardList },
  { id: 'quizzes', label: 'CBT Quizzes', icon: ListChecks },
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
                Pathfinders Islamic College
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
    canEdit,
    isAdmin,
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
    refreshContent,
    flash,
  } = useContent()

  const [tab, setTab] = useState('content')
  const [revisions, setRevisions] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(false)

  const loadHistory = useCallback(async () => {
    if (!isAdmin) return
    setLoadingHistory(true)
    try {
      setRevisions(await fetchRevisions())
    } catch (error) {
      console.error(error)
    } finally {
      setLoadingHistory(false)
    }
  }, [isAdmin])

  useEffect(() => {
    loadHistory()
  }, [loadHistory])

  const restore = async (revision) => {
    if (!session?.user) return
    if (!window.confirm('Restore this version to the live website?')) return
    try {
      await restoreRevision(revision, session.user)
      await refreshContent()
      await loadHistory()
      flash('Previous version restored.')
    } catch (error) {
      console.error(error)
      flash(error.message || 'Could not restore that version.', 'error')
    }
  }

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

  if (!canEdit) {
    return (
      <Shell>
        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-7">
          <h1 className="text-xl">No editing permission</h1>
          <p className="mt-3 text-[13.5px] text-white/70">
            This account is signed in as <strong>{role ?? 'viewer'}</strong>. Ask the school&apos;s
            administrator to grant editing rights.
          </p>
          <button type="button" onClick={signOut} className="btn-outline mt-6">
            <LogOut size={15} />
            Sign out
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
          <button type="button" onClick={signOut} className="btn-outline !px-4 !py-2.5 !text-[12px]">
            <LogOut size={14} />
            Sign out
          </button>
        </div>

        <nav className="flex gap-1 overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.03] p-1.5 no-scrollbar" aria-label="Admin sections">
          {ADMIN_TABS.map((item) => {
            const Icon = item.icon
            const active = tab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-[11.5px] font-semibold transition-colors ${
                  active ? 'bg-academic text-white' : 'text-white/55 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon size={14} />
                {item.label}
              </button>
            )
          })}
        </nav>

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

        {isAdmin && (
          <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-lg">
                <History size={18} className="text-academic-200" />
                Version history
              </h2>
              <button
                type="button"
                onClick={loadHistory}
                className="text-[11.5px] font-semibold text-white/55 hover:text-white"
              >
                Refresh
              </button>
            </div>

            {loadingHistory && <p className="mt-4 text-[12.5px] text-white/50">Loading…</p>}
            {!loadingHistory && !revisions.length && (
              <p className="mt-4 text-[12.5px] text-white/50">
                No published versions yet. Publish a change and it will appear here.
              </p>
            )}

            <ul className="mt-4 divide-y divide-white/10">
              {revisions.map((revision) => (
                <li key={revision.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-semibold text-white/85">
                      {revision.content_key}
                    </p>
                    <p className="mt-0.5 text-[11px] text-white/45">
                      {new Date(revision.created_at).toLocaleString()} · {revision.action} ·{' '}
                      {revision.created_by_email ?? 'unknown'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => restore(revision)}
                    className="rounded-full border border-white/15 px-3 py-1.5 text-[11px] font-semibold text-white/75 hover:border-academic-200/60 hover:text-white"
                  >
                    Restore
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
          </div>
        )}

        {tab === 'admissions' && <AdmissionsPanel />}
        {tab === 'results' && <ResultsPanel />}
        {tab === 'quizzes' && <QuizzesPanel />}
      </div>
    </Shell>
  )
}
