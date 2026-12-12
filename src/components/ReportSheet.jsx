import { Printer } from 'lucide-react'
import { SCHOOL } from '../data/site'
import { gradeFor, isSeniorClass, scoreSplitFor } from '../lib/grades'
import '../styles/report-sheet.css'

const SCHOOL_PHONES = '08054508624, 08032096267, 08060391189'

const BEHAVIOUR_SKILLS = [
  'Punctuality',
  'Attentiveness',
  'Neatness',
  'Reliability & Honesty',
  'Sense of Responsibility',
  'Politeness',
  'Perseverance',
  'Relationship with others',
  'Relationship with staff',
  'Self Control',
]

const PRACTICAL_SKILLS = ['Handwriting', 'Fluency', 'Games & Sports', 'Drawing & Painting']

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

function SkillRows({ items }) {
  return items.map((label) => (
    <tr key={label} className="rs-empty-row">
      <td className="rs-subj">{label}</td>
      <td />
      <td />
      <td />
      <td />
      <td />
    </tr>
  ))
}

async function waitForImages() {
  const images = Array.from(document.querySelectorAll('.report-sheet img'))
  await Promise.all(
    images.map((image) =>
      image.complete
        ? Promise.resolve()
        : new Promise((resolve) => {
            image.addEventListener('load', resolve, { once: true })
            image.addEventListener('error', resolve, { once: true })
          })
    )
  )
}

export default function ReportSheet({ student, result, actions = true }) {
  const classId = result?.class_id ?? student?.classId ?? '—'
  const photoUrl = student?.photoUrl ?? student?.photo_url ?? ''
  const senior = isSeniorClass(classId)
  const split = scoreSplitFor(classId)
  const subjects = Array.isArray(result?.subjects) ? result.subjects : []
  const rows = subjects.map((row) => {
    const total = Number(row.total) || (Number(row.ca) || 0) + (Number(row.exam) || 0)
    return { ...row, total, grade: gradeFor(total, classId).grade }
  })
  const totalScore = rows.reduce((sum, row) => sum + (Number(row.total) || 0), 0)
  const average =
    result?.average ??
    (rows.length ? Math.round((totalScore / rows.length) * 10) / 10 : 0)
  const passed = rows.filter((row) => Number(row.total) >= 40).length
  const failed = rows.length - passed
  const termLabel = result?.term ? String(result.term).toUpperCase() : 'TERM'
  const subjectNote = String(classId).startsWith('JSS')
    ? classId === 'JSS 1'
      ? 'ICT (Information and Communication Technology), PVS (Pre-Vocational Studies), PHE (Physical and Health Education)'
      : 'BST (Basic Science & Technology), PVS (Pre-Vocational Studies)'
    : null

  return (
    <div className="report-sheet">
      {actions && (
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12px] text-white/55">
            Print in A4 portrait. Use “Save as PDF” in the print dialog to download.
          </p>
          <button
            type="button"
            onClick={async () => {
              await waitForImages()
              window.print()
            }}
            className="btn-primary !px-5 !py-2.5 !text-[12px]"
          >
            <Printer size={15} />
            Print / Download PDF
          </button>
        </div>
      )}

      <article className="rs-sheet">
        <img className="rs-watermark" src="/images/school-logo.png" alt="" aria-hidden="true" />

        <div className="rs-content">
          <header className="rs-header">
            <div className="rs-logo-box">
              <img src="/images/school-logo.png" alt={`${SCHOOL.name} logo`} />
            </div>
            <div className="rs-school-meta">
              <div className="rs-school-name">{SCHOOL.name}</div>
              <div className="rs-school-motto">Motto: Illuminating The World</div>
              <div className="rs-school-address">{SCHOOL.address}</div>
              <div className="rs-school-tel">Tel: {SCHOOL_PHONES}</div>
            </div>
            <div className={`rs-photo-box${photoUrl ? ' rs-photo-has-img' : ''}`}>
              {photoUrl ? (
                <img src={photoUrl} alt={`${student?.fullName ?? 'Student'} photograph`} />
              ) : (
                <>
                  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" stroke="currentColor" aria-hidden="true">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
                  </svg>
                  STUDENT
                  <br />
                  PHOTO
                </>
              )}
            </div>
          </header>

          <div className="rs-banner">
            {termLabel} REPORT SHEET — {result?.session ?? 'SESSION'} SESSION
          </div>

          <section className="rs-info">
            {[
              ['Name of Student:', student?.fullName ?? '—'],
              ['Sex:', student?.gender ?? '—'],
              ['Class:', classId],
              ['No. in Class:', result?.total_students ?? ''],
              ['Time Present:', result?.time_present ?? ''],
              ['Time Absent:', result?.time_absent ?? ''],
              ['Percentage:', `${average}%`],
              ['Position:', result?.position ? ordinal(result.position) : ''],
              ['Session:', result?.session ?? '—'],
            ].map(([label, value]) => (
              <div className="rs-info-field" key={label}>
                <label>{label}</label>
                <span className="rs-line">{value}</span>
              </div>
            ))}
          </section>

          <div className="rs-main">
            <div>
              <table>
                <thead>
                  <tr>
                    <th style={{ width: '28%', textAlign: 'left', paddingLeft: 6 }}>SUBJECTS</th>
                    <th>CA<br />({split.ca})</th>
                    <th>EXAM<br />({split.exam})</th>
                    <th>TOTAL<br />(100)</th>
                    <th>CLASS<br />HIGHEST<br />(100)</th>
                    <th>CLASS<br />LOWEST<br />(100)</th>
                    <th>CLASS<br />AVG<br />(100)</th>
                    <th>GRADE</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={8} style={{ padding: '14px 6px', color: '#64748b' }}>
                        No subject scores were recorded for this term.
                      </td>
                    </tr>
                  )}
                  {rows.map((row, index) => (
                    <tr key={`${row.subject}-${index}`}>
                      <td className="rs-subj">{row.subject}</td>
                      <td>{row.ca ?? ''}</td>
                      <td>{row.exam ?? ''}</td>
                      <td>{row.total ?? ''}</td>
                      <td>{row.class_highest ?? row.classHighest ?? ''}</td>
                      <td>{row.class_lowest ?? row.classLowest ?? ''}</td>
                      <td>{row.class_average ?? row.classAverage ?? ''}</td>
                      <td>{row.grade}</td>
                    </tr>
                  ))}
                  <tr className="rs-total-row">
                    <td className="rs-subj">Total</td>
                    <td>{rows.reduce((sum, row) => sum + (Number(row.ca) || 0), 0)}</td>
                    <td>{rows.reduce((sum, row) => sum + (Number(row.exam) || 0), 0)}</td>
                    <td>{totalScore}</td>
                    <td colSpan={4} />
                  </tr>
                </tbody>
              </table>

              <table style={{ marginTop: 6 }}>
                <tbody>
                  <tr>
                    <td className="rs-subj" style={{ width: '45%' }}>TOTAL NUMBER OF SUBJECTS OFFERED:</td>
                    <td style={{ width: '15%' }}>{rows.length}</td>
                    <td className="rs-subj" style={{ width: '28%' }}>SUBJECTS PASSED:</td>
                    <td>{passed}</td>
                  </tr>
                  <tr>
                    <td className="rs-subj">TOTAL SUBJECTS FAILED:</td>
                    <td>{failed}</td>
                    <td className="rs-subj">OVERALL GRADE:</td>
                    <td>{gradeFor(average, classId).grade}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div>
              <table>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', paddingLeft: 6 }}>SKILLS &amp; BEHAVIOUR</th>
                    <th>5</th>
                    <th>4</th>
                    <th>3</th>
                    <th>2</th>
                    <th>1</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="rs-subhead"><td colSpan={6}>BEHAVIOUR</td></tr>
                  <SkillRows items={BEHAVIOUR_SKILLS} />
                  <tr className="rs-subhead"><td colSpan={6}>SKILLS</td></tr>
                  <SkillRows items={PRACTICAL_SKILLS} />
                </tbody>
              </table>
            </div>
          </div>

          {subjectNote && (
            <div className="rs-note-line">
              <strong>NOTE:</strong> {subjectNote}
            </div>
          )}

          <div className="rs-summary-row">
            <div className="rs-summary-box">
              <div className="rs-summary-title">Performance Summary — Cognitive (Academic)</div>
              <div className="rs-summary-val">{rows.length ? `${average}%` : ''}</div>
            </div>
            <div className="rs-summary-box">
              <div className="rs-summary-title">Affective (Behavioural)</div>
              <div className="rs-summary-val" />
            </div>
            <div className="rs-summary-box">
              <div className="rs-summary-title">Psychomotive (Skills)</div>
              <div className="rs-summary-val" />
            </div>
          </div>

          <div className={`rs-keys-box${senior ? ' rs-keys-senior' : ''}`}>
            <div className="rs-key-group">
              <span className="rs-key-title">Academics:</span>
              {senior ? (
                <>
                  <span className="rs-k-pill rs-g-a"><b>A1</b> 75–100</span>
                  <span className="rs-k-pill rs-g-a"><b>B2</b> 70–74</span>
                  <span className="rs-k-pill rs-g-c"><b>B3</b> 65–69</span>
                  <span className="rs-k-pill rs-g-c"><b>C4</b> 60–64</span>
                  <span className="rs-k-pill rs-g-c"><b>C5</b> 55–59</span>
                  <span className="rs-k-pill rs-g-c"><b>C6</b> 50–54</span>
                  <span className="rs-k-pill rs-g-p"><b>D7</b> 45–49</span>
                  <span className="rs-k-pill rs-g-p"><b>E8</b> 40–44</span>
                  <span className="rs-k-pill rs-g-f"><b>F9</b> 0–39</span>
                </>
              ) : (
                <>
                  <span className="rs-k-pill rs-g-a"><b>A</b> Exc 70–100</span>
                  <span className="rs-k-pill rs-g-c"><b>C</b> Credit 50–69</span>
                  <span className="rs-k-pill rs-g-p"><b>P</b> Pass 40–49</span>
                  <span className="rs-k-pill rs-g-f"><b>F</b> Fail 0–39</span>
                </>
              )}
            </div>
            <div className="rs-key-group">
              <span className="rs-key-title">Skills &amp; Behaviour:</span>
              <span className="rs-k-pill rs-g-a"><b>5</b> Exc</span>
              <span className="rs-k-pill rs-g-c"><b>4</b> Good</span>
              <span className="rs-k-pill rs-g-p"><b>3</b> Fairly Good</span>
              <span className="rs-k-pill rs-g-f"><b>2</b> Poor</span>
              <span className="rs-k-pill rs-g-f"><b>1</b> V.Poor</span>
            </div>
          </div>

          <div className="rs-footer-grid">
            <div className="rs-remark-card">
              <div className="rs-r-label">Class Teacher’s Remark:</div>
              <div className="rs-r-line">{result?.teacher_comment || ''}</div>
              <div className="rs-sig-row">
                <span>Signature: ______________________</span>
                <span>Date: ____________</span>
              </div>
            </div>
            <div className="rs-remark-card">
              <div className="rs-r-label">Principal’s Remark:</div>
              <div className="rs-r-line">{result?.principal_comment || ''}</div>
              <div className="rs-sig-row">
                <span>Signature: ______________________</span>
                <span>Date: ____________</span>
              </div>
            </div>
          </div>

          <div className="rs-bottom-bar">
            <span>NEXT TERM BEGINS: ____________________</span>
            <span className="rs-stamp-box">OFFICIAL SCHOOL STAMP</span>
          </div>
        </div>
      </article>
    </div>
  )
}
