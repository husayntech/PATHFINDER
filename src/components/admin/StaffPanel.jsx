import { useEffect, useState } from 'react'
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCopy,
  Loader2,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  UserRound,
  Users,
} from 'lucide-react'
import { addStaff, createStaffAccount, deleteStaff, listStaff, updateStaff } from '../../lib/schoolApi'

const ROLES = [
  'Subject Teacher',
  'Class Teacher',
  'Head Teacher',
  'Vice Principal',
  'Principal',
  'Bursar',
  'Administrator',
  'Support Staff',
]

const EMPLOYMENT_TYPES = ['Full Staff', 'Part-time']

// Older records stored "Teacher"; the school now calls that role "Subject Teacher".
const normalizeRole = (role) => (role === 'Teacher' ? 'Subject Teacher' : role)
const normalizeRoles = (roles) => [...new Set((roles ?? []).map(normalizeRole))]

const EMPTY_FORM = {
  full_name: '',
  roles: ['Subject Teacher'],
  phone: '',
  email: '',
  employment_type: 'Full Staff',
}

export default function StaffPanel() {
  const [staff, setStaff] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [addOpen, setAddOpen] = useState(false)
  const [credentials, setCredentials] = useState([])
  const [copied, setCopied] = useState(false)
  const [batchOpen, setBatchOpen] = useState(false)
  const [batchText, setBatchText] = useState('')
  const [batchRole, setBatchRole] = useState('Subject Teacher')
  const [batchSaving, setBatchSaving] = useState(false)
  const [batchError, setBatchError] = useState('')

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

  const resetForm = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setAddOpen(false)
  }

  const startEdit = (member) => {
    setEditingId(member.id)
    setAddOpen(true)
    setForm({
      full_name: member.full_name ?? '',
      roles: normalizeRoles(member.roles),
      phone: member.phone ?? '',
      email: member.email ?? '',
      employment_type: member.employment_type ?? 'Full Staff',
    })
    setError('')
    setNotice('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const toggleRole = (role) => {
    setForm((current) => ({
      ...current,
      roles: current.roles.includes(role)
        ? current.roles.filter((item) => item !== role)
        : [...current.roles, role],
    }))
  }

  const submit = async (event) => {
    event.preventDefault()
    if (!form.full_name.trim()) {
      setError('Enter the staff member’s full name.')
      return
    }
    if (!form.roles.length) {
      setError('Choose at least one role for this staff member.')
      return
    }
    const email = form.email.trim().toLowerCase()
    const editingMember = editingId ? staff.find((item) => item.id === editingId) : null
    const needsLogin = !editingId || !editingMember?.user_id
    if (needsLogin && (!email || !email.includes('@'))) {
      setError('Enter the staff member’s email. It is their login username.')
      return
    }
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const values = {
        full_name: form.full_name.trim(),
        roles: form.roles,
        phone: form.phone.trim() || null,
        email: email || null,
        employment_type: form.employment_type,
      }
      if (editingId) {
        await updateStaff(editingId, values)
        resetForm()
        if (needsLogin) {
          try {
            const login = await createStaffAccount(editingId)
            setCredentials([{ ...login, staffId: editingId }])
            setNotice('Staff details updated and login created.')
          } catch (loginError) {
            setCredentials([])
            setError(`Staff details updated, but the login could not be created: ${loginError.message}`)
          }
        } else {
          setNotice('Staff details updated.')
        }
      } else {
        const added = await addStaff(values)
        resetForm()
        try {
          const login = await createStaffAccount(added.id)
          setCredentials([{ ...login, staffId: added.id }])
          setNotice('Staff member added and login created.')
        } catch (loginError) {
          setCredentials([])
          setError(`Staff member added, but the login could not be created: ${loginError.message}`)
        }
      }
      await load()
    } catch (saveError) {
      setError(saveError.message || 'Could not save this staff member.')
    } finally {
      setSaving(false)
    }
  }

  const saveBatch = async (event) => {
    event.preventDefault()
    const lines = batchText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
    if (!lines.length) {
      setBatchError('Add at least one line: Full name | Phone | Email.')
      return
    }
    setBatchSaving(true)
    setBatchError('')
    setNotice('')
    const added = []
    const failed = []
    const logins = []
    try {
      for (const line of lines) {
        const [namePart, phonePart, emailPart] = line.split('|').map((part) => part?.trim())
        const fullName = namePart?.replace(/,/g, ' ').trim()
        const email = (emailPart ?? '').toLowerCase()
        if (!fullName || !email || !email.includes('@')) {
          failed.push(line)
          continue
        }
        try {
          const saved = await addStaff({
            full_name: fullName,
            roles: [batchRole],
            phone: phonePart || null,
            email,
            employment_type: 'Full Staff',
          })
          added.push(saved)
          try {
            const login = await createStaffAccount(saved.id)
            logins.push({ ...login, staffId: saved.id })
          } catch {
            failed.push(line)
          }
        } catch {
          failed.push(line)
        }
      }
      setCredentials(logins)
      setBatchText('')
      setNotice(
        `${added.length} staff member${added.length === 1 ? '' : 's'} added.` +
          (failed.length ? ` ${failed.length} line${failed.length === 1 ? '' : 's'} could not be added.` : '')
      )
      if (!failed.length) setBatchOpen(false)
      await load()
    } finally {
      setBatchSaving(false)
    }
  }

  const remove = async (member) => {
    if (
      !window.confirm(
        member.user_id
          ? `Remove ${member.full_name} and permanently delete their login account?`
          : `Remove ${member.full_name} from staff?`
      )
    ) {
      return
    }
    try {
      await deleteStaff(member.id)
      setNotice('Staff member removed.')
      setCredentials((list) => list.filter((item) => item.staffId !== member.id))
      if (editingId === member.id) resetForm()
      await load()
    } catch (deleteError) {
      setError(deleteError.message || 'Could not remove this staff member.')
    }
  }

  const copyCredentials = async () => {
    if (!credentials.length) return
    const text = credentials
      .map((item) =>
        [
          `Staff: ${item.fullName}`,
          `Email: ${item.email}`,
          `Temporary password: ${item.tempPassword}`,
          'Staff portal: /staff',
        ].join('\n')
      )
      .join('\n\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl text-white">Staff</h2>
          <p className="mt-1 text-[12.5px] text-slate-400">
            Keep a record of the teaching and support staff working in the school, and create their
            staff portal logins.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setBatchOpen((open) => !open)}
          className="btn-outline !px-4 !py-2.5 !text-[12px]"
        >
          <Users size={14} /> {batchOpen ? 'Close batch form' : 'Add several'}
        </button>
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

      {credentials.length > 0 && (
        <section className="rounded-2xl border border-academic-300/30 bg-academic/10 p-5">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-academic-200">
            <ShieldCheck size={13} />
            {credentials.length === 1 ? 'Staff login created' : 'Staff logins created'}
          </p>
          <div className="mt-3 space-y-4">
            {credentials.map((item) => (
              <div key={item.staffId}>
                <p className="text-[12px] font-semibold text-white">{item.fullName}</p>
                <dl className="mt-1.5 grid gap-2 text-[12px] sm:grid-cols-2">
                  <div>
                    <dt className="text-white/45">Email</dt>
                    <dd className="break-all font-mono font-semibold text-white">{item.email}</dd>
                  </div>
                  <div>
                    <dt className="text-white/45">Temporary password</dt>
                    <dd className="font-mono font-semibold text-white">{item.tempPassword}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[10.5px] leading-relaxed text-white/55">
            Give these details to the staff member. They sign in at <strong>/staff</strong> with their
            email and temporary password. They can change both in the staff portal. The password is
            only shown now.
          </p>
          <button type="button" onClick={copyCredentials} className="btn-outline mt-3 !px-3.5 !py-2 !text-[11.5px]">
            {copied ? <Check size={13} /> : <ClipboardCopy size={13} />}
            {copied ? 'Copied' : 'Copy credentials'}
          </button>
        </section>
      )}

      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <button
          type="button"
          onClick={() => !editingId && setAddOpen((open) => !open)}
          aria-expanded={addOpen || Boolean(editingId)}
          className="flex w-full items-center justify-between gap-3 text-left"
        >
          <h3 className="text-[15px] font-semibold text-white">
            {editingId ? 'Edit staff member' : 'Add a staff member'}
          </h3>
          {!editingId && (
            <ChevronDown
              size={17}
              className={`text-white/55 transition-transform ${addOpen ? 'rotate-180' : ''}`}
            />
          )}
        </button>
        {(addOpen || editingId) && (
        <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="field-label">Full name</span>
            <input
              value={form.full_name}
              onChange={(event) => update('full_name', event.target.value)}
              placeholder="Sulyman Abdurrafiu"
              className="field"
            />
          </label>
          <div className="sm:col-span-2">
            <span className="field-label">Roles (select one or more)</span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {ROLES.map((role) => {
                const active = form.roles.includes(role)
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => toggleRole(role)}
                    aria-pressed={active}
                    className={`rounded-full border px-3 py-1.5 text-[11.5px] font-semibold transition-colors ${
                      active
                        ? 'border-academic bg-academic text-white'
                        : 'border-white/15 text-white/55 hover:border-white/30 hover:text-white'
                    }`}
                  >
                    {role}
                  </button>
                )
              })}
            </div>
          </div>
          <label className="block">
            <span className="field-label">Phone</span>
            <input
              value={form.phone}
              onChange={(event) => update('phone', event.target.value)}
              placeholder="08103300529"
              className="field"
            />
          </label>
          <label className="block">
            <span className="field-label">Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(event) => update('email', event.target.value)}
              placeholder="sulyman@example.com"
              className="field"
            />
          </label>
          <label className="block">
            <span className="field-label">Staff type</span>
            <select
              value={form.employment_type}
              onChange={(event) => update('employment_type', event.target.value)}
              className="field"
            >
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </label>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary !px-5 !py-2.5 !text-[12px] disabled:opacity-60"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
              {saving ? 'Saving…' : editingId ? 'Update staff member' : 'Add staff member'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="btn-outline !px-4 !py-2.5 !text-[12px]">
                Cancel edit
              </button>
            )}
          </div>
        </form>
        )}
      </section>

      {batchOpen && (
        <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <h3 className="text-[15px] font-semibold text-white">Add several staff members</h3>
          <p className="mt-1 text-[11.5px] text-white/45">
            One staff member per line: Full name | Phone (optional) | Email (required)
          </p>
          <form onSubmit={saveBatch} className="mt-3 space-y-3">
            <label className="block sm:max-w-xs">
              <span className="field-label">Role for all these staff members</span>
              <select
                value={batchRole}
                onChange={(event) => setBatchRole(event.target.value)}
                className="field"
              >
                {ROLES.map((role) => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </label>
            <textarea
              rows={6}
              value={batchText}
              onChange={(event) => setBatchText(event.target.value)}
              placeholder="Sulyman Abdurrafiu | 08103300529 | sulyman@example.com"
              className="field resize-y font-mono !text-[11.5px]"
            />
            {batchError && <p className="text-[11.5px] text-rose-300">{batchError}</p>}
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={batchSaving}
                className="btn-primary !px-5 !py-2.5 !text-[12px] disabled:opacity-60"
              >
                {batchSaving ? <Loader2 size={14} className="animate-spin" /> : <Users size={14} />}
                {batchSaving ? 'Adding…' : 'Add all staff'}
              </button>
              <button
                type="button"
                onClick={() => setBatchOpen(false)}
                className="btn-outline !px-4 !py-2.5 !text-[12px]"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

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
                    {normalizeRoles(member.roles).length ? normalizeRoles(member.roles).join(' · ') : 'No role set'}
                    {member.phone ? ` · ${member.phone}` : ''}
                    {member.email ? ` · ${member.email}` : ''}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-white/55">
                    {member.employment_type ?? 'Full Staff'}
                  </span>
                  {member.user_id ? (
                    <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-emerald-200">
                      Login active
                    </span>
                  ) : (
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-white/45">
                      No login
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => startEdit(member)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[10.5px] font-semibold text-white/70 hover:border-academic-300/50 hover:text-white"
                  >
                    <Pencil size={12} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(member)}
                    aria-label={`Remove ${member.full_name}`}
                    className="text-white/35 hover:text-rose-300"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
