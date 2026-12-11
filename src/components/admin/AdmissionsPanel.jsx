import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react'
import {
  approveApplication,
  listApplications,
  updateApplication,
} from '../../lib/schoolApi'
import { ADMISSION_CLASSES } from '../../data/site'

const STATUS_STYLES = {
  'Pending Verification': 'bg-amber-400/15 text-amber-200',
  Verified: 'bg-sky-400/15 text-sky-200',
  Approved: 'bg-emerald-400/15 text-emerald-200',
  Rejected: 'bg-rose-400/15 text-rose-200',
}

const EMPTY_EDIT = {
  student_name: '',
  dob: '',
  gender: '',
  class_applying: 'JSS 1',
  parent_name: '',
  parent_phone: '',
  email: '',
  address: '',
  previous_school: '',
  notes: '',
  status: 'Pending Verification',
}

export default function AdmissionsPanel() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedId, setSelectedId] = useState(null)
  const [form, setForm] = useState(EMPTY_EDIT)
  const [saving, setSaving] = useState(false)
  const [password, setPassword] = useState('')
  const [approving, setApproving] = useState(false)
  const [credentials, setCredentials] = useState(null)
  const [copied, setCopied] = useState(false)
  const [notice, setNotice] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      setApplications(await listApplications())
    } catch (loadError) {
      setError(loadError.message || 'Could not load applications.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const selected = applications.find((row) => row.id === selectedId) ?? null

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return applications.filter((row) => {
      const matchesStatus = statusFilter === 'All' || row.status === statusFilter
      const matchesSearch =
        !term ||
        row.student_name.toLowerCase().includes(term) ||
        row.reference.toLowerCase().includes(term) ||
        row.parent_phone.includes(term) ||
        (row.admission_no ?? '').toLowerCase().includes(term)
      return matchesStatus && matchesSearch
    })
  }, [applications, search, statusFilter])

  const open = (row) => {
    setSelectedId(row.id)
    setCredentials(null)
    setNotice('')
    setPassword('')
    setForm({
      student_name: row.student_name ?? '',
      dob: row.dob ?? '',
      gender: row.gender ?? '',
      class_applying: row.class_applying ?? 'JSS 1',
      parent_name: row.parent_name ?? '',
      parent_phone: row.parent_phone ?? '',
      email: row.email ?? '',
      address: row.address ?? '',
      previous_school: row.previous_school ?? '',
      notes: row.notes ?? '',
      status: row.status,
    })
  }

  const update = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const save = async () => {
    if (!selected) return
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const updated = await updateApplication(selected.id, {
        ...form,
        dob: form.dob || null,
        status: selected.status === 'Approved' ? selected.status : form.status,
      })
      setApplications((rows) => rows.map((row) => (row.id === updated.id ? updated : row)))
      setNotice('Application details saved.')
    } catch (saveError) {
      setError(saveError.message || 'Could not save the application.')
    } finally {
      setSaving(false)
    }
  }

  const approve = async () => {
    if (!selected) return
    if (
      !window.confirm(
        `Approve ${selected.student_name}? This creates an admission number and a student portal account.`
      )
    ) {
      return
    }
    setApproving(true)
    setError('')
    setNotice('')
    try {
      const result = await approveApplication(selected.id, password.trim() || null)
      setCredentials(result)
      setPassword('')
      await load()
      setSelectedId(selected.id)
    } catch (approveError) {
      setError(approveError.message || 'Could not approve this application.')
    } finally {
      setApproving(false)
    }
  }

  const copyCredentials = async () => {
    if (!credentials) return
    const text = [
      `Student: ${credentials.studentName}`,
      `Admission number: ${credentials.admissionNo}`,
      `Portal email: ${credentials.portalEmail}`,
      `Temporary password: ${credentials.tempPassword}`,
      'Portal: /portal',
    ].join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl text-white">Admission applications</h2>
          <p className="mt-1 text-[12.5px] text-slate-400">
            Verify details, correct mistakes, and approve applicants to create their student record and portal account.
          </p>
        </div>
        <button type="button" onClick={load} className="btn-outline !px-4 !py-2.5 !text-[12px]">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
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

      <div className="grid gap-4 sm:grid-cols-[1fr_190px]">
        <label className="relative block">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, reference, phone or admission number"
            className="field pl-10"
          />
        </label>
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="field">
          {['All', 'Pending Verification', 'Verified', 'Approved', 'Rejected'].map((status) => (
            <option key={status} value={status}>{status === 'All' ? 'All statuses' : status}</option>
          ))}
        </select>
      </div>

      <div className={`grid gap-5 ${selected ? 'xl:grid-cols-[1fr_420px]' : ''}`}>
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
          {loading ? (
            <div className="flex items-center gap-2 p-6 text-[13px] text-white/55">
              <Loader2 size={16} className="animate-spin" /> Loading applications…
            </div>
          ) : filtered.length === 0 ? (
            <p className="p-6 text-[12.5px] text-slate-400">No applications match this view.</p>
          ) : (
            <ul className="divide-y divide-white/10">
              {filtered.map((row) => (
                <li key={row.id}>
                  <button
                    type="button"
                    onClick={() => open(row)}
                    className={`flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/[0.04] ${
                      selectedId === row.id ? 'bg-white/[0.06]' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-white">{row.student_name}</p>
                      <p className="mt-0.5 text-[11px] text-white/45">
                        {row.reference} · {row.class_applying} · {row.parent_phone}
                      </p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.12em] ${STATUS_STYLES[row.status]}`}>
                      {row.status === 'Pending Verification' ? 'Pending' : row.status}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {selected && (
          <div className="xl:sticky xl:top-6 xl:self-start">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-academic-200">
                    Review application
                  </p>
                  <h3 className="mt-1 text-[15px] font-semibold text-white">{selected.student_name}</h3>
                  <p className="font-mono text-[11px] text-white/45">{selected.reference}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Close application"
                  className="text-white/45 hover:text-white"
                >
                  <X size={17} />
                </button>
              </div>

              {selected.status === 'Approved' && (
                <div className="mt-4 rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-3 text-[11.5px] leading-relaxed text-emerald-200">
                  Approved. Admission number: <strong className="font-mono">{selected.admission_no}</strong>.
                  Portal credentials were shown when the application was approved.
                </div>
              )}

              {credentials && (
                <div className="mt-4 rounded-xl border border-academic-300/30 bg-academic/10 p-4">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-academic-200">
                    <ShieldCheck size={13} /> Portal account created
                  </p>
                  <dl className="mt-3 space-y-2 text-[11.5px]">
                    {[
                      ['Admission number', credentials.admissionNo],
                      ['Portal email', credentials.portalEmail],
                      ['Temporary password', credentials.tempPassword],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <dt className="text-white/45">{label}</dt>
                        <dd className="break-all font-mono font-semibold text-white">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-3 text-[10.5px] leading-relaxed text-white/55">
                    Give these details to the student or guardian. The password is only shown now;
                    if it is lost, reset it from Supabase Auth.
                  </p>
                  <button type="button" onClick={copyCredentials} className="btn-outline mt-3 w-full !px-3 !py-2 !text-[11.5px]">
                    {copied ? <Check size={13} /> : <ClipboardCopy size={13} />}
                    {copied ? 'Copied' : 'Copy credentials'}
                  </button>
                </div>
              )}

              <div className="mt-5 space-y-3">
                <label className="block">
                  <span className="field-label">Student name</span>
                  <input name="student_name" value={form.student_name} onChange={update} className="field" />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="field-label">Date of birth</span>
                    <input type="date" name="dob" value={form.dob} onChange={update} className="field" />
                  </label>
                  <label className="block">
                    <span className="field-label">Gender</span>
                    <select name="gender" value={form.gender} onChange={update} className="field">
                      <option value="">—</option>
                      <option>Male</option>
                      <option>Female</option>
                    </select>
                  </label>
                </div>
                <label className="block">
                  <span className="field-label">Class applying for</span>
                  <select name="class_applying" value={form.class_applying} onChange={update} className="field">
                    {ADMISSION_CLASSES.map((name) => <option key={name}>{name}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="field-label">Parent / guardian</span>
                  <input name="parent_name" value={form.parent_name} onChange={update} className="field" />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="field-label">Parent phone</span>
                    <input name="parent_phone" value={form.parent_phone} onChange={update} className="field" />
                  </label>
                  <label className="block">
                    <span className="field-label">Email</span>
                    <input name="email" type="email" value={form.email} onChange={update} className="field" />
                  </label>
                </div>
                <label className="block">
                  <span className="field-label">Address</span>
                  <textarea name="address" rows={2} value={form.address} onChange={update} className="field resize-none" />
                </label>
                <label className="block">
                  <span className="field-label">Previous school</span>
                  <input name="previous_school" value={form.previous_school} onChange={update} className="field" />
                </label>
                <label className="block">
                  <span className="field-label">Internal notes</span>
                  <textarea name="notes" rows={2} value={form.notes} onChange={update} className="field resize-none" />
                </label>

                {selected.status !== 'Approved' && (
                  <label className="block">
                    <span className="field-label">Status</span>
                    <select name="status" value={form.status} onChange={update} className="field">
                      <option>Pending Verification</option>
                      <option>Verified</option>
                      <option>Rejected</option>
                    </select>
                  </label>
                )}

                <button type="button" onClick={save} disabled={saving} className="btn-outline w-full !px-4 !py-2.5 !text-[12px] disabled:opacity-60">
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                  {saving ? 'Saving…' : 'Save details'}
                </button>
              </div>

              {selected.status !== 'Approved' && selected.status !== 'Rejected' && (
                <div className="mt-5 border-t border-white/10 pt-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/45">
                    Approve & onboard
                  </p>
                  <label className="mt-2 block">
                    <span className="field-label">Portal password (optional)</span>
                    <input
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Leave blank to generate one"
                      className="field"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={approve}
                    disabled={approving}
                    className="btn-primary mt-3 w-full !px-4 !py-2.5 !text-[12px] disabled:opacity-60"
                  >
                    {approving ? <Loader2 size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
                    {approving ? 'Approving…' : 'Approve application'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
