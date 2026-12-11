import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  ChevronRight,
  Eye,
  FileText,
  Loader2,
  RefreshCw,
  Search,
  UserRound,
  X,
} from 'lucide-react'
import ReportSheet from '../ReportSheet'
import { fetchStudentResults, listStudents } from '../../lib/schoolApi'
import { ADMISSION_CLASSES } from '../../data/site'

export default function StudentsPanel() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('All')
  const [selected, setSelected] = useState(null)
  const [results, setResults] = useState([])
  const [resultsLoading, setResultsLoading] = useState(false)
  const [viewing, setViewing] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      setStudents(await listStudents())
      setError('')
    } catch (loadError) {
      setError(loadError.message || 'Could not load students.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const open = async (student) => {
    setSelected(student)
    setViewing(null)
    setResults([])
    setResultsLoading(true)
    try {
      setResults(await fetchStudentResults(student.id))
    } catch (loadError) {
      setError(loadError.message || 'Could not load this student’s results.')
    } finally {
      setResultsLoading(false)
    }
  }

  const close = () => {
    setSelected(null)
    setViewing(null)
    setResults([])
  }

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return students.filter((row) => {
      const matchesClass = classFilter === 'All' || row.class_id === classFilter
      const matchesSearch =
        !term ||
        row.full_name?.toLowerCase().includes(term) ||
        row.admission_no?.toLowerCase().includes(term) ||
        row.guardian_name?.toLowerCase().includes(term) ||
        row.guardian_phone?.includes(term)
      return matchesClass && matchesSearch
    })
  }, [students, search, classFilter])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl text-white">Students</h2>
          <p className="mt-1 text-[12.5px] text-slate-400">
            Every admitted student, their contact details and published or draft results.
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

      <div className="grid gap-4 sm:grid-cols-[1fr_170px]">
        <label className="relative block">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, admission number or guardian"
            className="field pl-10"
          />
        </label>
        <select value={classFilter} onChange={(event) => setClassFilter(event.target.value)} className="field">
          <option value="All">All classes</option>
          {ADMISSION_CLASSES.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </div>

      <div className={`grid gap-5 ${selected ? 'xl:grid-cols-[1fr_420px]' : ''}`}>
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
          {loading ? (
            <div className="flex items-center gap-2 p-6 text-[13px] text-white/55">
              <Loader2 size={16} className="animate-spin" /> Loading students…
            </div>
          ) : filtered.length === 0 ? (
            <p className="p-6 text-[12.5px] text-slate-400">
              No students yet. Approved applications create student records automatically.
            </p>
          ) : (
            <ul className="divide-y divide-white/10">
              {filtered.map((student) => (
                <li key={student.id}>
                  <button
                    type="button"
                    onClick={() => open(student)}
                    className={`flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/[0.04] ${
                      selected?.id === student.id ? 'bg-white/[0.06]' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-white">{student.full_name}</p>
                      <p className="mt-0.5 text-[11px] text-white/45">
                        {student.admission_no} · {student.class_id} · {student.status}
                      </p>
                    </div>
                    <ChevronRight size={15} className="shrink-0 text-white/35" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {selected && (
          <div className="space-y-4 xl:sticky xl:top-6 xl:self-start">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-academic-200">
                    Student record
                  </p>
                  <h3 className="mt-1 text-[15px] font-semibold text-white">{selected.full_name}</h3>
                  <p className="font-mono text-[11px] text-white/45">{selected.admission_no}</p>
                </div>
                <button type="button" onClick={close} aria-label="Close student" className="text-white/45 hover:text-white">
                  <X size={17} />
                </button>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-[11.5px]">
                {[
                  ['Class', selected.class_id],
                  ['Gender', selected.gender || '—'],
                  ['Status', selected.status],
                  ['Email', selected.email || '—'],
                  ['Guardian', selected.guardian_name || '—'],
                  ['Guardian phone', selected.guardian_phone || '—'],
                ].map(([label, value]) => (
                  <div key={label} className="min-w-0">
                    <dt className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/40">{label}</dt>
                    <dd className="mt-0.5 break-words text-white/80">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <h3 className="flex items-center gap-2 text-[13px] font-semibold text-white">
                <FileText size={15} className="text-academic-200" /> Results
              </h3>
              {resultsLoading ? (
                <p className="mt-3 flex items-center gap-2 text-[12px] text-white/50">
                  <Loader2 size={13} className="animate-spin" /> Loading…
                </p>
              ) : results.length === 0 ? (
                <p className="mt-3 text-[12px] text-slate-400">No results recorded for this student.</p>
              ) : (
                <ul className="mt-3 divide-y divide-white/10">
                  {results.map((result) => (
                    <li key={result.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <div className="min-w-0">
                        <p className="text-[12px] font-semibold text-white">
                          {result.session} · {result.term}
                        </p>
                        <p className="text-[10.5px] text-white/45">
                          Avg {result.average ?? '—'}% · {result.published ? 'Published' : 'Draft'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setViewing(result)}
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-semibold text-white/70 hover:text-white"
                      >
                        <Eye size={11} /> View
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {viewing && (
              <div className="scroll-mt-24">
                <ReportSheet
                  student={{
                    fullName: selected.full_name,
                    admissionNo: selected.admission_no,
                    classId: selected.class_id,
                    gender: selected.gender,
                  }}
                  result={viewing}
                />
                <button
                  type="button"
                  onClick={() => setViewing(null)}
                  className="mt-2 text-[11.5px] font-semibold text-white/55 hover:text-white"
                >
                  Close report
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {!selected && (
        <p className="flex items-center gap-2 text-[11.5px] text-white/35">
          <UserRound size={13} /> Select a student to see their details and results.
        </p>
      )}
    </div>
  )
}
