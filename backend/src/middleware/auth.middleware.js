import jwt from 'jsonwebtoken'

export function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || ''
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      status: 'error',
      message: 'Authentication token is required',
    })
  }

  const token = authHeader.slice(7).trim()
  const secret = process.env.JWT_SECRET

  if (!secret) {
    return res.status(500).json({
      status: 'error',
      message: 'JWT_SECRET is not configured on the server',
    })
  }

  try {
    const decoded = jwt.verify(token, secret)
    if (decoded.role !== 'admin') {
      return res.status(403).json({
        status: 'error',
        message: 'Admin access required',
      })
    }
    req.user = decoded
    return next()
  } catch {
    return res.status(401).json({
      status: 'error',
      message: 'Invalid or expired authentication token',
    })
  }
}
