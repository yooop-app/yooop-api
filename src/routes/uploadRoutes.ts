// routes/uploadRoutes.ts
import { Router } from 'express';
import { upload } from '../middlewares/uploadMiddleware';
import { protect } from '../middlewares/authMiddleware';
import { uploadFile } from '../controllers/uploadController';

const router = Router();

router.post('/uploads', protect, upload.single('file'), uploadFile);

export default router;
