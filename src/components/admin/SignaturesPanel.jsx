import { useEffect, useRef, useState } from 'react'
import { AlertCircle, CheckCircle2, Loader2, PenLine, Trash2, Upload } from 'lucide-react'
import { classById } from '../../data/classes'
import { uploadImage } from '../../lib/contentApi'
import {
  getSchoolSettings,
  listClassTeachers,
  listStaff,
  savePrincipalSignature,
  updateStaff,
} from '../../lib/schoolApi'

export default function SignaturesPanel() {
  const [staff, setStaff] = useState([])
  const [classTeachers, setClassTeachers] = useState([])
  const [principalSignature, setPrincipalSignature] = useState('')
  const [loading, setLoading] = useState(true)
  const [busyKey, setBusyKey] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const principalInput = useRef(null)
  const teacherInputs = useRef({})

  const load = async () => {
    setLoading(true)
    try {
      const [staffRows, teacherRows, settings] = await Promise.all([
        listStaff(),
        listClassTeachers(),
        getSchoolSettings(),
      ])
      setStaff(staffRows)
      setClassTeachers(teacherRows)
      setPrincipalSignature(settings?.principal_signature_url ?? '')
      setError('')
    } catch (loadError) {
      setError(loadError.message || 'Could not load signatures.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const pickFile = async (event, key, save) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file for the signature.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Signature images must be smaller than 5 MB.')
      return
    }
    setBusyKey(key)
    setError('')
    setNotice('')
    try {
      const url = await uploadImage(file)
      await save(url)
      setNotice('Signature saved. It will print on the report sheets.')
    } catch (uploadError) {
      setError(uploadError.message || 'Could not save the signature.')
    } finally {
      setBusyKey('')
    }
  }

  const uploadPrincipal = (event) =>
    pickFile(event, 'principal', async (url) => {
      await savePrincipalSignature(url)
      setPrincipalSignature(url)
    })

  const uploadTeacher = (event, row) =>
    pickFile(event, row.staff_id, async (url) => {
      const saved = await updateStaff(row.staff_id, { signature_url: url })
      setStaff((current) => current.map((member) => (member.id === row.staff_id ? saved : member)))
      setClassTeachers((current) =>
        current.map((item) =>
          item.staff_id === row.staff_id
            ? { ...item, staff: { ...item.staff, signature_url: url } }
            : item
        )
      )
    })

  const removeTeacherSignature = async (row) => {
    if (!window.confirm(`Remove the signature for ${row.staff?.full_name ?? 'this teacher'}?`)) return
    setBusyKey(row.staff_id)
    setError('')
    try {
      await updateStaff(row.staff_id, { signature_url: null })
      setStaff((current) =>
        current.map((member) =>
          member.id === row.staff_id ? { ...member, signature_url: null } : member
        )
      )
      setClassTeachers((current) =>
        current.map((item) =>
          item.staff_id === row.staff_id
            ? { ...item, staff: { ...item.staff, signature_url: null } }
            : item
        )
      )
      setNotice('Signature removed.')
    } catch (removeError) {
      setError(removeError.message || 'Could not remove the signature.')
    } finally {
      setBusyKey('')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl text-white">Signatures</h2>
        <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-slate-400">
          Upload clear signature images for the principal and for each class teacher. They print
          automatically on the report sheet, above the signature line.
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
          <Loader2 size={14} className="animate-spin" /> Loading…
        </p>
      ) : (
        <>
          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <h3 className="flex items-center gap-2 text-[15px] font-semibold text-white">
              <PenLine size={16} className="text-academic-200" /> Principal’s signature
            </h3>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <div className="flex h-20 w-44 items-center justify-center rounded-xl border border-dashed border-white/15 bg-white p-2">
                {principalSignature ? (
                  <img src={principalSignature} alt="Principal signature" className="max-h-full max-w-full object-contain" />
                ) : (
                  <span className="text-[11px] text-slate-400">No signature yet</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => principalInput.current?.click()}
                disabled={busyKey === 'principal'}
                className="btn-outline !px-4 !py-2 !text-[11.5px] disabled:opacity-60"
              >
                {busyKey === 'principal' ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
                {principalSignature ? 'Replace signature' : 'Upload signature'}
              </button>
              <input ref={principalInput} type="file" accept="image/*" className="hidden" onChange={uploadPrincipal} />
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <h3 className="text-[15px] font-semibold text-white">Class teachers</h3>
            <p className="mt-1 text-[12px] text-slate-400">
              Class teachers are assigned in the Assignment tab.
            </p>
            {classTeachers.length === 0 ? (
              <p className="mt-3 text-[12.5px] text-slate-400">
                No class teacher has been assigned yet.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {classTeachers.map((row) => {
                  const signature = staff.find((member) => member.id === row.staff_id)?.signature_url
                    ?? row.staff?.signature_url
                  return (
                    <li
                      key={row.class_slug}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-semibold text-white">
                          {classById(row.class_slug)?.name ?? row.class_slug}
                        </p>
                        <p className="text-[11px] text-white/45">{row.staff?.full_name ?? 'Staff member'}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex h-14 w-36 items-center justify-center rounded-lg border border-dashed border-white/15 bg-white p-1.5">
                          {signature ? (
                            <img src={signature} alt="Class teacher signature" className="max-h-full max-w-full object-contain" />
                          ) : (
                            <span className="text-[10px] text-slate-400">No signature</span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => teacherInputs.current[row.staff_id]?.click()}
                          disabled={busyKey === row.staff_id}
                          className="btn-outline !px-3.5 !py-2 !text-[11px] disabled:opacity-60"
                        >
                          {busyKey === row.staff_id ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
                          {signature ? 'Replace' : 'Upload'}
                        </button>
                        {signature && (
                          <button
                            type="button"
                            onClick={() => removeTeacherSignature(row)}
                            disabled={busyKey === row.staff_id}
                            aria-label="Remove signature"
                            className="text-white/35 hover:text-rose-300"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                        <input
                          ref={(node) => {
                            teacherInputs.current[row.staff_id] = node
                          }}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(event) => uploadTeacher(event, row)}
                        />
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  )
}
