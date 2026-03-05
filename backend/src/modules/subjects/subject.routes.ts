import { Router } from 'express';
import * as subjectController from './subject.controller';
import { authenticateToken } from '../../middleware/authMiddleware';

const router = Router();

// Public routes
router.get('/', subjectController.listSubjectsValidation, subjectController.listSubjects);
router.get('/:subjectId', subjectController.subjectIdValidation, subjectController.getSubject);

// Protected routes (require authentication)
router.get('/:subjectId/tree', authenticateToken, subjectController.subjectIdValidation, subjectController.getSubjectTree);
router.get('/:subjectId/first-video', authenticateToken, subjectController.subjectIdValidation, subjectController.getFirstVideo);

// Admin routes (for future use - no admin middleware yet)
router.post('/', subjectController.createSubjectValidation, subjectController.createSubject);
router.put('/:subjectId', subjectController.updateSubjectValidation, subjectController.updateSubject);
router.delete('/:subjectId', subjectController.subjectIdValidation, subjectController.deleteSubject);

export default router;
