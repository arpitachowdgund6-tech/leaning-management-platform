import { Request, Response } from 'express';
import { validationResult, body, param, query } from 'express-validator';
import * as subjectService from './subject.service';
import * as sectionRepository from '../sections/section.repository';
import { Section } from '../sections/section.model';
import { getVideosWithLockStatus, getFirstUnlockedVideo } from '../../utils/ordering';
import { asyncHandler } from '../../middleware/errorHandler';

// Validation rules
export const listSubjectsValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('pageSize').optional().isInt({ min: 1, max: 100 }).withMessage('Page size must be between 1 and 100'),
  query('q').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Search query must be between 1 and 100 characters'),
];

export const createSubjectValidation = [
  body('title').trim().isLength({ min: 1, max: 255 }).withMessage('Title is required and must be less than 255 characters'),
  body('slug').trim().isLength({ min: 1, max: 255 }).matches(/^[a-z0-9-]+$/).withMessage('Slug must be lowercase alphanumeric with hyphens only'),
  body('description').optional().trim(),
  body('is_published').optional().isBoolean().withMessage('is_published must be a boolean'),
];

export const updateSubjectValidation = [
  param('subjectId').isInt({ min: 1 }).withMessage('Subject ID must be a positive integer'),
  body('title').optional().trim().isLength({ min: 1, max: 255 }),
  body('slug').optional().trim().isLength({ min: 1, max: 255 }).matches(/^[a-z0-9-]+$/),
  body('description').optional().trim(),
  body('is_published').optional().isBoolean(),
];

export const subjectIdValidation = [
  param('subjectId').isInt({ min: 1 }).withMessage('Subject ID must be a positive integer'),
];

// List subjects (public)
export const listSubjects = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ error: 'Validation failed', details: errors.array() });
    return;
  }

  const page = parseInt(req.query.page as string) || 1;
  const pageSize = parseInt(req.query.pageSize as string) || 20;
  const searchQuery = req.query.q as string | undefined;

  const result = await subjectService.listSubjects(page, pageSize, searchQuery);
  res.json(result);
});

// Get subject by ID (public)
export const getSubject = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ error: 'Validation failed', details: errors.array() });
    return;
  }

  const subjectId = parseInt(req.params.subjectId);
  const subject = await subjectService.getSubjectById(subjectId);

  if (!subject) {
    res.status(404).json({ error: 'Subject not found' });
    return;
  }

  res.json({ subject });
});

// Get subject tree with sections, videos, and progress (auth required)
export const getSubjectTree = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ error: 'Validation failed', details: errors.array() });
    return;
  }

  const subjectId = parseInt(req.params.subjectId);
  const userId = req.user!.id;

  // Get subject
  const subject = await subjectService.getSubjectById(subjectId);
  if (!subject) {
    res.status(404).json({ error: 'Subject not found' });
    return;
  }

  // Get all sections for this subject
  const sections = await sectionRepository.findBySubjectId(subjectId);

  // Get all videos with lock status for this user
  const videosWithStatus = await getVideosWithLockStatus(userId, subjectId);

  // Build tree structure
  const treeSections = sections.map((section: Section) => {
    const sectionVideos = videosWithStatus
      .filter(v => v.section_id === section.id)
      .map(v => ({
        id: v.id,
        title: v.title,
        order_index: v.order_index,
        locked: v.locked,
        is_completed: v.is_completed,
      }));

    return {
      id: section.id,
      title: section.title,
      order_index: section.order_index,
      videos: sectionVideos,
    };
  });

  res.json({
    id: subject.id,
    title: subject.title,
    slug: subject.slug,
    description: subject.description,
    sections: treeSections,
  });
});

// Get first unlocked video for a subject
export const getFirstVideo = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ error: 'Validation failed', details: errors.array() });
    return;
  }

  const subjectId = parseInt(req.params.subjectId);
  const userId = req.user!.id;

  const subject = await subjectService.getSubjectById(subjectId);
  if (!subject) {
    res.status(404).json({ error: 'Subject not found' });
    return;
  }

  const firstVideoId = await getFirstUnlockedVideo(userId, subjectId);

  if (!firstVideoId) {
    res.status(404).json({ error: 'No unlocked videos found' });
    return;
  }

  res.json({ video_id: firstVideoId });
});

// Create subject (admin only - placeholder for future)
export const createSubject = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ error: 'Validation failed', details: errors.array() });
    return;
  }

  const { title, slug, description, is_published } = req.body;
  const subject = await subjectService.createSubject({
    title,
    slug,
    description,
    is_published,
  });

  res.status(201).json({ subject });
});

// Update subject (admin only - placeholder for future)
export const updateSubject = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ error: 'Validation failed', details: errors.array() });
    return;
  }

  const subjectId = parseInt(req.params.subjectId);
  const { title, slug, description, is_published } = req.body;

  const subject = await subjectService.updateSubject(subjectId, {
    title,
    slug,
    description,
    is_published,
  });

  res.json({ subject });
});

// Delete subject (admin only - placeholder for future)
export const deleteSubject = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ error: 'Validation failed', details: errors.array() });
    return;
  }

  const subjectId = parseInt(req.params.subjectId);
  await subjectService.deleteSubject(subjectId);

  res.status(204).send();
});
