import { Router } from 'express';
import { createFamily, joinFamily, getFamilyMembers } from './family.controller';
import { requireAuth } from '../../middleware/auth';

const router = Router();

router.post('/', createFamily);
router.post('/join', requireAuth, joinFamily);

// The colon ':' tells Express that familyId is a dynamic variable
router.get('/:familyId/members', requireAuth, getFamilyMembers);

export default router;