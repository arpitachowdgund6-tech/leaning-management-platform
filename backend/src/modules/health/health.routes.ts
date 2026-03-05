import { Router } from 'express';
import * as healthController from './health.controller';

const router = Router();

// Basic health check
router.get('/', healthController.healthCheck);

// Detailed health check
router.get('/detailed', healthController.detailedHealthCheck);

export default router;
