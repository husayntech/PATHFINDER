import { Printer } from 'lucide-react'
import Crest from './Crest'
import { SCHOOL } from '../data/site'

function ordinal(value) {
  const number = Number(value)
  if (!number) return '—'
  const mod100 = number % 100
  if (mod100 >= 11 && mod100 <= 13) return `${number}th`
  const mod10 = number % 10
  if (mod10 === 1) return `${number}st`
  if (mod10 === 2) return `${number}nd`
  if (mod10 === 3) return `${number}rd`
  return `${number}th`
}

export default function ReportSheet({ student, result, actions = true }) {
  const subjects = Array.isArray(result?.subjects) ? result.subjects : []
  const totalScore = subjects.reduce((sum, row) => sum + (Number(row.total) || 0), 0)
  const average =
    result?.average ??
    (subjects.length ? Math.round((totalScore / subjects.length) * 10) / 10 : 0)

  return (
    <div className="report-wrap">
      {actions && (
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12px] text-white/55">
            Print in A4 portrait. Use “Save as PDF” in the print dialog to download.
          </p>
          <button type="button" onClick={() => window.print()} className="btn-primary !px-5 !py-2.5 !text-[12px]">
            <Printer size={15} />
            Print / Download PDF
          </button>
        </div>
      )}

      <article className="report-sheet mx-auto w-full max-w-[820px] rounded-2xl bg-white p-6 text-slate-900 shadow-premium sm:p-10">
        <header className="flex items-center gap-4 border-b-2 border-[#1A117A] pb-5 sm:gap-6">
          <Crest className="h-16 w-16 shrink-0 sm:h-20 sm:w-20" />
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-xl font-bold uppercase tracking-[0.04em] text-[#1A117A] sm:text-2xl">
              {SCHOOL.name}
            </h1>
            <p className="mt-1 text-[11.5px] leading-snug text-slate-600 sm:text-[12.5px]">
              {SCHOOL.address}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {SCHOOL.location} · Student Terminal Report
            </p>
          </div>
          <div className="hidden text-right sm:block">
            <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#2373AC]">
              Report Sheet
            </p>
            <p className="mt-1 text-[11px] font-semibold text-slate-700">{result?.session ?? '—'}</p>
            <p className="text-[11px] text-slate-500">{result?.term ?? '—'}</p>
          </div>
        </header>

        <section className="mt-5 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-[12px] sm:grid-cols-3">
          <div>
            <p className="report-label">Student name</p>
            <p className="font-semibold text-slate-900">{student?.fullName ?? '—'}</p>
          </div>
          <div>
            <p className="report-label">Admission number</p>
            <p className="font-mono font-semibold text-slate-900">{student?.admissionNo ?? '—'}</p>
          </div>
          <div>
            <p className="report-label">Class</p>
            <p className="font-semibold text-slate-900">{result?.class_id ?? student?.classId ?? '—'}</p>
          </div>
          <div>
            <p className="report-label">Session</p>
            <p className="font-semibold text-slate-900">{result?.session ?? '—'}</p>
          </div>
          <div>
            <p className="report-label">Term</p>
            <p className="font-semibold text-slate-900">{result?.term ?? '—'}</p>
          </div>
          <div>
            <p className="report-label">Gender</p>
            <p className="font-semibold text-slate-900">{student?.gender ?? '—'}</p>
          </div>
        </section>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-[11.5px] sm:text-[12.5px]">
            <thead>
              <tr className="bg-[#1A117A] text-white">
                <th className="px-2 py-2 text-left font-semibold sm:px-3">Subject</th>
                <th className="px-2 py-2 text-center font-semibold">CA<br /><span className="text-[9.5px] font-normal opacity-80">40</span></th>
                <th className="px-2 py-2 text-center font-semibold">Exam<br /><span className="text-[9.5px] font-normal opacity-80">60</span></th>
                <th className="px-2 py-2 text-center font-semibold">Total<br /><span className="text-[9.5px] font-normal opacity-80">100</span></th>
                <th className="px-2 py-2 text-center font-semibold">Grade</th>
                <th className="px-2 py-2 text-left font-semibold sm:px-3">Remark</th>
              </tr>
            </thead>
            <tbody>
              {subjects.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-8 text-center text-slate-500">
                    No subject scores were recorded for this term.
                  </td>
                </tr>
              )}
              {subjects.map((row, index) => (
                <tr key={`${row.subject}-${index}`} className={index % 2 ? 'bg-slate-50' : 'bg-white'}>
                  <td className="border-b border-slate-200 px-2 py-2 font-medium sm:px-3">{row.subject}</td>
                  <td className="border-b border-slate-200 px-2 py-2 text-center">{row.ca ?? '—'}</td>
                  <td className="border-b border-slate-200 px-2 py-2 text-center">{row.exam ?? '—'}</td>
                  <td className="border-b border-slate-200 px-2 py-2 text-center font-bold">{row.total ?? '—'}</td>
                  <td className="border-b border-slate-200 px-2 py-2 text-center font-bold">{row.grade ?? '—'}</td>
                  <td className="border-b border-slate-200 px-2 py-2 sm:px-3">{row.remark ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <section className="mt-4 grid gap-3 sm:grid-cols-4">
          {[
            ['Subjects', subjects.length],
            ['Total score', totalScore],
            ['Average', `${average}%`],
            ['Position', `${ordinal(result?.position)} of ${result?.total_students ?? '—'}`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-slate-200 px-3 py-2.5">
              <p className="report-label">{label}</p>
              <p className="text-[14px] font-bold text-[#1A117A]">{value}</p>
            </div>
          ))}
        </section>

        <section className="mt-5 space-y-3 text-[12px]">
          <div className="rounded-xl border border-slate-200 p-3">
            <p className="report-label">Class teacher’s comment</p>
            <p className="mt-1 leading-relaxed text-slate-700">
              {result?.teacher_comment || '—'}
            </p>
            <div className="mt-5 flex items-end justify-between gap-4 text-[10.5px] text-slate-500">
              <span>Class teacher’s signature</span>
              <span className="w-32 border-b border-slate-400" />
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 p-3">
            <p className="report-label">Principal’s comment</p>
            <p className="mt-1 leading-relaxed text-slate-700">
              {result?.principal_comment || '—'}
            </p>
            <div className="mt-5 flex items-end justify-between gap-4 text-[10.5px] text-slate-500">
              <span>Principal’s signature</span>
              <span className="w-32 border-b border-slate-400" />
            </div>
          </div>
        </section>

        <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-[9.5px] text-slate-500">
          <span>This report is issued by {SCHOOL.name}.</span>
          <span>Printed {new Date().toLocaleDateString('en-GB')}</span>
        </footer>
      </article>
    </div>
  )
}
