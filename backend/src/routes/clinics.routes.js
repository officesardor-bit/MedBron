import { Router } from 'express'
import { getClinicById, getClinics } from '../controllers/clinics.controller.js'

const router = Router()

router.get('/', getClinics)
router.get('/:id', getClinicById)

export default router
