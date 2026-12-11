import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, FileSearch, Loader2, Search } from 'lucide-react'
import PageHero from '../components/PageHero'
import ReportSheet from '../components/ReportSheet'
import Reveal from '../components/Reveal'
import usePageMeta from '../hooks/usePageMeta'
import { lookupResult } from '../lib/schoolApi'
import { TERMS, sessionOptions } from '../lib/grades'

export default function Results() {
  usePageMeta(
    'Check Term Results',
    'Look up Pathfinders Islamic Model Schools term results with a student admission number and print an official report sheet.'
  )

  const sessions = sessionOptions()
  const [admissionNo, setAdmissionNo] = useState('')
  const [session, setSession] = useState('')
  const [term, setTerm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [data, setData] = useState(null)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setData(null)
    if (!admissionNo.trim()) {
      setError('Enter the student’s admission number.')
      return
    }
    setLoading(true)
    try {
      const result = await lookupResult(admissionNo, session, term)
      if (!result) {
        setError(
          'No published result matches that admission number and term. Check the number, or contact the school office if the result should be available.'
        )
        return
      }
      setData(result)
    } catch (lookupError) {
      setError(lookupError.message || 'Could not check the result. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <PageHero
        breadcrumb="Results"
        eyebrow="Public Result Portal"
        title="Term Results & Report Sheet"
        text="Check a student’s published term result with the admission number. No login is required. Results are published by the school after they are approved."
      />

      <section className="section bg-royal-800">
        <div className="container-x">
          <Reveal className="mx-auto max-w-4xl">
            <form
              onSubmit={submit}
              className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-card sm:p-8"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-academic/15 text-academic-200">
                  <FileSearch size={20} />
                </span>
                <div>
                  <h2 className="text-[1.2rem] text-white">Look up a result</h2>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-slate-400">
                    Session and term are optional — leave them blank to see the most recent
                    published result.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <label className="block lg:col-span-2">
                  <span className="field-label">Admission number</span>
                  <input
                    value={admissionNo}
                    onChange={(event) => setAdmissionNo(event.target.value)}
                    placeholder="e.g. PIC/2026/001"
                    className="field"
                    autoComplete="off"
                  />
                </label>
                <label className="block">
                  <span className="field-label">Session</span>
                  <select value={session} onChange={(event) => setSession(event.target.value)} className="field">
                    <option value="">Any session</option>
                    {sessions.map((value) => (
                      <option key={value} value={value}>{value}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="field-label">Term</span>
                  <select value={term} onChange={(event) => setTerm(event.target.value)} className="field">
                    <option value="">Any term</option>
                    {TERMS.map((value) => (
                      <option key={value} value={value}>{value}</option>
                    ))}
                  </select>
                </label>
              </div>

              {error && (
                <p role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3.5 text-[12.5px] leading-relaxed text-rose-200">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  {error}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button type="submit" disabled={loading} className="btn-primary disabled:opacity-60">
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
                  {loading ? 'Checking…' : 'Check result'}
                </button>
                <Link to="/portal" className="text-[12.5px] font-semibold text-academic-200 hover:text-white">
                  Student portal →
                </Link>
              </div>
            </form>
          </Reveal>

          {data && (
            <Reveal className="mt-10">
              <ReportSheet student={data.student} result={data.result} />
            </Reveal>
          )}
        </div>
      </section>
    </>
  )
}
