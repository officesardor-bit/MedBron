import pool from '../config/db.js'

export async function getClinics(req, res, next) {
  try {
    if (!pool) {
      return res.status(503).json({
        status: 'error',
        message: 'Database is not configured',
      })
    }

    const { city, search } = req.query
    const conditions = []
    const params = []

    if (city && String(city).trim()) {
      params.push(String(city).trim())
      conditions.push(`LOWER(c.city) = LOWER($${params.length})`)
    }

    if (search && String(search).trim()) {
      params.push(`%${String(search).trim()}%`)
      const idx = params.length
      conditions.push(
        `(c.name ILIKE $${idx} OR c.city ILIKE $${idx} OR c.address ILIKE $${idx} OR COALESCE(c.description, '') ILIKE $${idx} OR EXISTS (
          SELECT 1 FROM doctors d2
          WHERE d2.clinic_id = c.id
            AND d2.is_active = true
            AND (d2.full_name ILIKE $${idx} OR d2.specialty ILIKE $${idx})
        ))`
      )
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    const query = `
      SELECT
        c.id,
        c.name,
        c.city,
        c.address,
        c.phone,
        c.description,
        c.logo_url,
        c.is_verified,
        c.created_at,
        COUNT(d.id)::int AS doctor_count,
        COALESCE(MIN(d.price_uzs), 0)::int AS min_price_uzs,
        COALESCE(ARRAY_REMOVE(ARRAY_AGG(DISTINCT d.specialty), NULL), '{}') AS specialties
      FROM clinics c
      LEFT JOIN doctors d
        ON d.clinic_id = c.id AND d.is_active = true
      ${whereClause}
      GROUP BY c.id
      ORDER BY c.id ASC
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

export async function getClinicById(req, res, next) {
  try {
    if (!pool) {
      return res.status(503).json({
        status: 'error',
        message: 'Database is not configured',
      })
    }

    const clinicId = Number(req.params.id)
    if (!Number.isInteger(clinicId) || clinicId <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid clinic id',
      })
    }

    const clinicResult = await pool.query(
      `SELECT id, name, city, address, phone, description, logo_url, is_verified, created_at
       FROM clinics
       WHERE id = $1`,
      [clinicId]
    )

    if (clinicResult.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Clinic not found',
      })
    }

    const doctorsResult = await pool.query(
      `SELECT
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
        created_at
      FROM doctors
      WHERE clinic_id = $1 AND is_active = true
      ORDER BY id ASC`,
      [clinicId]
    )

    return res.status(200).json({
      status: 'ok',
      data: {
        ...clinicResult.rows[0],
        doctors: doctorsResult.rows,
      },
    })
  } catch (error) {
    return next(error)
  }
}
