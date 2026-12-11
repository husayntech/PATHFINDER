import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, CheckCircle2, ClipboardCheck, Clock, Loader2, XCircle } from 'lucide-react'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import usePageMeta from '../hooks/usePageMeta'
import { lookupApplication } from '../lib/schoolApi'

const STATUS_META = {
  'Pending Verification': {
    label: 'Pending',
    tone: 'border-amber-300/30 bg-amber-400/10 text-amber-200',
    icon: Clock,
    text: 'The application has been received and is waiting to be verified by the admissions office.',
  },
  Verified: {
    label: 'Verified',
    tone: 'border-sky-300/30 bg-sky-400/10 text-sky-200',
    icon: ClipboardCheck,
    text: 'The application details have been checked. The admissions office is reviewing it for a decision.',
  },
  Approved: {
    label: 'Approved',
    tone: 'border-emerald-300/30 bg-emerald-400/10 text-emerald-200',
    icon: CheckCircle2,
    text: 'The application has been approved. Use the admission number below to sign in to the student portal.',
  },
  Rejected: {
    label: 'Rejected',
    tone: 'border-rose-300/30 bg-rose-400/10 text-rose-200',
    icon: XCircle,
    text: 'This application was not successful. Please contact the admissions office for guidance.',
  },
}

export default function ApplicationStatus() {
  usePageMeta(
    'Application Status',
    'Check the status of a Pathfinders Islamic Model Schools admission application using the application reference number.'
  )

  const [reference, setReference] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [application, setApplication] = useState(null)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setApplication(null)
    if (reference.trim().length < 6) {
      setError('Enter the full application reference, e.g. PIC-2026-AB12CD.')
      return
    }
    setLoading(true)
    try {
      const data = await lookupApplication(reference)
      if (!data) {
        setError('No application matches that reference number. Check it and try again.')
        return
      }
      setApplication(data)
    } catch (lookupError) {
      setError(lookupError.message || 'Could not check the application. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const meta = application ? STATUS_META[application.status] ?? STATUS_META['Pending Verification'] : null
  const StatusIcon = meta?.icon

  return (
    <>
      <PageHero
        breadcrumb="Admissions"
        eyebrow="Application Tracking"
        title="Check Application Status"
        text="Enter the application reference number you received after submitting the online form to see the current stage of the application."
      />

      <section className="section bg-royal-800">
        <div className="container-x">
          <Reveal className="mx-auto max-w-2xl">
            <form
              onSubmit={submit}
              className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-card sm:p-8"
            >
              <label className="block">
                <span className="field-label">Application reference number</span>
                <input
                  value={reference}
                  onChange={(event) => setReference(event.target.value)}
                  placeholder="PIC-2026-AB12CD"
                  autoComplete="off"
                  className="field font-mono tracking-[0.06em]"
                />
              </label>

              {error && (
                <p role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3.5 text-[12.5px] leading-relaxed text-rose-200">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  {error}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <button type="submit" disabled={loading} className="btn-primary disabled:opacity-60">
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <ClipboardCheck size={16} />}
                  {loading ? 'Checking…' : 'Check status'}
                </button>
                <Link to="/apply" className="text-[12.5px] font-semibold text-academic-200 hover:text-white">
                  Submit a new application →
                </Link>
              </div>
            </form>

            {application && (
              <div className="mt-7 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] shadow-card">
                <div className={`flex items-start gap-4 border-b border-white/10 p-6 ${meta.tone}`}>
                  <StatusIcon size={26} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] opacity-80">
                      Application status
                    </p>
                    <h2 className="mt-1 text-xl text-white">{meta.label}</h2>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/70">{meta.text}</p>
                  </div>
                </div>

                <dl className="grid gap-x-8 gap-y-4 p-6 sm:grid-cols-2">
                  {[
                    ['Reference', application.reference],
                    ['Student', application.studentName],
                    ['Class applying for', application.classApplying],
                    ['Submitted', new Date(application.submittedAt).toLocaleDateString('en-GB')],
                    ...(application.admissionNo
                      ? [['Admission number', application.admissionNo]]
                      : []),
                  ].map(([label, value]) => (
                    <div key={label} className="border-b border-white/10 pb-3">
                      <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                        {label}
                      </dt>
                      <dd className="mt-1 break-words text-[13.5px] font-medium text-white">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>

                {meta.label === 'Approved' && (
                  <div className="border-t border-white/10 p-6">
                    <Link to="/portal" className="btn-primary !px-5 !py-2.5 !text-[12px]">
                      Go to student portal
                    </Link>
                  </div>
                )}
              </div>
            )}
          </Reveal>
        </div>
      </section>
    </>
  )
}
