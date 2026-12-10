const STORAGE_KEY = 'pic_admission_applications'
const ENDPOINT = import.meta.env.VITE_ADMISSION_ENDPOINT

export function generateReference() {
  const year = new Date().getFullYear()
  const bytes = new Uint8Array(4)

  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes)
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256)
    }
  }

  const suffix = Array.from(bytes)
    .map((byte) => byte.toString(36).padStart(2, '0'))
    .join('')
    .slice(0, 6)
    .toUpperCase()

  return `PIC-${year}-${suffix}`
}

/**
 * Submits an admission application.
 *
 * When VITE_ADMISSION_ENDPOINT is configured the application is POSTed to that
 * endpoint. Otherwise it is stored on the device so the front-end flow can be
 * reviewed. A backend must be connected before the site goes live.
 */
export async function submitApplication(data) {
  const reference = generateReference()
  const record = {
    reference,
    submittedAt: new Date().toISOString(),
    status: 'pending-review',
    ...data,
  }

  if (ENDPOINT) {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    })

    if (!response.ok) {
      throw new Error('The application could not be submitted. Please try again.')
    }

    return { reference, delivered: true }
  }

  try {
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...existing, record]))
  } catch {
    // Storage may be unavailable (private browsing). The reference is still issued.
  }

  return { reference, delivered: false }
}
