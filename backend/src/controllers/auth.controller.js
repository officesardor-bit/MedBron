import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import pool from '../config/db.js'

export async function login(req, res, next) {
  try {
    if (!pool) {
      return res.status(503).json({
        status: 'error',
        message: 'Database is not configured',
      })
    }

    const { phone, password } = req.body || {}
    if (!phone || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Telefon raqami va parol kiritilishi shart',
      })
    }

    const secret = process.env.JWT_SECRET
    if (!secret) {
      return res.status(500).json({
        status: 'error',
        message: 'JWT_SECRET is not configured on the server',
      })
    }

    const cleanPhone = String(phone).trim()

    const { rows } = await pool.query(
      `SELECT id, full_name, phone, password_hash, role
       FROM users
       WHERE REGEXP_REPLACE(phone, '[^0-9]', '', 'g') =
             REGEXP_REPLACE($1, '[^0-9]', '', 'g')
       LIMIT 1`,
      [cleanPhone]
    )

    if (rows.length === 0) {
      return res.status(401).json({
        status: 'error',
        message: "Telefon raqami yoki parol noto'g'ri",
      })
    }

    const user = rows[0]
    if (!user.password_hash) {
      return res.status(401).json({
        status: 'error',
        message: "Telefon raqami yoki parol noto'g'ri",
      })
    }

    const isMatch = await bcrypt.compare(String(password), user.password_hash)
    if (!isMatch) {
      return res.status(401).json({
        status: 'error',
        message: "Telefon raqami yoki parol noto'g'ri",
      })
    }

    if (user.role !== 'admin') {
      return res.status(403).json({
        status: 'error',
        message: 'Faqat klinika adminlari kirishi mumkin',
      })
    }

    const token = jwt.sign(
      {
        id: user.id,
        full_name: user.full_name,
        phone: user.phone,
        role: user.role,
      },
      secret,
      { expiresIn: '7d' }
    )

    return res.status(200).json({
      status: 'ok',
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        phone: user.phone,
        role: user.role,
      },
    })
  } catch (error) {
    return next(error)
  }
}

export async function getMe(req, res, next) {
  try {
    if (!pool) {
      return res.status(503).json({
        status: 'error',
        message: 'Database is not configured',
      })
    }

    const { rows } = await pool.query(
      `SELECT id, full_name, phone, role, created_at
       FROM users
       WHERE id = $1
       LIMIT 1`,
      [req.user.id]
    )

    if (rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      })
    }

    return res.status(200).json({
      status: 'ok',
      user: rows[0],
    })
  } catch (error) {
    return next(error)
  }
}
