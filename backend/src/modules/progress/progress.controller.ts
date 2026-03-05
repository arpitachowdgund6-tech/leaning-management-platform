import { Request, Response } from 'express';
import { validationResult, body, param } from 'express-validator';
import * as progressService from './progress.service';
import { asyncHandler } from '../../middleware/errorHandler';

// Validation rules
export const videoIdValidation = [
  param('videoId').isInt({ min: 1 }).withMessage('Video ID must be a positive integer'),
];

export const subjectIdValidation = [
  param('subjectId').isInt({ min: 1 }).withMessage('Subject ID must be a positive integer'),
];

export const updateProgressValidation = [
  param('videoId').isInt({ min: 1 }).withMessage('Video ID must be a positive integer'),
  body('last_position_seconds')
    .isInt({ min: 0 })
    .withMessage('Last position must be a non-negative integer'),
  body('is_completed').optional().isBoolean().withMessage('is_completed must be a boolean'),
];

// Get subject progress summary
export const getSubjectProgress = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ error: 'Validation failed', details: errors.array() });
    return;
  }

  const subjectId = parseInt(req.params.subjectId);
  const userId = req.user!.id;

  const progress = await progressService.getSubjectProgress(userId, subjectId);
  res.json(progress);
});

// Get video progress
export const getVideoProgress = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ error: 'Validation failed', details: errors.array() });
    return;
  }

  const videoId = parseInt(req.params.videoId);
  const userId = req.user!.id;

  const progress = await progressService.getVideoProgress(userId, videoId);
  res.json(progress);
});

// Update video progress
export const updateVideoProgress = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ error: 'Validation failed', details: errors.array() });
    return;
  }

  const videoId = parseInt(req.params.videoId);
  const userId = req.user!.id;
  const { last_position_seconds, is_completed } = req.body;

  await progressService.updateVideoProgress(userId, videoId, {
    last_position_seconds,
    is_completed,
  });

  res.json({ message: 'Progress updated successfully' });
});
