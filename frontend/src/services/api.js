const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '')

const ADMIN_TOKEN_KEY = 'medbron_admin_token'

export function getAdminToken() {
  try {
    return window.localStorage.getItem(ADMIN_TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

export function setAdminToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(ADMIN_TOKEN_KEY, token)
    } else {
      window.localStorage.removeItem(ADMIN_TOKEN_KEY)
    }
  } catch {
    // ignore storage errors
  }
}

export function clearAdminToken() {
  setAdminToken('')
}

async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path}`
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  }

  let response
  try {
    response = await fetch(url, {
      ...options,
      headers,
    })
  } catch {
    const err = new Error(
      "Server bilan bog'lanib bo'lmadi. Backend ishlayotganini tekshiring."
    )
    err.status = 0
    throw err
  }

  let payload = null
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    try {
      payload = await response.json()
    } catch {
      payload = null
    }
  }

  if (!response.ok) {
    const err = new Error(
      payload?.message || `Server xatosi (${response.status})`
    )
    err.status = response.status
    err.data = payload
    throw err
  }

  return payload
}

function adminRequest(path, options = {}) {
  const token = getAdminToken()
  return request(path, {
    ...options,
    headers: {
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })
}

function buildQuery(params = {}) {
  const searchParams = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      searchParams.set(key, String(value).trim())
    }
  }
  const qs = searchParams.toString()
  return qs ? `?${qs}` : ''
}

export function getClinics(params = {}) {
  return request(`/clinics${buildQuery(params)}`)
}

export function getClinicById(id) {
  return request(`/clinics/${encodeURIComponent(id)}`)
}

export function getDoctors(params = {}) {
  return request(`/doctors${buildQuery(params)}`)
}

export function getDoctorSlots(doctorId, date) {
  return request(
    `/doctors/${encodeURIComponent(doctorId)}/slots${buildQuery({ date })}`
  )
}

export function createAppointment(data) {
  return request('/appointments', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function getAppointmentsByPhone(phone) {
  return request(`/appointments${buildQuery({ phone })}`)
}

export function verifyAppointment(token) {
  return request(`/appointments/verify/${encodeURIComponent(token)}`)
}

export function updateAppointmentStatus(id, status) {
  return request(`/appointments/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export async function adminLogin(phone, password) {
  const res = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ phone, password }),
  })
  if (res?.token) {
    setAdminToken(res.token)
  }
  return res
}

export function getAdminMe() {
  return adminRequest('/auth/me')
}

export function getAdminAppointments(params = {}) {
  return adminRequest(`/admin/appointments${buildQuery(params)}`)
}

export function updateAdminAppointmentStatus(id, status) {
  return adminRequest(`/admin/appointments/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export function getAdminDoctors() {
  return adminRequest('/admin/doctors')
}

export function createAdminDoctor(data) {
  return adminRequest('/admin/doctors', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function toggleAdminDoctor(id) {
  return adminRequest(`/admin/doctors/${encodeURIComponent(id)}/toggle`, {
    method: 'PATCH',
  })
}
