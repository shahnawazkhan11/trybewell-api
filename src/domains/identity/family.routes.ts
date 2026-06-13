import { Router } from 'express';
import { createFamily, joinFamily, getFamilyMembers } from './family.controller';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// router.post('/', createFamily);
// router.post('/join', requireAuth, joinFamily);

// // The colon ':' tells Express that familyId is a dynamic variable
// router.get('/:familyId/members', requireAuth, getFamilyMembers);



router.get('/me', requireAuth, getFamilyMembers);
router.post('/', requireAuth, createFamily);       // <-- This handles POST /api/v1/families
router.post('/join', requireAuth, joinFamily);

export default router;