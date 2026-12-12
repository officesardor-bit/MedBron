import { Router } from 'express'
import {
  createAppointment,
  getAppointments,
  updateAppointmentStatus,
  verifyAppointmentByToken,
} from '../controllers/appointments.controller.js'

const router = Router()

router.post('/', createAppointment)
router.get('/', getAppointments)
router.get('/verify/:token', verifyAppointmentByToken)
router.patch('/:id/status', updateAppointmentStatus)

export default router
