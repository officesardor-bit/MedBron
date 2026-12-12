import pool from '../config/db.js'

const VALID_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled']

function normalizeTime(timeStr, fallback) {
  if (!timeStr) return fallback
  const match = String(timeStr)
    .trim()
    .match(/^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/)
  return match ? `${match[1]}:${match[2]}` : null
}

export async function getAdminAppointments(req, res, next) {
  try {
    if (!pool) {
      return res.status(503).json({
        status: 'error',
        message: 'Database is not configured',
      })
    }

    const { date, status, clinic_id, doctor_id, search } = req.query
    const conditions = []
    const params = []

    if (date && String(date).trim()) {
      params.push(String(date).trim())
      conditions.push(`a.appointment_date = $${params.length}`)
    }

    if (status && String(status).trim()) {
      const normalizedStatus = String(status).trim().toLowerCase()
      if (!VALID_STATUSES.includes(normalizedStatus)) {
        return res.status(400).json({
          status: 'error',
          message: `Invalid status filter. Allowed: ${VALID_STATUSES.join(', ')}`,
        })
      }
      params.push(normalizedStatus)
      conditions.push(`a.status = $${params.length}`)
    }

    if (clinic_id !== undefined && String(clinic_id).trim() !== '') {
      const parsedClinicId = Number(clinic_id)
      if (!Number.isInteger(parsedClinicId) || parsedClinicId <= 0) {
        return res.status(400).json({
          status: 'error',
          message: 'Invalid clinic_id',
        })
      }
      params.push(parsedClinicId)
      conditions.push(`c.id = $${params.length}`)
    }

    if (doctor_id !== undefined && String(doctor_id).trim() !== '') {
      const parsedDoctorId = Number(doctor_id)
      if (!Number.isInteger(parsedDoctorId) || parsedDoctorId <= 0) {
        return res.status(400).json({
          status: 'error',
          message: 'Invalid doctor_id',
        })
      }
      params.push(parsedDoctorId)
      conditions.push(`d.id = $${params.length}`)
    }

    if (search && String(search).trim()) {
      params.push(`%${String(search).trim()}%`)
      const idx = params.length
      conditions.push(
        `(a.patient_name ILIKE $${idx} OR a.patient_phone ILIKE $${idx} OR a.qr_code_token ILIKE $${idx})`
      )
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    const listQuery = `
      SELECT
        a.id,
        a.patient_name,
        a.patient_phone,
        a.user_id,
        a.doctor_id,
        TO_CHAR(a.appointment_date, 'YYYY-MM-DD') AS appointment_date,
        TO_CHAR(a.appointment_time, 'HH24:MI') AS appointment_time,
        a.status,
        a.qr_code_token,
        a.notes,
        a.created_at,
        d.full_name AS doctor_name,
        d.specialty,
        d.price_uzs,
        c.id AS clinic_id,
        c.name AS clinic_name,
        c.address AS clinic_address,
        c.city AS clinic_city
      FROM appointments a
      INNER JOIN doctors d ON d.id = a.doctor_id
      INNER JOIN clinics c ON c.id = d.clinic_id
      ${whereClause}
      ORDER BY a.appointment_date DESC, a.appointment_time DESC, a.id DESC
    `

    const summaryQuery = `
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (
          WHERE appointment_date = (NOW() AT TIME ZONE 'Asia/Tashkent')::date
        )::int AS today,
        COUNT(*) FILTER (WHERE status = 'confirmed')::int AS confirmed,
        COUNT(*) FILTER (WHERE status = 'completed')::int AS completed,
        COUNT(*) FILTER (WHERE status = 'cancelled')::int AS cancelled,
        COUNT(*) FILTER (WHERE status = 'pending')::int AS pending
      FROM appointments
    `

    const [listResult, summaryResult] = await Promise.all([
      pool.query(listQuery, params),
      pool.query(summaryQuery),
    ])

    return res.status(200).json({
      status: 'ok',
      count: listResult.rows.length,
      summary: summaryResult.rows[0],
      data: listResult.rows,
    })
  } catch (error) {
    return next(error)
  }
}

export async function updateAdminAppointmentStatus(req, res, next) {
  try {
    if (!pool) {
      return res.status(503).json({
        status: 'error',
        message: 'Database is not configured',
      })
    }

    const appointmentId = Number(req.params.id)
    if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid appointment id',
      })
    }

    const nextStatus = String(req.body?.status || '').trim().toLowerCase()
    if (!VALID_STATUSES.includes(nextStatus)) {
      return res.status(400).json({
        status: 'error',
        message: `Invalid status. Allowed: ${VALID_STATUSES.join(', ')}`,
      })
    }

    const { rows } = await pool.query(
      `UPDATE appointments
       SET status = $1
       WHERE id = $2
       RETURNING
         id,
         patient_name,
         patient_phone,
         doctor_id,
         TO_CHAR(appointment_date, 'YYYY-MM-DD') AS appointment_date,
         TO_CHAR(appointment_time, 'HH24:MI') AS appointment_time,
         status,
         qr_code_token,
         notes,
         created_at`,
      [nextStatus, appointmentId]
    )

    if (rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Appointment not found',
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

export async function getAdminDoctors(req, res, next) {
  try {
    if (!pool) {
      return res.status(503).json({
        status: 'error',
        message: 'Database is not configured',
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
        c.city AS clinic_city
      FROM doctors d
      INNER JOIN clinics c ON c.id = d.clinic_id
      ORDER BY d.id DESC`
    )

    return res.status(200).json({
      status: 'ok',
      count: rows.length,
      data: rows,
    })
  } catch (error) {
    return next(error)
  }
}

export async function createAdminDoctor(req, res, next) {
  try {
    if (!pool) {
      return res.status(503).json({
        status: 'error',
        message: 'Database is not configured',
      })
    }

    const {
      clinic_id,
      full_name,
      specialty,
      experience_years,
      price_uzs,
      working_days,
      work_start_time,
      work_end_time,
      slot_duration_minutes,
    } = req.body || {}

    const parsedClinicId = Number(clinic_id)
    if (!Number.isInteger(parsedClinicId) || parsedClinicId <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Valid clinic_id is required',
      })
    }

    if (!full_name || !String(full_name).trim() || !specialty || !String(specialty).trim()) {
      return res.status(400).json({
        status: 'error',
        message: 'full_name and specialty are required',
      })
    }

    const parsedExp = Number(experience_years)
    const parsedPrice = Number(price_uzs)
    if (!Number.isFinite(parsedExp) || parsedExp < 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Valid experience_years (>= 0) is required',
      })
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Valid price_uzs (>= 0) is required',
      })
    }

    const startTime = normalizeTime(work_start_time, '09:00')
    const endTime = normalizeTime(work_end_time, '17:00')
    if (!startTime || !endTime) {
      return res.status(400).json({
        status: 'error',
        message: 'work_start_time and work_end_time must be in HH:MM format',
      })
    }

    const slotDuration = slot_duration_minutes ? Number(slot_duration_minutes) : 30
    if (!Number.isInteger(slotDuration) || slotDuration < 10 || slotDuration > 120) {
      return res.status(400).json({
        status: 'error',
        message: 'slot_duration_minutes must be between 10 and 120',
      })
    }

    const clinicCheck = await pool.query(
      'SELECT id, name, city FROM clinics WHERE id = $1 LIMIT 1',
      [parsedClinicId]
    )
    if (clinicCheck.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Selected clinic not found',
      })
    }

    const { rows } = await pool.query(
      `INSERT INTO doctors (
        clinic_id,
        full_name,
        specialty,
        experience_years,
        price_uzs,
        working_days,
        work_start_time,
        work_end_time,
        slot_duration_minutes,
        is_active
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, true)
      RETURNING
        id,
        clinic_id,
        full_name,
        specialty,
        experience_years,
        price_uzs,
        photo_url,
        working_days,
        TO_CHAR(work_start_time, 'HH24:MI') AS work_start_time,
        TO_CHAR(work_end_time, 'HH24:MI') AS work_end_time,
        slot_duration_minutes,
        is_active,
        created_at`,
      [
        parsedClinicId,
        String(full_name).trim(),
        String(specialty).trim(),
        Math.round(parsedExp),
        Math.round(parsedPrice),
        working_days ? String(working_days).trim() : 'Mon,Tue,Wed,Thu,Fri,Sat',
        startTime,
        endTime,
        slotDuration,
      ]
    )

    return res.status(201).json({
      status: 'ok',
      data: {
        ...rows[0],
        clinic_name: clinicCheck.rows[0].name,
        clinic_city: clinicCheck.rows[0].city,
      },
    })
  } catch (error) {
    return next(error)
  }
}

export async function toggleAdminDoctor(req, res, next) {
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
      `UPDATE doctors
       SET is_active = NOT is_active
       WHERE id = $1
       RETURNING
         id,
         clinic_id,
         full_name,
         specialty,
         experience_years,
         price_uzs,
         working_days,
         TO_CHAR(work_start_time, 'HH24:MI') AS work_start_time,
         TO_CHAR(work_end_time, 'HH24:MI') AS work_end_time,
         slot_duration_minutes,
         is_active,
         created_at`,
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
