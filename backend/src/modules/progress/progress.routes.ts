import { Router } from 'express';
import * as progressController from './progress.controller';
import { authenticateToken } from '../../middleware/authMiddleware';

const router = Router();

// All progress routes require authentication
router.use(authenticateToken);

// Subject progress
router.get('/subjects/:subjectId', progressController.subjectIdValidation, progressController.getSubjectProgress);

// Video progress
router.get('/videos/:videoId', progressController.videoIdValidation, progressController.getVideoProgress);
router.post('/videos/:videoId', progressController.updateProgressValidation, progressController.updateVideoProgress);

export default router;
