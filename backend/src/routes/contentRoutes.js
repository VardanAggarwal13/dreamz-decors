import { Router } from 'express';
import { getContent, listContent, putContent } from '../controllers/contentController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { cached } from '../middleware/responseCache.js';

const router = Router();

// Admin
router.get('/', protect, adminOnly, listContent);
router.put('/:key', protect, adminOnly, putContent);

// Public
router.get('/:key', cached, getContent);

export default router;
