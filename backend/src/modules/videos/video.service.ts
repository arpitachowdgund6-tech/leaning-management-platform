import * as videoRepository from './video.repository';
import * as sectionRepository from '../sections/section.repository';
import { Video, CreateVideoInput, UpdateVideoInput, VideoWithMeta } from './video.model';
import { getPrevNextVideos, isVideoUnlocked } from '../../utils/ordering';

export interface VideoDetailResponse {
  video: VideoWithMeta;
  navigation: {
    previous_video_id: number | null;
    next_video_id: number | null;
  };
  locked: boolean;
  unlock_reason?: string;
}

// Get video by ID with all metadata and navigation
export async function getVideoDetail(
  videoId: number,
  userId: number
): Promise<VideoDetailResponse> {
  // Get video with metadata
  const video = await videoRepository.findByIdWithMeta(videoId);
  if (!video) {
    throw Object.assign(new Error('Video not found'), { statusCode: 404 });
  }

  // Get navigation (prev/next)
  const { previousVideoId, nextVideoId } = await getPrevNextVideos(video.subject_id, videoId);

  // Check if video is unlocked for this user
  const { unlocked, reason } = await isVideoUnlocked(userId, video.subject_id, videoId);

  return {
    video,
    navigation: {
      previous_video_id: previousVideoId,
      next_video_id: nextVideoId,
    },
    locked: !unlocked,
    unlock_reason: reason,
  };
}

// Get video with progress
export async function getVideoWithProgress(videoId: number, userId: number) {
  const video = await videoRepository.findByIdWithProgress(videoId, userId);
  if (!video) {
    throw Object.assign(new Error('Video not found'), { statusCode: 404 });
  }
  return video;
}

// Create new video
export async function createVideo(input: CreateVideoInput): Promise<Video> {
  // Verify section exists
  const section = await sectionRepository.findById(input.section_id);
  if (!section) {
    throw Object.assign(new Error('Section not found'), { statusCode: 404 });
  }

  const id = await videoRepository.create(input);
  const video = await videoRepository.findById(id);
  
  if (!video) {
    throw new Error('Failed to create video');
  }
  
  return video;
}

// Update video
export async function updateVideo(id: number, input: UpdateVideoInput): Promise<Video> {
  const existing = await videoRepository.findById(id);
  if (!existing) {
    throw Object.assign(new Error('Video not found'), { statusCode: 404 });
  }

  const updated = await videoRepository.update(id, input);
  if (!updated) {
    throw new Error('Failed to update video');
  }

  const video = await videoRepository.findById(id);
  if (!video) {
    throw new Error('Video not found after update');
  }

  return video;
}

// Delete video
export async function deleteVideo(id: number): Promise<void> {
  const existing = await videoRepository.findById(id);
  if (!existing) {
    throw Object.assign(new Error('Video not found'), { statusCode: 404 });
  }

  const deleted = await videoRepository.remove(id);
  if (!deleted) {
    throw new Error('Failed to delete video');
  }
}
