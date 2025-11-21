// middlewares/uploadMiddleware.ts
import multer from 'multer';

export const upload = multer({
  storage: multer.memoryStorage(), // store in memory for direct upload
  limits: { fileSize: 200 * 1024 * 1024 }, // 200MB limit
});
