import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, Loader2, Plus, Trash2, UserRound } from 'lucide-react'
import { addStaff, deleteStaff, listStaff } from '../../lib/schoolApi'

const ROLES = [
  'Teacher',
  'Class Teacher',
  'Head Teacher',
  'Vice Principal',
  'Principal',
  'Bursar',
  'Administrator',
  'Support Staff',
]

const EMPTY_FORM = { full_name: '', role: 'Teacher', phone: '', email: '' }

export default function StaffPanel() {
  const [staff, setStaff] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [form, setForm] = useState(EMPTY_FORM)

  const load = async () => {
    setLoading(true)
    try {
      setStaff(await listStaff())
      setError('')
    } catch (loadError) {
      setError(loadError.message || 'Could not load staff.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }))

  const submit = async (event) => {
    event.preventDefault()
    if (!form.full_name.trim()) {
      setError('Enter the staff member’s full name.')
      return
    }
    setSaving(true)
    setError('')
    setNotice('')
    try {
      await addStaff({
        full_name: form.full_name.trim(),
        role: form.role,
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
      })
      setForm(EMPTY_FORM)
      setNotice('Staff member added.')
      await load()
    } catch (saveError) {
      setError(saveError.message || 'Could not add this staff member.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (member) => {
    if (!window.confirm(`Remove ${member.full_name} from staff?`)) return
    try {
      await deleteStaff(member.id)
      setNotice('Staff member removed.')
      await load()
    } catch (deleteError) {
      setError(deleteError.message || 'Could not remove this staff member.')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl text-white">Staff</h2>
        <p className="mt-1 text-[12.5px] text-slate-400">
          Keep a record of the teaching and support staff working in the school.
        </p>
      </div>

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

      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h3 className="text-[15px] font-semibold text-white">Add a staff member</h3>
        <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="field-label">Full name</span>
            <input
              value={form.full_name}
              onChange={(event) => update('full_name', event.target.value)}
              placeholder="e.g. Ustadh Abdulsalam Yusuf"
              className="field"
            />
          </label>
          <label className="block">
            <span className="field-label">Role</span>
            <select value={form.role} onChange={(event) => update('role', event.target.value)} className="field">
              {ROLES.map((role) => (
                <option key={role}>{role}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="field-label">Phone</span>
            <input
              value={form.phone}
              onChange={(event) => update('phone', event.target.value)}
              placeholder="e.g. 0803 000 0000"
              className="field"
            />
          </label>
          <label className="block">
            <span className="field-label">Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(event) => update('email', event.target.value)}
              placeholder="staff@school.com"
              className="field"
            />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="btn-primary !px-5 !py-2.5 !text-[12px] disabled:opacity-60 sm:col-span-2 sm:justify-self-start"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
            {saving ? 'Saving…' : 'Add staff member'}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h3 className="flex items-center gap-2 text-[15px] font-semibold text-white">
          <UserRound size={16} className="text-academic-200" /> Staff list
          <span className="text-[11px] font-normal text-white/45">({staff.length})</span>
        </h3>

        {loading ? (
          <p className="mt-4 flex items-center gap-2 text-[12.5px] text-white/50">
            <Loader2 size={14} className="animate-spin" /> Loading…
          </p>
        ) : staff.length === 0 ? (
          <p className="mt-4 text-[12.5px] text-slate-400">No staff records yet. Add the first one above.</p>
        ) : (
          <ul className="mt-4 divide-y divide-white/10">
            {staff.map((member) => (
              <li key={member.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-semibold text-white">{member.full_name}</p>
                  <p className="text-[11px] text-white/45">
                    {member.role}
                    {member.phone ? ` · ${member.phone}` : ''}
                    {member.email ? ` · ${member.email}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(member)}
                  aria-label={`Remove ${member.full_name}`}
                  className="text-white/35 hover:text-rose-300"
                >
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
