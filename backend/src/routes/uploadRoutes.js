import { Router } from 'express';
import { upload } from '../middleware/upload.js';
import { uploadSingle, uploadMultiple, deleteImage } from '../controllers/uploadController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

router.use(protect, adminOnly);

router.post('/single', upload.single('image'), uploadSingle);
router.post('/multiple', upload.array('images', 25), uploadMultiple);
router.delete('/', deleteImage);

export default router;
