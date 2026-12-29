import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settingsController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { cached } from '../middleware/responseCache.js';

const router = Router();

router.get('/', cached, getSettings);
router.patch('/', protect, adminOnly, updateSettings);

export default router;
