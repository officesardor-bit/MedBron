import crypto from 'node:crypto'
import pool from '../config/db.js'
import {
  notifyAdminNewAppointment,
  notifyPatientAppointment,
} from '../services/telegram.service.js'

const VALID_STATUSES = ['pending', 'confirmed', 'cancelled', 'completed']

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

function normalizeTime(timeStr) {
  const trimmed = String(timeStr || '').trim()
  const match = trimmed.match(/^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/)
  if (!match) return null
  return `${match[1]}:${match[2]}`
} function generateQrToken() {
  return `MEDBRON-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
}

export async function createAppointment(req, res, next) {
  try {
    if (!pool) {
      return res.status(503).json({
        status: 'error',
        message: 'Database is not configured',
      })
    }

    const {
      patient_name,
      patient_phone,
      doctor_id,
      appointment_date,
      appointment_time,
      notes,
      user_id,
      patient_telegram_id,
    } = req.body || {}

    if (
      !patient_name ||
      !String(patient_name).trim() ||
      !patient_phone ||
      !String(patient_phone).trim() ||
      doctor_id === undefined ||
      !appointment_date ||
      !appointment_time
    ) {
      return res.status(400).json({
        status: 'error',
        message:
          'patient_name, patient_phone, doctor_id, appointment_date, and appointment_time are required',
      })
    }

    const parsedDoctorId = Number(doctor_id)
    if (!Number.isInteger(parsedDoctorId) || parsedDoctorId <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid doctor_id',
      })
    }

    const cleanDate = String(appointment_date).trim()
    if (!isValidIsoDate(cleanDate)) {
      return res.status(400).json({
        status: 'error',
        message: 'appointment_date must be a valid YYYY-MM-DD date',
      })
    }

    const cleanTime = normalizeTime(appointment_time)
    if (!cleanTime) {
      return res.status(400).json({
        status: 'error',
        message: 'appointment_time must be in HH:MM format',
      })
    }

    const doctorResult = await pool.query(
      `SELECT
        d.id,
        d.clinic_id,
        d.full_name AS doctor_name,
        d.specialty,
        d.price_uzs,
        d.is_active,
        c.name AS clinic_name,
        c.address AS clinic_address,
        c.city AS clinic_city,
        c.phone AS clinic_phone,
     c.telegram_chat_id AS clinic_telegram_chat_id
      FROM doctors d
      INNER JOIN clinics c ON c.id = d.clinic_id
      WHERE d.id = $1`,
      [parsedDoctorId]
    )

    if (doctorResult.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Doctor not found',
      })
    }

    const doctor = doctorResult.rows[0]
    if (!doctor.is_active) {
      return res.status(400).json({
        status: 'error',
        message: 'Doctor is currently inactive',
      })
    }

    const qrCodeToken = generateQrToken()

    const cleanPatientTelegramId = patient_telegram_id
      ? String(patient_telegram_id).trim()
      : null

    const insertResult = await pool.query(
      `INSERT INTO appointments (
     patient_name,
     patient_phone,
     user_id,
     patient_telegram_id,
     doctor_id,
     appointment_date,
     appointment_time,
     status,
     qr_code_token,
     notes
   )
   VALUES ($1, $2, $3, $4, $5, $6, $7, 'confirmed', $8, $9)
   RETURNING
     id,
     patient_name,
     patient_phone,
     user_id,
     patient_telegram_id,
     doctor_id,
     TO_CHAR(appointment_date, 'YYYY-MM-DD') AS appointment_date,
     TO_CHAR(appointment_time, 'HH24:MI') AS appointment_time,
     status,
     qr_code_token,
     notes,
     created_at`,
      [
        String(patient_name).trim(),
        String(patient_phone).trim(),
        user_id ? Number(user_id) : null,
        cleanPatientTelegramId,
        parsedDoctorId,
        cleanDate,
        cleanTime,
        qrCodeToken,
        notes ? String(notes).trim() : null,
      ]
    )
    const createdAppointment = insertResult.rows[0]

    const queueResult = await pool.query(
      `SELECT COUNT(*)::int AS queue_ahead
       FROM appointments
       WHERE doctor_id = $1
         AND appointment_date = $2
         AND appointment_time < $3
         AND status IN ('pending', 'confirmed')`,
      [parsedDoctorId, cleanDate, cleanTime]
    )

    notifyAdminNewAppointment({
      id: createdAppointment.id,
      patientName: createdAppointment.patient_name,
      phone: createdAppointment.patient_phone,
      clinicName: doctor.clinic_name,
      clinicChatId: doctor.clinic_telegram_chat_id,
      doctorName: doctor.doctor_name,
      date: createdAppointment.appointment_date,
      time: createdAppointment.appointment_time,
      patientTelegramId: createdAppointment.patient_telegram_id,
      qrToken: createdAppointment.qr_code_token,
      queueAhead: queueResult.rows[0]?.queue_ahead ?? 0,
      notes: [
        createdAppointment.notes,
        createdAppointment.qr_code_token
          ? `QR: ${createdAppointment.qr_code_token}`
          : null,
      ]
        .filter(Boolean)
        .join(' | '),
    }).catch((err) => {
      console.error('Telegram xabarnoma xatosi:', err.message)
    })

    notifyPatientAppointment({
      patientTelegramId: createdAppointment.patient_telegram_id,
      clinicName: doctor.clinic_name,
      doctorName: doctor.doctor_name,
      date: createdAppointment.appointment_date,
      time: createdAppointment.appointment_time,
      qrToken: createdAppointment.qr_code_token,
      queueAhead: queueResult.rows[0]?.queue_ahead ?? 0,
    }).catch((err) => {
      console.error('Bemorga Telegram xabarnoma xatosi:', err.message)
    })
    return res.status(201).json({
      status: 'ok',
      data: {
        ...createdAppointment,
        queue_ahead: queueResult.rows[0]?.queue_ahead ?? 0,
        doctor_name: doctor.doctor_name,
        specialty: doctor.specialty,
        price_uzs: doctor.price_uzs,
        clinic_id: doctor.clinic_id,
        clinic_name: doctor.clinic_name,
        clinic_address: doctor.clinic_address,
        clinic_city: doctor.clinic_city,
        clinic_phone: doctor.clinic_phone,
      },
    })
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        status: 'error',
        message: 'This time slot is already booked',
      })
    }
    return next(error)
  }
}

export async function getAppointments(req, res, next) {
  try {
    if (!pool) {
      return res.status(503).json({
        status: 'error',
        message: 'Database is not configured',
      })
    }

    const phone = String(req.query.phone || '').trim()
    if (!phone) {
      return res.status(400).json({
        status: 'error',
        message: "Query parameter 'phone' is required",
      })
    }

    const { rows } = await pool.query(
      `SELECT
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
        CASE
          WHEN a.status IN ('pending', 'confirmed') THEN (
            SELECT COUNT(*)::int
            FROM appointments q
            WHERE q.doctor_id = a.doctor_id
              AND q.appointment_date = a.appointment_date
              AND q.appointment_time < a.appointment_time
              AND q.status IN ('pending', 'confirmed')
          )
          ELSE 0
        END AS queue_ahead,
        d.full_name AS doctor_name,
        d.specialty,
        d.price_uzs,
        c.id AS clinic_id,
        c.name AS clinic_name,
        c.address AS clinic_address,
        c.city AS clinic_city,
        c.phone AS clinic_phone
      FROM appointments a
      INNER JOIN doctors d ON d.id = a.doctor_id
      INNER JOIN clinics c ON c.id = d.clinic_id
      WHERE REGEXP_REPLACE(a.patient_phone, '[^0-9]', '', 'g') =
            REGEXP_REPLACE($1, '[^0-9]', '', 'g')
      ORDER BY a.created_at DESC, a.id DESC`,
      [phone]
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

export async function verifyAppointmentByToken(req, res, next) {
  try {
    if (!pool) {
      return res.status(503).json({
        status: 'error',
        message: 'Database is not configured',
      })
    }

    const token = String(req.params.token || '').trim()
    if (!token) {
      return res.status(400).json({
        status: 'error',
        message: 'QR token is required',
      })
    }

    const { rows } = await pool.query(
      `SELECT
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
        CASE
          WHEN a.status IN ('pending', 'confirmed') THEN (
            SELECT COUNT(*)::int
            FROM appointments q
            WHERE q.doctor_id = a.doctor_id
              AND q.appointment_date = a.appointment_date
              AND q.appointment_time < a.appointment_time
              AND q.status IN ('pending', 'confirmed')
          )
          ELSE 0
        END AS queue_ahead,
        d.full_name AS doctor_name,
        d.specialty,
        d.price_uzs,
        c.id AS clinic_id,
        c.name AS clinic_name,
        c.address AS clinic_address,
        c.city AS clinic_city,
        c.phone AS clinic_phone
      FROM appointments a
      INNER JOIN doctors d ON d.id = a.doctor_id
      INNER JOIN clinics c ON c.id = d.clinic_id
      WHERE a.qr_code_token = $1
      LIMIT 1`,
      [token]
    )

    if (rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Appointment not found for this QR token',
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

export async function updateAppointmentStatus(req, res, next) {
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
        message: `Invalid status. Allowed values: ${VALID_STATUSES.join(', ')}`,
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
         user_id,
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