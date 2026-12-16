// Verifies a Paystack transaction and records the fee payment with the service
// role. Keeps payment confirmation off the browser so a student cannot mark a
// fee as paid without an actual successful charge.

const clean = (value) => String(value ?? '').trim()

function supabaseConfig() {
  return {
    url: clean(process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL),
    anonKey: clean(process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY),
    serviceKey: clean(process.env.SUPABASE_SERVICE_ROLE_KEY),
  }
}

function serviceHeaders(config, extra = {}) {
  return {
    apikey: config.serviceKey,
    Authorization: `Bearer ${config.serviceKey}`,
    'Content-Type': 'application/json',
    ...extra,
  }
}

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.status(405).json({ error: 'Method not allowed.' })
    return
  }

  const config = supabaseConfig()
  const paystackSecret = clean(process.env.PAYSTACK_SECRET_KEY)
  if (!config.url || !config.anonKey || !config.serviceKey || !paystackSecret) {
    response.status(503).json({ error: 'Online payment is not configured yet.' })
    return
  }

  const token = clean(request.headers.authorization).replace(/^Bearer\s+/i, '')
  if (!token) {
    response.status(401).json({ error: 'Please sign in again.' })
    return
  }

  const { feeId, reference } = request.body ?? {}
  if (!clean(feeId) || !clean(reference)) {
    response.status(400).json({ error: 'Missing fee or payment reference.' })
    return
  }

  try {
    const userResponse = await fetch(`${config.url}/auth/v1/user`, {
      headers: { apikey: config.anonKey, Authorization: `Bearer ${token}` },
    })
    if (!userResponse.ok) {
      response.status(401).json({ error: 'Your session has expired. Please sign in again.' })
      return
    }
    const user = await userResponse.json()

    const studentResponse = await fetch(
      `${config.url}/rest/v1/students?select=id,class_id,full_name,admission_no&user_id=eq.${encodeURIComponent(user.id)}&limit=1`,
      { headers: serviceHeaders(config) }
    )
    const students = studentResponse.ok ? await studentResponse.json() : []
    const student = students?.[0]
    if (!student) {
      response.status(403).json({ error: 'No student record is linked to this account.' })
      return
    }

    const feeResponse = await fetch(
      `${config.url}/rest/v1/fee_items?select=id,amount,class_slug,title&id=eq.${encodeURIComponent(feeId)}&active=eq.true&limit=1`,
      { headers: serviceHeaders(config) }
    )
    const fees = feeResponse.ok ? await feeResponse.json() : []
    const fee = fees?.[0]
    if (!fee) {
      response.status(404).json({ error: 'This fee is not available.' })
      return
    }

    const normalize = (value) => clean(value).toLowerCase().replace(/\s+/g, '-')
    if (fee.class_slug !== 'all' && normalize(student.class_id) !== fee.class_slug) {
      response.status(403).json({ error: 'This fee does not belong to your class.' })
      return
    }

    const paidResponse = await fetch(
      `${config.url}/rest/v1/fee_payments?select=id&student_id=eq.${student.id}&fee_id=eq.${fee.id}&status=eq.success&limit=1`,
      { headers: serviceHeaders(config) }
    )
    const paid = paidResponse.ok ? await paidResponse.json() : []
    if (paid?.length) {
      response.status(409).json({ error: 'This fee has already been paid.' })
      return
    }

    const verifyResponse = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(clean(reference))}`,
      { headers: { Authorization: `Bearer ${paystackSecret}` } }
    )
    const verification = await verifyResponse.json().catch(() => ({}))
    const transaction = verification?.data
    if (!verifyResponse.ok || !verification?.status || transaction?.status !== 'success') {
      response.status(402).json({ error: 'This payment could not be verified.' })
      return
    }
    if (transaction.currency !== 'NGN' || Number(transaction.amount) !== Math.round(Number(fee.amount) * 100)) {
      response.status(402).json({ error: 'The paid amount does not match this fee.' })
      return
    }

    const insertResponse = await fetch(`${config.url}/rest/v1/fee_payments`, {
      method: 'POST',
      headers: serviceHeaders(config, { Prefer: 'return=representation' }),
      body: JSON.stringify({
        student_id: student.id,
        fee_id: fee.id,
        amount: fee.amount,
        reference: transaction.reference,
        method: 'Paystack',
        status: 'success',
      }),
    })
    if (!insertResponse.ok) {
      const detail = await insertResponse.text()
      response.status(500).json({ error: `Could not record this payment. ${detail}` })
      return
    }
    const rows = await insertResponse.json()
    response.status(200).json({ payment: rows?.[0] ?? null })
  } catch {
    response.status(500).json({ error: 'Could not verify this payment. Please try again.' })
  }
}
