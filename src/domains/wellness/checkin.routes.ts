import { Router } from 'express';
import { submitCheckin } from './checkin.controller';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// Notice we use the mock auth middleware because only logged-in users can submit data!
router.post('/', requireAuth, submitCheckin);

export default router;