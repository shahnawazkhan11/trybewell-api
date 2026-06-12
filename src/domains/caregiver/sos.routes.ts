import { Router } from 'express';
import { triggerSos, resolveSos } from './sos.controller';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// POST /api/v1/sos
router.post('/', requireAuth, triggerSos);

// PATCH /api/v1/sos/:sosId/resolve
router.patch('/:sosId/resolve', requireAuth, resolveSos);

export default router;