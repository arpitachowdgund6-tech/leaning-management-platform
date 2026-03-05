import * as progressRepository from './progress.repository';
import * as videoRepository from '../videos/video.repository';
import { UpdateProgressInput, SubjectProgressSummary, VideoProgressResponse } from './progress.model';

// Get video progress for a user
export async function getVideoProgress(
  userId: number,
  videoId: number
): Promise<VideoProgressResponse> {
  // Verify video exists
  const video = await videoRepository.findById(videoId);
  if (!video) {
    throw Object.assign(new Error('Video not found'), { statusCode: 404 });
  }

  const progress = await progressRepository.findByUserAndVideo(userId, videoId);
  
  return {
    last_position_seconds: progress?.last_position_seconds || 0,
    is_completed: progress?.is_completed || false,
  };
}

// Update video progress
export async function updateVideoProgress(
  userId: number,
  videoId: number,
  input: UpdateProgressInput
): Promise<void> {
  // Verify video exists
  const video = await videoRepository.findById(videoId);
  if (!video) {
    throw Object.assign(new Error('Video not found'), { statusCode: 404 });
  }

  // Validate and cap position
  let position = Math.max(0, input.last_position_seconds);
  
  // Cap at duration if known
  if (video.duration_seconds && position > video.duration_seconds) {
    position = video.duration_seconds;
  }

  // If marking as completed, cap position at duration
  if (input.is_completed && video.duration_seconds) {
    position = video.duration_seconds;
  }

  await progressRepository.upsert(userId, videoId, {
    last_position_seconds: position,
    is_completed: input.is_completed,
  });
}

// Get subject progress summary
export async function getSubjectProgress(
  userId: number,
  subjectId: number
): Promise<SubjectProgressSummary> {
  const progress = await progressRepository.getSubjectProgress(userId, subjectId);
  
  const percentComplete = progress.total_videos > 0
    ? Math.round((progress.completed_videos / progress.total_videos) * 100)
    : 0;

  return {
    total_videos: progress.total_videos,
    completed_videos: progress.completed_videos,
    percent_complete: percentComplete,
    last_video_id: progress.last_video_id,
    last_position_seconds: progress.last_position_seconds,
  };
}
