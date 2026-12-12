import { Router } from 'express'
import {
  getDoctorById,
  getDoctors,
  getDoctorSlots,
} from '../controllers/doctors.controller.js'

const router = Router()

router.get('/', getDoctors)
router.get('/:id', getDoctorById)
router.get('/:id/slots', getDoctorSlots)

export default router
