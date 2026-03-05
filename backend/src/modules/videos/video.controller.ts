import { Request, Response } from 'express';
import { validationResult, body, param } from 'express-validator';
import * as videoService from './video.service';
import { asyncHandler } from '../../middleware/errorHandler';

// Validation rules
export const videoIdValidation = [
  param('videoId').isInt({ min: 1 }).withMessage('Video ID must be a positive integer'),
];

export const createVideoValidation = [
  body('section_id').isInt({ min: 1 }).withMessage('Section ID must be a positive integer'),
  body('title').trim().isLength({ min: 1, max: 255 }).withMessage('Title is required and must be less than 255 characters'),
  body('description').optional().trim(),
  body('youtube_url').trim().isURL().withMessage('Valid YouTube URL is required'),
  body('order_index').isInt({ min: 0 }).withMessage('Order index must be a non-negative integer'),
  body('duration_seconds').optional().isInt({ min: 0 }).withMessage('Duration must be a non-negative integer'),
];

export const updateVideoValidation = [
  param('videoId').isInt({ min: 1 }).withMessage('Video ID must be a positive integer'),
  body('title').optional().trim().isLength({ min: 1, max: 255 }),
  body('description').optional().trim(),
  body('youtube_url').optional().trim().isURL(),
  body('order_index').optional().isInt({ min: 0 }),
  body('duration_seconds').optional().isInt({ min: 0 }),
];

// Get video by ID (protected - requires auth)
export const getVideo = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ error: 'Validation failed', details: errors.array() });
    return;
  }

  const videoId = parseInt(req.params.videoId);
  const userId = req.user!.id;

  const result = await videoService.getVideoDetail(videoId, userId);
  res.json(result);
});

// Create video (admin only - placeholder)
export const createVideo = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ error: 'Validation failed', details: errors.array() });
    return;
  }

  const { section_id, title, description, youtube_url, order_index, duration_seconds } = req.body;
  const video = await videoService.createVideo({
    section_id,
    title,
    description,
    youtube_url,
    order_index,
    duration_seconds,
  });

  res.status(201).json({ video });
});

// Update video (admin only - placeholder)
export const updateVideo = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ error: 'Validation failed', details: errors.array() });
    return;
  }

  const videoId = parseInt(req.params.videoId);
  const { title, description, youtube_url, order_index, duration_seconds } = req.body;

  const video = await videoService.updateVideo(videoId, {
    title,
    description,
    youtube_url,
    order_index,
    duration_seconds,
  });

  res.json({ video });
});

// Delete video (admin only - placeholder)
export const deleteVideo = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ error: 'Validation failed', details: errors.array() });
    return;
  }

  const videoId = parseInt(req.params.videoId);
  await videoService.deleteVideo(videoId);

  res.status(204).send();
});
