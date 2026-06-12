import { Router } from 'express';
import { addMedication, getActiveMedications, logMedication } from './medication.controller';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// POST and GET for the main medication list
router.post('/', requireAuth, addMedication);
router.get('/', requireAuth, getActiveMedications);

// POST to log a specific dose
router.post('/:medicationId/log', requireAuth, logMedication);

export default router;