import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Info,
  MessageCircle,
  Phone,
  Printer,
} from 'lucide-react'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import usePageMeta from '../hooks/usePageMeta'
import { submitSchoolApplication } from '../lib/schoolApi'
import { ADMISSION_CLASSES, ADMISSIONS_PHONE, SCHOOL, whatsappLink } from '../data/site'

const initialForm = {
  studentName: '',
  dob: '',
  gender: '',
  classApplying: '',
  parentName: '',
  parentPhone: '',
  email: '',
  address: '',
  previousSchool: '',
  additionalInfo: '',
  declaration: false,
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(values) {
  const errors = {}
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const phoneDigits = values.parentPhone.replace(/\D/g, '')

  if (values.studentName.trim().length < 3) {
    errors.studentName = 'Please enter the student’s full name.'
  }
  if (!values.dob) {
    errors.dob = 'Please enter the date of birth.'
  } else if (new Date(values.dob) >= today) {
    errors.dob = 'The date of birth must be in the past.'
  }
  if (!values.gender) errors.gender = 'Please select a gender.'
  if (!values.classApplying) errors.classApplying = 'Please select the class being applied for.'
  if (values.parentName.trim().length < 3) {
    errors.parentName = 'Please enter the parent or guardian’s full name.'
  }
  if (!/^(234|0)[789][01]\d{8}$/.test(phoneDigits)) {
    errors.parentPhone = 'Enter a valid Nigerian phone number, e.g. 0802 666 5485.'
  }
  if (!emailPattern.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }
  if (values.address.trim().length < 8) {
    errors.address = 'Please enter the full residential address.'
  }
  if (values.previousSchool.trim().length < 2) {
    errors.previousSchool = 'Enter the previous school, or write “None” if not applicable.'
  }
  if (!values.declaration) {
    errors.declaration = 'Please confirm that the information provided is accurate.'
  }

  return errors
}

function Field({ label, name, error, hint, required = true, children }) {
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label}
        {required ? (
          <span className="ml-1 text-academic-200" aria-hidden="true">*</span>
        ) : (
          <span className="ml-2 text-[10px] font-medium uppercase tracking-wide text-slate-400">
            Optional
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p id={`${name}-error`} role="alert" className="mt-1.5 text-[11.5px] font-medium text-rose-300">
          {error}
        </p>
      ) : hint ? (
        <p id={`${name}-hint`} className="mt-1.5 text-[11.5px] text-slate-400">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

function FormSection({ number, title, description, children }) {
  return (
    <section className="border-b border-white/10 pb-8 last:border-0 last:pb-0">
      <div className="mb-6 flex items-start gap-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-academic/15 font-display text-[13px] font-semibold text-academic-200">
          {number}
        </span>
        <div>
          <h2 className="text-[1.2rem] leading-tight">{title}</h2>
          {description && <p className="mt-1.5 text-[12.5px] text-slate-400">{description}</p>}
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </section>
  )
}

export default function Apply() {
  usePageMeta(
    'Apply for Admission',
    'Complete the online admission application for Pathfinders Islamic Model Schools, Ilorin. Applications are open for JSS 1–3 and SSS 1–2.'
  )

  const [values, setValues] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [result, setResult] = useState(null)
  const [copied, setCopied] = useState(false)
  const summaryRef = useRef(null)

  const today = useMemo(() => new Date().toISOString().split('T')[0], [])
  const errorCount = Object.keys(errors).length

  const update = (event) => {
    const { name, value, type, checked } = event.target
    const nextValue = type === 'checkbox' ? checked : value
    setValues((current) => ({ ...current, [name]: nextValue }))
    setErrors((current) => {
      if (!current[name]) return current
      const next = { ...current }
      delete next[name]
      return next
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitError('')
    const nextErrors = validate(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      requestAnimationFrame(() => {
        document.getElementById('application-errors')?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        })
      })
      return
    }

    setSubmitting(true)
    try {
      const reference = await submitSchoolApplication(values)
      setResult({ reference, values })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      setSubmitError(
        error?.message || 'Something went wrong while submitting. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const copyReference = async () => {
    if (!result) return
    try {
      await navigator.clipboard.writeText(result.reference)
      setCopied(true)
      setTimeout(() => setCopied(false), 2400)
    } catch {
      setCopied(false)
    }
  }

  return (
    <>
      <PageHero
        breadcrumb="Admissions"
        eyebrow="Online Application"
        title="Admission Application"
        text="Complete the details below for admission into JSS 1–3 or SSS 1–2. Fields marked with an asterisk are required."
      >
        <Link
          to="/admissions"
          className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-white/70 transition-colors hover:text-white"
        >
          <ArrowLeft size={14} />
          Back to admissions
        </Link>
      </PageHero>

      <section className="section bg-royal-800">
        <div className="container-x">
          {result ? (
            <Reveal className="mx-auto max-w-3xl">
              <div ref={summaryRef} className="overflow-hidden rounded-[28px] bg-white/[0.04] shadow-premium ring-1 ring-white/10">
                <div className="relative overflow-hidden bg-royal px-6 py-9 text-white sm:px-10">
                  <div className="pointer-events-none absolute inset-0 pattern-arch opacity-70" aria-hidden="true" />
                  <div className="relative flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 text-academic-200 ring-1 ring-white/20">
                      <CheckCircle2 size={24} />
                    </span>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-academic-200">
                        Application received
                      </p>
                      <h2 className="mt-2 text-2xl text-white sm:text-[1.9rem]">
                        Your application has been received.
                      </h2>
                      <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-white/60">
                        Your application has been recorded for review. Keep the reference
                        number below safe — you will need it when speaking with the school.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="px-6 py-8 sm:px-10">
                  <div className="flex flex-col gap-4 rounded-2xl border border-academic/15 bg-academic/[0.04] p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                        Application reference
                      </p>
                      <p className="mt-1.5 font-mono text-lg font-bold tracking-[0.08em] text-academic-200 sm:text-xl">
                        {result.reference}
                      </p>
                    </div>
                    <button type="button" onClick={copyReference} className="btn-outline !px-4 !py-2.5 !text-[12px]">
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      {copied ? 'Copied' : 'Copy reference'}
                    </button>
                  </div>

                  <dl className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                    {[
                      ['Student', result.values.studentName],
                      ['Class applying for', result.values.classApplying],
                      ['Parent / Guardian', result.values.parentName],
                      ['Phone', result.values.parentPhone],
                      ['Email', result.values.email],
                      ['Status', 'Pending verification'],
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

                  <div className="mt-6 flex items-start gap-3 rounded-2xl bg-white/[0.05] p-4">
                    <Info size={17} className="mt-0.5 shrink-0 text-academic-200" />
                    <p className="text-[12px] leading-relaxed text-slate-300">
                      This application is <strong className="font-semibold text-white">not yet an offer of admission</strong>.
                      The admissions office will review it and contact you on the phone
                      number provided. Submitting an application does not guarantee a place.
                      You may also call{' '}
                      <a href={`tel:${ADMISSIONS_PHONE.tel}`} className="whitespace-nowrap font-semibold text-academic-200 underline-offset-2 hover:underline">
                        {ADMISSIONS_PHONE.display}
                      </a>{' '}
                      to confirm receipt.
                    </p>
                  </div>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <button type="button" onClick={() => window.print()} className="btn-primary">
                      <Printer size={16} />
                      Print Application
                    </button>
                    <Link to="/admissions/status" className="btn-outline">
                      Check Status
                    </Link>
                    <Link to="/" className="btn-ghost-light">
                      Return Home
                    </Link>
                  </div>

                  <div className="no-print mt-8 border-t border-white/10 pt-6">
                    <p className="text-[11.5px] leading-relaxed text-slate-400">
                      Need help? Call the admissions line on{' '}
                      <a href={`tel:${ADMISSIONS_PHONE.tel}`} className="font-semibold text-academic-200">
                        {ADMISSIONS_PHONE.display}
                      </a>{' '}
                      or message us on{' '}
                      <a
                        href={whatsappLink(ADMISSIONS_PHONE.whatsapp)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-academic-200"
                      >
                        WhatsApp
                      </a>
                      .
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          ) : (
            <div className="grid gap-10 lg:grid-cols-[1fr_330px] lg:gap-12">
              <Reveal>
                <form
                  noValidate
                  onSubmit={handleSubmit}
                  className="rounded-[28px] bg-white/[0.04] p-6 shadow-card ring-1 ring-white/10 sm:p-9"
                >
                  <div className="mb-8 flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-academic text-white">
                      <ClipboardList size={20} />
                    </span>
                    <div>
                      <h1 className="text-[1.35rem] leading-tight">Application Form</h1>
                      <p className="mt-1 text-[12px] text-slate-400">
                        Pathfinders Islamic Model Schools · {SCHOOL.location}
                      </p>
                    </div>
                  </div>

                  {errorCount > 0 && (
                    <div
                      id="application-errors"
                      role="alert"
                      className="mb-7 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4"
                    >
                      <p className="text-[12.5px] font-semibold text-rose-200">
                        Please check {errorCount === 1 ? 'one field' : `${errorCount} fields`} before submitting.
                      </p>
                      <ul className="mt-2 list-inside list-disc space-y-1 text-[12px] text-rose-300">
                        {Object.values(errors).map((message) => (
                          <li key={message}>{message}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {submitError && (
                    <div role="alert" className="mb-7 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-[12.5px] text-rose-200">
                      {submitError}
                    </div>
                  )}

                  <div className="space-y-9">
                    <FormSection
                      number="01"
                      title="Student Information"
                      description="Details of the child applying for admission."
                    >
                      <div className="sm:col-span-2">
                        <Field label="Student’s full name" name="studentName" error={errors.studentName}>
                          <input
                            id="studentName"
                            name="studentName"
                            type="text"
                            autoComplete="name"
                            value={values.studentName}
                            onChange={update}
                            placeholder="Surname First name Middle name"
                            aria-invalid={Boolean(errors.studentName)}
                            aria-describedby={errors.studentName ? 'studentName-error' : undefined}
                            className={`field ${errors.studentName ? 'field-error' : ''}`}
                          />
                        </Field>
                      </div>

                      <Field label="Date of birth" name="dob" error={errors.dob}>
                        <input
                          id="dob"
                          name="dob"
                          type="date"
                          max={today}
                          value={values.dob}
                          onChange={update}
                          aria-invalid={Boolean(errors.dob)}
                          aria-describedby={errors.dob ? 'dob-error' : undefined}
                          className={`field ${errors.dob ? 'field-error' : ''}`}
                        />
                      </Field>

                      <Field label="Gender" name="gender" error={errors.gender}>
                        <select
                          id="gender"
                          name="gender"
                          value={values.gender}
                          onChange={update}
                          aria-invalid={Boolean(errors.gender)}
                          aria-describedby={errors.gender ? 'gender-error' : undefined}
                          className={`field ${errors.gender ? 'field-error' : ''} ${
                            values.gender ? '' : 'text-slate-400'
                          }`}
                        >
                          <option value="">Select gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                        </select>
                      </Field>

                      <div className="sm:col-span-2">
                        <Field
                          label="Class applying for"
                          name="classApplying"
                          error={errors.classApplying}
                          hint="Only the classes currently offered are listed."
                        >
                          <select
                            id="classApplying"
                            name="classApplying"
                            value={values.classApplying}
                            onChange={update}
                            aria-invalid={Boolean(errors.classApplying)}
                            aria-describedby={
                              errors.classApplying ? 'classApplying-error' : 'classApplying-hint'
                            }
                            className={`field ${errors.classApplying ? 'field-error' : ''} ${
                              values.classApplying ? '' : 'text-slate-400'
                            }`}
                          >
                            <option value="">Select a class</option>
                            {ADMISSION_CLASSES.map((name) => (
                              <option key={name} value={name}>
                                {name}
                              </option>
                            ))}
                          </select>
                        </Field>
                      </div>
                    </FormSection>

                    <FormSection
                      number="02"
                      title="Parent / Guardian Information"
                      description="We will use these details to contact you about the application."
                    >
                      <div className="sm:col-span-2">
                        <Field label="Parent / Guardian’s full name" name="parentName" error={errors.parentName}>
                          <input
                            id="parentName"
                            name="parentName"
                            type="text"
                            autoComplete="name"
                            value={values.parentName}
                            onChange={update}
                            placeholder="Full name"
                            aria-invalid={Boolean(errors.parentName)}
                            aria-describedby={errors.parentName ? 'parentName-error' : undefined}
                            className={`field ${errors.parentName ? 'field-error' : ''}`}
                          />
                        </Field>
                      </div>

                      <Field label="Phone number" name="parentPhone" error={errors.parentPhone}>
                        <input
                          id="parentPhone"
                          name="parentPhone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          value={values.parentPhone}
                          onChange={update}
                          placeholder="0802 666 5485"
                          aria-invalid={Boolean(errors.parentPhone)}
                          aria-describedby={errors.parentPhone ? 'parentPhone-error' : undefined}
                          className={`field ${errors.parentPhone ? 'field-error' : ''}`}
                        />
                      </Field>

                      <Field label="Email address" name="email" error={errors.email}>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          value={values.email}
                          onChange={update}
                          placeholder="name@example.com"
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? 'email-error' : undefined}
                          className={`field ${errors.email ? 'field-error' : ''}`}
                        />
                      </Field>

                      <div className="sm:col-span-2">
                        <Field label="Residential address" name="address" error={errors.address}>
                          <textarea
                            id="address"
                            name="address"
                            rows={3}
                            autoComplete="street-address"
                            value={values.address}
                            onChange={update}
                            placeholder="House number, street, area, city, state"
                            aria-invalid={Boolean(errors.address)}
                            aria-describedby={errors.address ? 'address-error' : undefined}
                            className={`field resize-none ${errors.address ? 'field-error' : ''}`}
                          />
                        </Field>
                      </div>
                    </FormSection>

                    <FormSection
                      number="03"
                      title="School History & Additional Information"
                      description="Anything the admissions office should know about the applicant."
                    >
                      <div className="sm:col-span-2">
                        <Field
                          label="Previous school"
                          name="previousSchool"
                          error={errors.previousSchool}
                          hint="Write “None” if this is the student’s first school."
                        >
                          <input
                            id="previousSchool"
                            name="previousSchool"
                            type="text"
                            value={values.previousSchool}
                            onChange={update}
                            placeholder="Name of previous school"
                            aria-invalid={Boolean(errors.previousSchool)}
                            aria-describedby={
                              errors.previousSchool ? 'previousSchool-error' : 'previousSchool-hint'
                            }
                            className={`field ${errors.previousSchool ? 'field-error' : ''}`}
                          />
                        </Field>
                      </div>

                      <div className="sm:col-span-2">
                        <Field label="Additional information" name="additionalInfo" required={false}>
                          <textarea
                            id="additionalInfo"
                            name="additionalInfo"
                            rows={4}
                            value={values.additionalInfo}
                            onChange={update}
                            maxLength={800}
                            placeholder="Any relevant information you would like the school to consider."
                            className="field resize-none"
                          />
                        </Field>
                      </div>
                    </FormSection>
                  </div>

                  <div className="mt-9 rounded-2xl bg-white/[0.05] p-5">
                    <label htmlFor="declaration" className="flex cursor-pointer items-start gap-3">
                      <input
                        id="declaration"
                        name="declaration"
                        type="checkbox"
                        checked={values.declaration}
                        onChange={update}
                        aria-invalid={Boolean(errors.declaration)}
                        aria-describedby={errors.declaration ? 'declaration-error' : undefined}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/30 text-academic-200 accent-academic"
                      />
                      <span className="text-[12.5px] leading-relaxed text-slate-300">
                        I confirm that the information provided in this application is
                        accurate, and I understand that submitting this form does not
                        guarantee admission.
                      </span>
                    </label>
                    {errors.declaration && (
                      <p id="declaration-error" role="alert" className="mt-2 pl-7 text-[11.5px] font-medium text-rose-300">
                        {errors.declaration}
                      </p>
                    )}
                  </div>

                  <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[11.5px] leading-relaxed text-slate-400">
                      Your details are used only to process this application.
                    </p>
                    <button type="submit" disabled={submitting} className="btn-primary shrink-0 disabled:cursor-not-allowed disabled:opacity-60">
                      {submitting ? 'Submitting…' : 'Submit Application'}
                    </button>
                  </div>
                </form>
              </Reveal>

              {/* Sidebar */}
              <aside className="space-y-5">
                <Reveal delay={80}>
                  <div className="rounded-3xl bg-royal-750 p-6 text-white ring-1 ring-academic/30">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-academic-200">
                      Need help?
                    </p>
                    <h2 className="mt-2 font-display text-xl text-white">Speak with admissions</h2>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-white/60">
                      Our admissions team can guide you through the form during school hours.
                    </p>
                    <a
                      href={`tel:${ADMISSIONS_PHONE.tel}`}
                      className="mt-5 flex items-center gap-2.5 rounded-xl bg-white/10 px-4 py-3 text-[13px] font-semibold text-white ring-1 ring-white/10 transition-colors hover:bg-white/15"
                    >
                      <Phone size={16} className="text-academic-200" />
                      {ADMISSIONS_PHONE.display}
                    </a>
                    <a
                      href={whatsappLink(ADMISSIONS_PHONE.whatsapp)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 flex items-center gap-2.5 rounded-xl bg-white/10 px-4 py-3 text-[13px] font-semibold text-white ring-1 ring-white/10 transition-colors hover:bg-white/15"
                    >
                      <MessageCircle size={16} className="text-academic-200" />
                      WhatsApp enquiry
                    </a>
                  </div>
                </Reveal>

                <Reveal delay={140}>
                  <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                    <h2 className="text-[15px] text-white">Before you submit</h2>
                    <ul className="mt-4 space-y-3">
                      {[
                        'Use the student’s name exactly as it appears on official records.',
                        'Provide a phone number that is reachable during school hours.',
                        'Include the previous school, or write “None” if not applicable.',
                        'Keep your application reference safe after submitting.',
                      ].map((item) => (
                        <li key={item} className="flex gap-2.5 text-[12px] leading-relaxed text-slate-400">
                          <Check size={14} className="mt-0.5 shrink-0 text-academic-200" strokeWidth={3} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>

                <Reveal delay={200}>
                  <div className="flex items-start gap-3 rounded-2xl border border-academic/15 bg-academic/[0.04] p-4">
                    <Info size={16} className="mt-0.5 shrink-0 text-academic-200" />
                    <p className="text-[11.5px] leading-relaxed text-slate-400">
                      Applications are only for the classes currently offered: JSS 1–3 and
                      SSS 1–2.
                    </p>
                  </div>
                </Reveal>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
