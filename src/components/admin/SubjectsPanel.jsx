import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react'
import { CLASSES } from '../../data/classes'
import { listClassSubjects, saveClassSubjectsDetailed } from '../../lib/schoolApi'

let rowCounter = 0
const nextKey = () => `subject-row-${(rowCounter += 1)}`

const normalizeRow = (row) => ({
  subject: String(row?.subject ?? '').trim(),
  textbook: String(row?.textbook ?? ''),
  price: row?.price === null || row?.price === undefined ? '' : String(row.price),
})

const toDraftRow = (row) => ({ key: nextKey(), ...normalizeRow(row) })

const signature = (rows) =>
  JSON.stringify(
    rows.map((row) => [row.subject.trim(), row.textbook.trim(), String(row.price ?? '').trim()])
  )

export default function SubjectsPanel() {
  const [saved, setSaved] = useState({})
  const [drafts, setDrafts] = useState({})
  const [classSlug, setClassSlug] = useState(CLASSES[0].id)
  const [addValue, setAddValue] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const rows = await listClassSubjects()
      const bySlug = {}
      for (const row of rows) {
        bySlug[row.class_slug] = [...(bySlug[row.class_slug] ?? []), row]
      }
      const savedMap = {}
      const draftMap = {}
      for (const schoolClass of CLASSES) {
        // Keep the subjects already stored for this class. Only classes with
        // nothing stored fall back to the default class list.
        const list = bySlug[schoolClass.id]?.length
          ? bySlug[schoolClass.id].map(normalizeRow)
          : schoolClass.subjects.map((subject) => ({ subject, textbook: '', price: '' }))
        savedMap[schoolClass.id] = list
        draftMap[schoolClass.id] = list.map(toDraftRow)
      }
      setSaved(savedMap)
      setDrafts(draftMap)
      setError('')
    } catch (loadError) {
      setError(loadError.message || 'Could not load subjects.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const selectedClass = CLASSES.find((item) => item.id === classSlug) ?? CLASSES[0]
  const draft = drafts[classSlug] ?? []
  const savedRows = saved[classSlug] ?? []
  const dirty = signature(draft) !== signature(savedRows)

  const allSubjects = useMemo(() => {
    const set = new Set()
    for (const schoolClass of CLASSES) {
      for (const subject of schoolClass.subjects) set.add(subject)
      for (const row of saved[schoolClass.id] ?? []) {
        if (row.subject) set.add(row.subject)
      }
      for (const row of drafts[schoolClass.id] ?? []) {
        if (row.subject.trim()) set.add(row.subject.trim())
      }
    }
    return [...set].sort((a, b) => a.localeCompare(b))
  }, [saved, drafts])

  const updateDraft = (updater) => {
    setDrafts((current) => ({ ...current, [classSlug]: updater(current[classSlug] ?? []) }))
  }

  const updateRow = (key, field, value) => {
    updateDraft((rows) => rows.map((row) => (row.key === key ? { ...row, [field]: value } : row)))
    setNotice('')
  }

  const moveRow = (from, to) => {
    if (to < 0 || to >= draft.length || from === to) return
    updateDraft((rows) => {
      const next = [...rows]
      const [item] = next.splice(from, 1)
      next.splice(to, 0, item)
      return next
    })
    setNotice('')
  }

  const removeRow = (key) => {
    updateDraft((rows) => rows.filter((row) => row.key !== key))
    setNotice('')
  }

  const addSubject = () => {
    const name = addValue.trim()
    if (!name) {
      setError('Type or choose a subject first.')
      return
    }
    if (draft.some((row) => row.subject.trim().toLowerCase() === name.toLowerCase())) {
      setError(`"${name}" is already in ${selectedClass.name}.`)
      return
    }
    updateDraft((rows) => [...rows, { key: nextKey(), subject: name, textbook: '', price: '' }])
    setAddValue('')
    setError('')
    setNotice('')
  }

  const discard = () => {
    setDrafts((current) => ({
      ...current,
      [classSlug]: (saved[classSlug] ?? []).map(toDraftRow),
    }))
    setError('')
    setNotice('Changes discarded.')
  }

  const save = async () => {
    setError('')
    setNotice('')
    if (!draft.length) {
      setError(`Add at least one subject for ${selectedClass.name}.`)
      return
    }
    const emptyIndex = draft.findIndex((row) => !row.subject.trim())
    if (emptyIndex !== -1) {
      setError(`Subject name at place ${emptyIndex + 1} cannot be empty.`)
      return
    }
    const seen = new Set()
    for (const row of draft) {
      const key = row.subject.trim().toLowerCase()
      if (seen.has(key)) {
        setError(`"${row.subject.trim()}" appears more than once. Remove the duplicate first.`)
        return
      }
      seen.add(key)
    }
    const badPrice = draft.find(
      (row) => row.price !== '' && (!Number.isFinite(Number(row.price)) || Number(row.price) < 0)
    )
    if (badPrice) {
      setError(`Enter a valid price for ${badPrice.subject.trim()}.`)
      return
    }

    const rows = draft.map((row) => ({
      subject: row.subject.trim(),
      textbook: row.textbook.trim(),
      price: row.price === '' ? '' : Number(row.price),
    }))

    setSaving(true)
    try {
      const result = await saveClassSubjectsDetailed(classSlug, rows)
      setSaved((current) => ({ ...current, [classSlug]: draft.map(normalizeRow) }))
      setNotice(
        result.complete
          ? `${selectedClass.name} subjects saved.`
          : `${selectedClass.name} subject names saved. Run supabase/subjects-schema.sql in Supabase to store place, textbook and price.`
      )
    } catch (saveError) {
      setError(saveError.message || 'Could not save these subjects.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl text-white">Subjects</h2>
        <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-slate-400">
          Set the subjects each class is taking. Learners inherit their class list, and the subjects
          appear on their resultsheets automatically.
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

      {loading ? (
        <p className="flex items-center gap-2 text-[12.5px] text-white/50">
          <Loader2 size={14} className="animate-spin" /> Loading subjects…
        </p>
      ) : (
        <>
          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
              <label className="block w-full max-w-xs">
                <span className="field-label">Class</span>
                <select
                  value={classSlug}
                  onChange={(event) => {
                    setClassSlug(event.target.value)
                    setAddValue('')
                    setError('')
                    setNotice('')
                  }}
                  className="field !py-2.5 !text-[12.5px]"
                >
                  {CLASSES.map((schoolClass) => (
                    <option key={schoolClass.id} value={schoolClass.id}>
                      {schoolClass.name}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex items-center gap-2.5 pb-1.5">
                <span className="text-[15px] font-semibold text-white">{selectedClass.name}</span>
                <span className="rounded-full border border-academic/30 bg-academic/10 px-2.5 py-0.5 text-[11px] font-semibold text-academic-200">
                  {draft.length} subject{draft.length === 1 ? '' : 's'}
                </span>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <h3 className="text-[15px] font-semibold text-white">Add a subject</h3>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <input
                list="subject-options"
                value={addValue}
                onChange={(event) => setAddValue(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter') return
                  event.preventDefault()
                  addSubject()
                }}
                placeholder="Type or choose a subject"
                aria-label="Type or choose a subject"
                className="field min-w-[220px] flex-1 !py-2.5 !text-[12.5px]"
              />
              <datalist id="subject-options">
                {allSubjects.map((subject) => (
                  <option key={subject} value={subject} />
                ))}
              </datalist>
              <button
                type="button"
                onClick={addSubject}
                className="btn-primary !px-4 !py-2.5 !text-[12px]"
              >
                <Plus size={14} /> Add subject
              </button>
            </div>
            <p className="mt-2.5 text-[11.5px] leading-relaxed text-slate-400">
              Changes are not stored until Save changes is clicked.
            </p>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[15px] font-semibold text-white">Edit subjects</h3>
              <span className="text-[11px] text-white/45">{selectedClass.name}</span>
            </div>

            {draft.length === 0 ? (
              <p className="mt-4 text-[12.5px] text-slate-400">
                No subjects in {selectedClass.name} yet. Add one above.
              </p>
            ) : (
              <>
                <div className="mt-4 hidden items-center gap-2 px-1 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/40 sm:grid sm:grid-cols-[136px_minmax(0,1.1fr)_minmax(0,1fr)_132px_36px]">
                  <span>Place</span>
                  <span>Subject</span>
                  <span>Textbook</span>
                  <span>Price</span>
                  <span />
                </div>
                <ul className="mt-1 space-y-2">
                  {draft.map((row, index) => (
                    <li
                      key={row.key}
                      className="grid items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-2.5 sm:grid-cols-[136px_minmax(0,1.1fr)_minmax(0,1fr)_132px_36px]"
                    >
                      <div className="flex items-center gap-1">
                        <select
                          value={index}
                          onChange={(event) => moveRow(index, Number(event.target.value))}
                          aria-label={`Place for ${row.subject.trim() || 'subject'}`}
                          className="field !w-14 !px-2 !py-1.5 !text-[12px]"
                        >
                          {draft.map((_, placeIndex) => (
                            <option key={placeIndex} value={placeIndex}>
                              {placeIndex + 1}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => moveRow(index, index - 1)}
                          disabled={index === 0}
                          aria-label={`Move ${row.subject.trim() || 'subject'} up`}
                          className="rounded-lg border border-white/10 p-1.5 text-white/60 hover:bg-white/10 hover:text-white disabled:opacity-30"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveRow(index, index + 1)}
                          disabled={index === draft.length - 1}
                          aria-label={`Move ${row.subject.trim() || 'subject'} down`}
                          className="rounded-lg border border-white/10 p-1.5 text-white/60 hover:bg-white/10 hover:text-white disabled:opacity-30"
                        >
                          <ArrowDown size={13} />
                        </button>
                      </div>
                      <input
                        value={row.subject}
                        onChange={(event) => updateRow(row.key, 'subject', event.target.value)}
                        placeholder="Subject name"
                        aria-label={`Subject at place ${index + 1}`}
                        className="field !px-3 !py-2 !text-[12px]"
                      />
                      <input
                        value={row.textbook}
                        onChange={(event) => updateRow(row.key, 'textbook', event.target.value)}
                        placeholder="Textbook used for this subject"
                        aria-label={`Textbook for ${row.subject.trim() || 'subject'}`}
                        className="field !px-3 !py-2 !text-[12px]"
                      />
                      <div className="relative">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[12px] text-white/45">
                          ₦
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          inputMode="decimal"
                          value={row.price}
                          onChange={(event) => updateRow(row.key, 'price', event.target.value)}
                          placeholder="0.00"
                          aria-label={`Price for ${row.subject.trim() || 'subject'}`}
                          className="field !px-3 !py-2 !pl-7 !text-[12px]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeRow(row.key)}
                        aria-label={`Remove ${row.subject.trim() || 'subject'} from ${selectedClass.name}`}
                        className="justify-self-start text-white/35 hover:text-rose-300 sm:justify-self-center"
                      >
                        <Trash2 size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={discard}
                disabled={saving || !dirty}
                className="btn-outline !px-4 !py-2.5 !text-[12px] disabled:opacity-60"
              >
                <RotateCcw size={14} /> Discard
              </button>
              <button
                type="button"
                onClick={save}
                disabled={saving || !dirty}
                className="btn-primary !px-5 !py-2.5 !text-[12px] disabled:opacity-60"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                {saving ? 'Saving…' : 'Save changes'}
              </button>
              {dirty && (
                <span className="text-[11.5px] text-amber-200/90">Unsaved changes</span>
              )}
            </div>
            <p className="mt-3 text-[11.5px] leading-relaxed text-slate-400">
              Reordering controls the resultsheet print order. Removing a subject removes its scores
              for that class. Learner-specific extra subjects are still supported.
            </p>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <h3 className="text-[15px] font-semibold text-white">Subjects by class</h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] font-bold uppercase tracking-[0.14em] text-white/40">
                    <th className="pb-2.5 pr-3 font-bold">Class</th>
                    <th className="pb-2.5 pr-3 font-bold">Assigned subjects</th>
                    <th className="pb-2.5 text-right font-bold">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {CLASSES.map((schoolClass) => {
                    const list = (saved[schoolClass.id] ?? []).map((row) => row.subject)
                    return (
                      <tr key={schoolClass.id} className="align-top">
                        <td className="py-3 pr-3 text-[12.5px] font-semibold text-white">
                          {schoolClass.name}
                        </td>
                        <td className="py-3 pr-3 text-[11.5px] leading-relaxed text-white/65">
                          {list.length ? list.join(', ') : 'No subjects yet'}
                        </td>
                        <td className="py-3 text-right text-[12px] text-academic-200">
                          <span className="rounded-full border border-academic/30 bg-academic/10 px-2 py-0.5 font-semibold">
                            {list.length}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
