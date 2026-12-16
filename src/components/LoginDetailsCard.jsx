import { useState } from 'react'
import { AlertCircle, CheckCircle2, KeyRound, Loader2 } from 'lucide-react'
import { updateMyLogin } from '../lib/schoolApi'

export default function LoginDetailsCard({ kind = 'staff', currentEmail, onSaved }) {
  const [email, setEmail] = useState(currentEmail ?? '')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const isStaff = kind === 'staff'
  const savedEmail = (currentEmail ?? '').trim().toLowerCase()

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    const cleanEmail = email.trim().toLowerCase()
    const emailChanged = cleanEmail && cleanEmail !== savedEmail

    if (!emailChanged && !password) {
      setError('No changes to save. Enter a new email or a new password.')
      return
    }
    if (emailChanged && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setError('Enter a valid email address.')
      return
    }
    if (password) {
      if (password.length < 6) {
        setError('Use a password with at least 6 characters.')
        return
      }
      if (password !== confirm) {
        setError('The two passwords do not match.')
        return
      }
    }

    setBusy(true)
    try {
      const result = await updateMyLogin({
        email: emailChanged ? cleanEmail : null,
        password: password || null,
      })
      setPassword('')
      setConfirm('')
      setEmail(result?.email ?? cleanEmail)
      setNotice(
        result?.passwordChanged
          ? isStaff
            ? 'Your sign-in email and password are saved.'
            : 'Your password is saved.'
          : 'Your email is saved.'
      )
      onSaved?.(result)
    } catch (saveError) {
      setError(saveError.message || 'Could not save your login details.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
      <h2 className="flex items-center gap-2 text-lg text-white">
        <KeyRound size={18} className="text-academic-200" /> Change login details
      </h2>
      <p className="mt-1 text-[12px] leading-relaxed text-slate-400">
        {isStaff
          ? 'Change the email and password you use to sign in. The school office will see your new email.'
          : 'Change your email and password. You still sign in with your admission number. The school office will see your new email.'}
      </p>

      <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="field-label">{isStaff ? 'Sign-in email' : 'Email address'}</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
            autoComplete="email"
            className="field"
          />
        </label>
        <label className="block">
          <span className="field-label">New password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Leave blank to keep your password"
            autoComplete="new-password"
            className="field"
          />
        </label>
        <label className="block">
          <span className="field-label">Confirm new password</span>
          <input
            type="password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            placeholder="Repeat the new password"
            autoComplete="new-password"
            className="field"
          />
        </label>

        {error && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-[12px] leading-relaxed text-rose-200 sm:col-span-2"
          >
            <AlertCircle size={15} className="mt-0.5 shrink-0" /> {error}
          </p>
        )}
        {notice && (
          <p className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3 text-[12px] text-emerald-200 sm:col-span-2">
            <CheckCircle2 size={15} /> {notice}
          </p>
        )}

        <div className="sm:col-span-2">
          <button type="submit" disabled={busy} className="btn-primary !px-4 !py-2.5 !text-[12px] disabled:opacity-60">
            {busy ? <Loader2 size={14} className="animate-spin" /> : <KeyRound size={14} />}
            {busy ? 'Saving…' : 'Save login details'}
          </button>
        </div>
      </form>
    </div>
  )
}
