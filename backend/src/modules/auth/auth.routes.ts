import { Router } from 'express';
import * as authController from './auth.controller';
import { registerValidation, loginValidation } from './auth.validators';
import { authenticateToken } from '../../middleware/authMiddleware';

const router = Router();

// Public routes
router.post('/register', registerValidation, authController.register);
router.post('/login', loginValidation, authController.login);
router.post('/refresh', authController.refresh);

// Protected routes
router.post('/logout', authenticateToken, authController.logout);
router.get('/me', authenticateToken, authController.me);

export default router;
