import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import adminRoutes from './routes/admin.routes.js'
import appointmentsRoutes from './routes/appointments.routes.js'
import authRoutes from './routes/auth.routes.js'
import clinicsRoutes from './routes/clinics.routes.js'
import doctorsRoutes from './routes/doctors.routes.js'
import healthRoutes from './routes/health.routes.js'
import {
  handleTelegramWebhook,
  setupTelegramWebhook,
} from './services/telegram.service.js'

const app = express()
const PORT = Number(process.env.PORT) || 5000

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean)

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true)
      const normalizedOrigin = origin.trim().replace(/\/+$/, '')
      if (
        allowedOrigins.includes(normalizedOrigin) ||
        allowedOrigins.includes('*')
      ) {
        return callback(null, true)
      }
      return callback(new Error(`CORS policy blocked origin: ${origin}`))
    },
    credentials: true,
  })
)
app.use(express.json())

app.get('/', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'MedBron API',
    health: '/api/health',
  })
})

app.use('/api/health', healthRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/clinics', clinicsRoutes)
app.use('/api/doctors', doctorsRoutes)
app.use('/api/appointments', appointmentsRoutes)
app.post('/api/telegram/webhook', handleTelegramWebhook)

app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
})

app.use((err, req, res, _next) => {
  const statusCode = err.statusCode || 500
  res.status(statusCode).json({
    status: 'error',
    message: err.message || 'Internal Server Error',
  })
})

app.listen(PORT, () => {
  console.log(`MedBron backend listening on http://localhost:${PORT}`)
  setupTelegramWebhook()
})