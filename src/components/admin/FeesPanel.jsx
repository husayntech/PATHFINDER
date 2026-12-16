import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, CreditCard, Loader2, Plus, Trash2, Wallet } from 'lucide-react'
import { CLASSES, classById } from '../../data/classes'
import { currentSession, sessionOptions, TERMS } from '../../lib/grades'
import {
  addFeeItem,
  deleteFeeItem,
  listFeeItems,
  listFeePayments,
} from '../../lib/schoolApi'

const money = (value) =>
  `₦${Number(value || 0).toLocaleString('en-NG', { maximumFractionDigits: 2 })}`

const emptyForm = () => ({
  title: '',
  class_slug: CLASSES[0].id,
  session: currentSession(),
  term: TERMS[0],
  amount: '',
  due_date: '',
  description: '',
})

export default function FeesPanel() {
  const [fees, setFees] = useState([])
  const [payments, setPayments] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const [feeRows, paymentRows] = await Promise.all([listFeeItems(), listFeePayments()])
      setFees(feeRows)
      setPayments(paymentRows)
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

  const submit = async (event) => {
    event.preventDefault()
    if (!form.title.trim() || !form.session.trim() || !form.amount) {
      setError('Fee title, session and amount are required.')
      return
    }
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const saved = await addFeeItem({
        title: form.title.trim(),
        class_slug: form.class_slug,
        session: form.session.trim(),
        term: form.term,
        amount: Number(form.amount),
        due_date: form.due_date || null,
        description: form.description.trim() || null,
      })
      setFees((current) => [...current.filter((row) => row.id !== saved.id), saved])
      setNotice(`${saved.title} published for ${classById(saved.class_slug)?.name ?? saved.class_slug}.`)
      setForm(emptyForm())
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
      setNotice('Fee removed.')
    } catch (deleteError) {
      setError(deleteError.message || 'Could not remove this fee.')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl text-white">Fees</h2>
        <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-slate-400">
          Publish tuition and other fees per class, session and term. Students see them in the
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
        <h3 className="text-[15px] font-semibold text-white">New fee</h3>
        <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="field-label">Fee title</span>
            <input value={form.title} onChange={(event) => update('title', event.target.value)} placeholder="Sulyman Abdurrafiu" className="field" />
          </label>
          <label className="block">
            <span className="field-label">Class</span>
            <select value={form.class_slug} onChange={(event) => update('class_slug', event.target.value)} className="field">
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
              placeholder="08103300529"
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
              placeholder="Sulyman Abdurrafiu"
              className="field"
            />
          </label>
          <button type="submit" disabled={saving} className="btn-primary self-end !px-5 !py-2.5 !text-[12px] disabled:opacity-60">
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
            {saving ? 'Saving…' : 'Publish fee'}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h3 className="flex items-center gap-2 text-[15px] font-semibold text-white">
          <Wallet size={16} className="text-academic-200" /> Published fees
          <span className="text-[11px] font-normal text-white/45">({fees.length})</span>
        </h3>
        {loading ? (
          <p className="mt-4 flex items-center gap-2 text-[12.5px] text-white/50">
            <Loader2 size={14} className="animate-spin" /> Loading…
          </p>
        ) : fees.length === 0 ? (
          <p className="mt-4 text-[12.5px] text-slate-400">No fees published yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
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
                  <tr key={fee.id} className="border-b border-white/5">
                    <td className="py-3 pr-3">
                      <p className="font-medium text-white">{fee.title}</p>
                      {fee.due_date && <p className="text-[10px] text-white/40">Due {fee.due_date}</p>}
                    </td>
                    <td className="px-3 py-3 text-white/65">{classById(fee.class_slug)?.name ?? fee.class_slug}</td>
                    <td className="px-3 py-3 text-white/65">{fee.session} · {fee.term}</td>
                    <td className="px-3 py-3 font-semibold text-white">{money(fee.amount)}</td>
                    <td className="px-3 py-3 text-right">
                      <button type="button" onClick={() => remove(fee)} aria-label={`Remove ${fee.title}`} className="text-white/35 hover:text-rose-300">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
