import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2, ChevronDown, CreditCard, ListChecks, Loader2, Pencil, Plus, Trash2, Wallet } from 'lucide-react'
import { CLASSES, classById, findClass } from '../../data/classes'
import { currentSession, sessionOptions, TERMS } from '../../lib/grades'
import {
  addFeeItem,
  deleteFeeItem,
  listFeeItems,
  listFeePayments,
  listStudents,
  updateFeeItem,
} from '../../lib/schoolApi'

const money = (value) =>
  `₦${Number(value || 0).toLocaleString('en-NG', { maximumFractionDigits: 2 })}`

const FEE_TITLES = [
  'Tuition Fee',
  'Development Levy',
  'Books & Stationery',
  'Examination Fee',
  'PTA Levy',
  'Sports Fee',
  'Uniform Fee',
]

const className = (slug) => (slug === 'all' ? 'All classes' : classById(slug)?.name ?? slug)

const classKey = (value) =>
  String(value ?? '').trim() === 'all'
    ? 'all'
    : findClass(value)?.id ?? String(value ?? '').trim().toLowerCase().replace(/\s+/g, '-')

const emptyForm = () => ({
  title: '',
  class_slug: 'all',
  session: currentSession(),
  term: TERMS[0],
  amount: '',
  due_date: '',
  description: '',
})

export default function FeesPanel() {
  const [fees, setFees] = useState([])
  const [payments, setPayments] = useState([])
  const [students, setStudents] = useState([])
  const [statusOpen, setStatusOpen] = useState(true)
  const [statusSession, setStatusSession] = useState(currentSession())
  const [statusClass, setStatusClass] = useState('all')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [open, setOpen] = useState(true)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const [feeRows, paymentRows, studentRows] = await Promise.all([
        listFeeItems(),
        listFeePayments(),
        listStudents(),
      ])
      setFees(feeRows)
      setPayments(paymentRows)
      setStudents(studentRows)
      setError('')
    } catch (loadError) {
      setError(loadError.message || 'Could not load fees.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }))

  const openAdd = () => {
    setEditingId(null)
    setForm(emptyForm())
    setFormOpen(true)
    setOpen(true)
  }

  const openEdit = (fee) => {
    setEditingId(fee.id)
    setForm({
      title: fee.title ?? '',
      class_slug: fee.class_slug ?? 'all',
      session: fee.session ?? currentSession(),
      term: fee.term ?? TERMS[0],
      amount: fee.amount != null ? String(fee.amount) : '',
      due_date: fee.due_date ?? '',
      description: fee.description ?? '',
    })
    setFormOpen(true)
    setOpen(true)
    setError('')
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditingId(null)
    setForm(emptyForm())
  }

  const submit = async (event) => {
    event.preventDefault()
    if (!form.title.trim() || !form.session.trim() || !form.amount) {
      setError('Fee title, session and amount are required.')
      return
    }
    setSaving(true)
    setError('')
    setNotice('')
    const payload = {
      title: form.title.trim(),
      class_slug: form.class_slug,
      session: form.session.trim(),
      term: form.term,
      amount: Number(form.amount),
      due_date: form.due_date || null,
      description: form.description.trim() || null,
    }
    try {
      const saved = editingId
        ? await updateFeeItem(editingId, payload)
        : await addFeeItem(payload)
      setFees((current) => [...current.filter((row) => row.id !== saved.id), saved])
      setNotice(
        editingId
          ? `${saved.title} updated for ${className(saved.class_slug)}.`
          : `${saved.title} published for ${className(saved.class_slug)}.`
      )
      closeForm()
    } catch (saveError) {
      setError(saveError.message || 'Could not save this fee.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (fee) => {
    if (!window.confirm(`Remove ${fee.title}?`)) return
    setError('')
    try {
      await deleteFeeItem(fee.id)
      setFees((current) => current.filter((row) => row.id !== fee.id))
      if (editingId === fee.id) closeForm()
      setNotice('Fee removed.')
    } catch (deleteError) {
      setError(deleteError.message || 'Could not remove this fee.')
    }
  }

  const sessionList = useMemo(() => {
    const found = new Set(fees.map((fee) => fee.session).filter(Boolean))
    found.add(currentSession())
    return [...found].sort().reverse()
  }, [fees])

  const activeSession = sessionList.includes(statusSession) ? statusSession : sessionList[0]

  const termStatus = useMemo(() => {
    const paidByFee = new Map()
    for (const payment of payments) {
      if (payment.status !== 'success') continue
      const key = `${payment.fee_id}|${payment.student_id}`
      paidByFee.set(key, (paidByFee.get(key) ?? 0) + Number(payment.amount || 0))
    }
    const sessionFees = fees.filter((fee) => fee.session === activeSession)
    const terms = TERMS.filter((term) => sessionFees.some((fee) => fee.term === term))
    const rows = students
      .map((student) => {
        const studentClass = classKey(student.class_id)
        const byTerm = {}
        for (const term of terms) {
          const applicable = sessionFees.filter(
            (fee) => fee.term === term && (fee.class_slug === 'all' || classKey(fee.class_slug) === studentClass)
          )
          const billed = applicable.reduce((sum, fee) => sum + Number(fee.amount || 0), 0)
          const paid = applicable.reduce(
            (sum, fee) => sum + Math.min(paidByFee.get(`${fee.id}|${student.id}`) ?? 0, Number(fee.amount || 0)),
            0
          )
          byTerm[term] = { count: applicable.length, billed, paid, balance: Math.max(billed - paid, 0) }
        }
        const totalBilled = terms.reduce((sum, term) => sum + byTerm[term].billed, 0)
        const totalPaid = terms.reduce((sum, term) => sum + byTerm[term].paid, 0)
        const activeTerms = terms.filter((term) => byTerm[term].count > 0)
        return {
          student,
          byTerm,
          activeTerms,
          totalBilled,
          balance: Math.max(totalBilled - totalPaid, 0),
          complete: activeTerms.length > 0 && activeTerms.every((term) => byTerm[term].balance <= 0),
          hasFees: activeTerms.length > 0,
        }
      })
      .filter((row) => row.hasFees)
      .filter((row) => statusClass === 'all' || classKey(row.student.class_id) === statusClass)
      .sort((a, b) =>
        classKey(a.student.class_id).localeCompare(classKey(b.student.class_id)) ||
        String(a.student.full_name ?? '').localeCompare(String(b.student.full_name ?? ''))
      )
    const summaries = terms.map((term) => {
      const withFees = rows.filter((row) => row.byTerm[term].count > 0)
      const billed = withFees.reduce((sum, row) => sum + row.byTerm[term].billed, 0)
      const paid = withFees.reduce((sum, row) => sum + row.byTerm[term].paid, 0)
      return {
        term,
        billed,
        paid,
        balance: Math.max(billed - paid, 0),
        completed: withFees.filter((row) => row.byTerm[term].balance <= 0).length,
        total: withFees.length,
      }
    })
    return { terms, rows, summaries }
  }, [activeSession, fees, payments, students, statusClass])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl text-white">Fees</h2>
        <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-slate-400">
          Publish fees for one class or all classes, per session and term. Students see them in the
          student portal and can pay by card when Paystack is configured.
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            className="flex items-center gap-2 text-left text-[15px] font-semibold text-white"
          >
            <Wallet size={16} className="text-academic-200" />
            Fees
            <span className="text-[11px] font-normal text-white/45">({fees.length})</span>
            <ChevronDown size={16} className={`text-white/50 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => (formOpen && !editingId ? closeForm() : openAdd())}
            className="btn-primary !px-4 !py-2 !text-[11.5px]"
          >
            {formOpen && !editingId ? 'Close form' : <><Plus size={14} /> Add fee</>}
          </button>
        </div>

        {open && (
          <>
            {formOpen && (
              <form onSubmit={submit} className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-academic-200">
                  {editingId ? 'Edit fee' : 'New fee'}
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <label className="block sm:col-span-2">
                    <span className="field-label">Fee title</span>
                    <input
                      list="fee-titles"
                      value={form.title}
                      onChange={(event) => update('title', event.target.value)}
                      placeholder="Tuition Fee"
                      className="field"
                    />
                    <datalist id="fee-titles">
                      {FEE_TITLES.map((value) => <option key={value} value={value} />)}
                    </datalist>
                  </label>
                  <label className="block">
                    <span className="field-label">Class</span>
                    <select value={form.class_slug} onChange={(event) => update('class_slug', event.target.value)} className="field">
                      <option value="all">All classes</option>
                      {CLASSES.map((schoolClass) => (
                        <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="field-label">Session</span>
                    <input
                      list="fee-sessions"
                      value={form.session}
                      onChange={(event) => update('session', event.target.value)}
                      placeholder="2026/2027"
                      className="field"
                    />
                    <datalist id="fee-sessions">
                      {sessionOptions().map((value) => <option key={value} value={value} />)}
                    </datalist>
                  </label>
                  <label className="block">
                    <span className="field-label">Term</span>
                    <select value={form.term} onChange={(event) => update('term', event.target.value)} className="field">
                      {TERMS.map((value) => <option key={value}>{value}</option>)}
                    </select>
                  </label>
                  <label className="block">
                    <span className="field-label">Amount (₦)</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.amount}
                      onChange={(event) => update('amount', event.target.value)}
                      placeholder="45000"
                      className="field"
                    />
                  </label>
                  <label className="block">
                    <span className="field-label">Due date</span>
                    <input type="date" value={form.due_date} onChange={(event) => update('due_date', event.target.value)} className="field" />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="field-label">Description (optional)</span>
                    <input
                      value={form.description}
                      onChange={(event) => update('description', event.target.value)}
                      placeholder="Optional note about this fee"
                      className="field"
                    />
                  </label>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="submit" disabled={saving} className="btn-primary !px-5 !py-2.5 !text-[12px] disabled:opacity-60">
                    {saving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                    {saving ? 'Saving…' : editingId ? 'Update fee' : 'Publish fee'}
                  </button>
                  <button type="button" onClick={closeForm} className="btn-outline !px-4 !py-2.5 !text-[12px]">
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="mt-4">
              {loading ? (
                <p className="flex items-center gap-2 text-[12.5px] text-white/50">
                  <Loader2 size={14} className="animate-spin" /> Loading…
                </p>
              ) : fees.length === 0 ? (
                <p className="text-[12.5px] text-slate-400">No fees published yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] border-collapse text-[12px]">
                    <thead>
                      <tr className="border-b border-white/10 text-left text-[9.5px] uppercase tracking-[0.12em] text-white/45">
                        <th className="py-2 pr-3 font-semibold">Fee</th>
                        <th className="px-3 py-2 font-semibold">Class</th>
                        <th className="px-3 py-2 font-semibold">Session / Term</th>
                        <th className="px-3 py-2 font-semibold">Amount</th>
                        <th className="px-3 py-2" />
                      </tr>
                    </thead>
                    <tbody>
                      {fees.map((fee) => (
                        <tr key={fee.id} className={`border-b border-white/5 ${editingId === fee.id ? 'bg-academic/10' : ''}`}>
                          <td className="py-3 pr-3">
                            <p className="font-medium text-white">{fee.title}</p>
                            {fee.due_date && <p className="text-[10px] text-white/40">Due {fee.due_date}</p>}
                          </td>
                          <td className="px-3 py-3 text-white/65">{className(fee.class_slug)}</td>
                          <td className="px-3 py-3 text-white/65">{fee.session} · {fee.term}</td>
                          <td className="px-3 py-3 font-semibold text-white">{money(fee.amount)}</td>
                          <td className="px-3 py-3">
                            <div className="flex items-center justify-end gap-3">
                              <button
                                type="button"
                                onClick={() => openEdit(fee)}
                                aria-label={`Edit ${fee.title}`}
                                className="text-white/45 hover:text-academic-200"
                              >
                                <Pencil size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => remove(fee)}
                                aria-label={`Remove ${fee.title}`}
                                className="text-white/35 hover:text-rose-300"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <button
          type="button"
          onClick={() => setStatusOpen((value) => !value)}
          aria-expanded={statusOpen}
          className="flex items-center gap-2 text-left text-[15px] font-semibold text-white"
        >
          <ListChecks size={16} className="text-academic-200" /> Fee status by term
          <ChevronDown size={16} className={`text-white/50 transition-transform ${statusOpen ? 'rotate-180' : ''}`} />
        </button>
        {statusOpen && (
          <>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 sm:max-w-md">
              <label className="block">
                <span className="field-label">Session</span>
                <select value={activeSession} onChange={(event) => setStatusSession(event.target.value)} className="field">
                  {sessionList.map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="field-label">Class</span>
                <select value={statusClass} onChange={(event) => setStatusClass(event.target.value)} className="field">
                  <option value="all">All classes</option>
                  {CLASSES.map((schoolClass) => (
                    <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name}</option>
                  ))}
                </select>
              </label>
            </div>

            {loading ? (
              <p className="mt-4 flex items-center gap-2 text-[12.5px] text-white/50">
                <Loader2 size={14} className="animate-spin" /> Loading…
              </p>
            ) : termStatus.terms.length === 0 ? (
              <p className="mt-4 text-[12.5px] text-slate-400">No fees published for {activeSession} yet.</p>
            ) : (
              <>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {termStatus.summaries.map((summary) => (
                    <div key={summary.term} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-academic-200">{summary.term}</p>
                      <p className="mt-1 text-[12.5px] text-white/65">
                        Paid {money(summary.paid)} of {money(summary.billed)}
                      </p>
                      <p className="mt-1 text-[12.5px] font-semibold text-white">
                        {summary.balance > 0 ? `${money(summary.balance)} left` : 'All paid'}
                      </p>
                      <p className="mt-1 text-[10.5px] text-white/45">
                        {summary.completed} of {summary.total} students completed
                      </p>
                    </div>
                  ))}
                </div>

                {termStatus.rows.length === 0 ? (
                  <p className="mt-4 text-[12.5px] text-slate-400">No students have fees for this class yet.</p>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[760px] border-collapse text-[12px]">
                      <thead>
                        <tr className="border-b border-white/10 text-left text-[9.5px] uppercase tracking-[0.12em] text-white/45">
                          <th className="py-2 pr-3 font-semibold">Student</th>
                          <th className="px-3 py-2 font-semibold">Class</th>
                          {termStatus.terms.map((term) => (
                            <th key={term} className="px-3 py-2 font-semibold">{term}</th>
                          ))}
                          <th className="px-3 py-2 font-semibold">All terms</th>
                        </tr>
                      </thead>
                      <tbody>
                        {termStatus.rows.map((row) => (
                          <tr key={row.student.id} className="border-b border-white/5">
                            <td className="py-3 pr-3">
                              <p className="font-medium text-white">{row.student.full_name}</p>
                              <p className="text-[10px] text-white/40">{row.student.admission_no}</p>
                            </td>
                            <td className="px-3 py-3 text-white/65">{classById(classKey(row.student.class_id))?.name ?? row.student.class_id}</td>
                            {termStatus.terms.map((term) => {
                              const cell = row.byTerm[term]
                              if (cell.count === 0) {
                                return <td key={term} className="px-3 py-3 text-white/30">—</td>
                              }
                              return (
                                <td key={term} className="px-3 py-3">
                                  <span className={`rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] ${
                                    cell.balance <= 0 ? 'bg-emerald-400/15 text-emerald-200' : 'bg-amber-400/15 text-amber-200'
                                  }`}>
                                    {cell.balance <= 0 ? 'Paid' : `${money(cell.balance)} left`}
                                  </span>
                                </td>
                              )
                            })}
                            <td className="px-3 py-3">
                              <span className={`rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] ${
                                row.complete ? 'bg-emerald-400/15 text-emerald-200' : 'bg-rose-400/15 text-rose-200'
                              }`}>
                                {row.complete ? 'Complete' : `${money(row.balance)} left`}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h3 className="flex items-center gap-2 text-[15px] font-semibold text-white">
          <CreditCard size={16} className="text-academic-200" /> Payments
          <span className="text-[11px] font-normal text-white/45">({payments.length})</span>
        </h3>
        {payments.length === 0 ? (
          <p className="mt-4 text-[12.5px] text-slate-400">No payments recorded yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-white/10">
            {payments.map((payment) => (
              <li key={payment.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <p className="text-[12.5px] font-medium text-white">
                    {payment.students?.full_name ?? 'Student'} · {payment.fee_items?.title ?? 'Fee'}
                  </p>
                  <p className="text-[10.5px] text-white/40">
                    {payment.students?.admission_no} · {payment.method} · {payment.reference}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[12.5px] font-semibold text-white">{money(payment.amount)}</p>
                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-emerald-200">{payment.status}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
