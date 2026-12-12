import { Router } from 'express'
import {
  createAdminDoctor,
  getAdminAppointments,
  getAdminDoctors,
  toggleAdminDoctor,
  updateAdminAppointmentStatus,
} from '../controllers/admin.controller.js'
import { requireAdmin } from '../middleware/auth.middleware.js'

const router = Router()

router.use(requireAdmin)

router.get('/appointments', getAdminAppointments)
router.patch('/appointments/:id/status', updateAdminAppointmentStatus)
router.get('/doctors', getAdminDoctors)
router.post('/doctors', createAdminDoctor)
router.patch('/doctors/:id/toggle', toggleAdminDoctor)

export default router
