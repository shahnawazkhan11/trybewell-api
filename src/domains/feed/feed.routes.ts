import { Router } from 'express';
import { createPost, getFamilyFeed } from './feed.controller';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// Route 1: Creating a post (POST /api/v1/posts)
router.post('/posts', requireAuth, createPost);

// Route 2: Fetching the feed (GET /api/v1/families/:familyId/feed)
router.get('/families/:familyId/feed', requireAuth, getFamilyFeed);

export default router;