import { Router } from 'express';
import * as videoController from './video.controller';
import { authenticateToken } from '../../middleware/authMiddleware';

const router = Router();

// Protected routes (require authentication)
router.get('/:videoId', authenticateToken, videoController.videoIdValidation, videoController.getVideo);

// Admin routes (for future use)
router.post('/', videoController.createVideoValidation, videoController.createVideo);
router.put('/:videoId', videoController.updateVideoValidation, videoController.updateVideo);
router.delete('/:videoId', videoController.videoIdValidation, videoController.deleteVideo);

export default router;
