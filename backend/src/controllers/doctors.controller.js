import pool from '../config/db.js'

function isValidIsoDate(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  )
}

function parseTimeToMinutes(timeStr) {
  const [h, m] = String(timeStr).split(':').map(Number)
  return h * 60 + m
}

function formatMinutesToTime(totalMinutes) {
  const h = String(Math.floor(totalMinutes / 60)).padStart(2, '0')
  const m = String(totalMinutes % 60).padStart(2, '0')
  return `${h}:${m}`
}

export async function getDoctors(req, res, next) {
  try {
    if (!pool) {
      return res.status(503).json({
        status: 'error',
        message: 'Database is not configured',
      })
    }

    const { specialty, clinic_id, city, search } = req.query
    const conditions = ['d.is_active = true']
    const params = []

    if (specialty && String(specialty).trim()) {
      params.push(String(specialty).trim())
      conditions.push(`LOWER(d.specialty) = LOWER($${params.length})`)
    }

    if (clinic_id !== undefined && String(clinic_id).trim() !== '') {
      const parsedClinicId = Number(clinic_id)
      if (!Number.isInteger(parsedClinicId) || parsedClinicId <= 0) {
        return res.status(400).json({
          status: 'error',
          message: 'Invalid clinic_id query parameter',
        })
      }
      params.push(parsedClinicId)
      conditions.push(`d.clinic_id = $${params.length}`)
    }

    if (city && String(city).trim()) {
      params.push(String(city).trim())
      conditions.push(`LOWER(c.city) = LOWER($${params.length})`)
    }

    if (search && String(search).trim()) {
      params.push(`%${String(search).trim()}%`)
      const idx = params.length
      conditions.push(
        `(d.full_name ILIKE $${idx} OR d.specialty ILIKE $${idx} OR c.name ILIKE $${idx} OR c.city ILIKE $${idx})`
      )
    }

    const query = `
      SELECT
        d.id,
        d.clinic_id,
        d.full_name,
        d.specialty,
        d.experience_years,
        d.price_uzs,
        d.photo_url,
        d.working_days,
        TO_CHAR(d.work_start_time, 'HH24:MI') AS work_start_time,
        TO_CHAR(d.work_end_time, 'HH24:MI') AS work_end_time,
        d.slot_duration_minutes,
        d.is_active,
        d.created_at,
        c.name AS clinic_name,
        c.address AS clinic_address,
        c.city,
        c.phone AS clinic_phone,
        c.logo_url AS clinic_logo_url,
        c.is_verified AS clinic_is_verified
      FROM doctors d
      INNER JOIN clinics c ON c.id = d.clinic_id
      WHERE ${conditions.join(' AND ')}
      ORDER BY d.id ASC
    `

    const { rows } = await pool.query(query, params)

    return res.status(200).json({
      status: 'ok',
      count: rows.length,
      data: rows,
    })
  } catch (error) {
    return next(error)
  }
}

export async function getDoctorById(req, res, next) {
  try {
    if (!pool) {
      return res.status(503).json({
        status: 'error',
        message: 'Database is not configured',
      })
    }

    const doctorId = Number(req.params.id)
    if (!Number.isInteger(doctorId) || doctorId <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid doctor id',
      })
    }

    const { rows } = await pool.query(
      `SELECT
        d.id,
        d.clinic_id,
        d.full_name,
        d.specialty,
        d.experience_years,
        d.price_uzs,
        d.photo_url,
        d.working_days,
        TO_CHAR(d.work_start_time, 'HH24:MI') AS work_start_time,
        TO_CHAR(d.work_end_time, 'HH24:MI') AS work_end_time,
        d.slot_duration_minutes,
        d.is_active,
        d.created_at,
        c.name AS clinic_name,
        c.address AS clinic_address,
        c.city,
        c.phone AS clinic_phone,
        c.logo_url AS clinic_logo_url,
        c.is_verified AS clinic_is_verified
      FROM doctors d
      INNER JOIN clinics c ON c.id = d.clinic_id
      WHERE d.id = $1`,
      [doctorId]
    )

    if (rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Doctor not found',
      })
    }

    return res.status(200).json({
      status: 'ok',
      data: rows[0],
    })
  } catch (error) {
    return next(error)
  }
}

export async function getDoctorSlots(req, res, next) {
  try {
    if (!pool) {
      return res.status(503).json({
        status: 'error',
        message: 'Database is not configured',
      })
    }

    const doctorId = Number(req.params.id)
    if (!Number.isInteger(doctorId) || doctorId <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid doctor id',
      })
    }

    const dateStr = String(req.query.date || '').trim()
    if (!isValidIsoDate(dateStr)) {
      return res.status(400).json({
        status: 'error',
        message: 'Valid date query parameter (YYYY-MM-DD) is required',
      })
    }

    const docResult = await pool.query(
      `SELECT
        id,
        full_name,
        specialty,
        working_days,
        TO_CHAR(work_start_time, 'HH24:MI') AS work_start_time,
        TO_CHAR(work_end_time, 'HH24:MI') AS work_end_time,
        slot_duration_minutes,
        is_active
      FROM doctors
      WHERE id = $1`,
      [doctorId]
    )

    if (docResult.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Doctor not found',
      })
    }

    const doctor = docResult.rows[0]
    if (!doctor.is_active) {
      return res.status(400).json({
        status: 'error',
        message: 'Doctor is currently inactive',
      })
    }

    const bookedResult = await pool.query(
      `SELECT TO_CHAR(appointment_time, 'HH24:MI') AS booked_time
       FROM appointments
       WHERE doctor_id = $1
         AND appointment_date = $2
         AND status != 'cancelled'`,
      [doctorId, dateStr]
    )

    const bookedSet = new Set(bookedResult.rows.map((r) => r.booked_time))

    const startMinutes = parseTimeToMinutes(doctor.work_start_time)
    const endMinutes = parseTimeToMinutes(doctor.work_end_time)
    const step = Number(doctor.slot_duration_minutes) || 30

    const slots = []
    for (let t = startMinutes; t < endMinutes; t += step) {
      const time = formatMinutesToTime(t)
      slots.push({
        time,
        available: !bookedSet.has(time),
      })
    }

    return res.status(200).json({
      status: 'ok',
      doctor_id: doctor.id,
      doctor_name: doctor.full_name,
      date: dateStr,
      slot_duration_minutes: step,
      slots,
    })
  } catch (error) {
    return next(error)
  }
}
