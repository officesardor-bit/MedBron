import { Router } from 'express'
import { testDatabaseConnection } from '../config/db.js'

const router = Router()

router.get('/', async (req, res) => {
  try {
    const dbStatus = await testDatabaseConnection()

    if (!dbStatus.connected) {
      return res.status(503).json({
        status: 'degraded',
        server: 'ok',
        database: 'disconnected',
        message: dbStatus.error,
        timestamp: new Date().toISOString(),
      })
    }

    return res.status(200).json({
      status: 'ok',
      server: 'ok',
      database: 'connected',
      dbTime: dbStatus.now,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    return res.status(503).json({
      status: 'degraded',
      server: 'ok',
      database: 'error',
      message: error.message || 'Database connection check failed',
      timestamp: new Date().toISOString(),
    })
  }
})

export default router
