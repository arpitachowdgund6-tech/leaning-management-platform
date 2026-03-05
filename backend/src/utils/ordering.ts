import { query } from '../config/db';

export interface VideoWithOrder {
  id: number;
  section_id: number;
  order_index: number;
  title: string;
}

export interface SectionWithVideos {
  id: number;
  subject_id: number;
  order_index: number;
  videos: VideoWithOrder[];
}

// Get global order of all videos in a subject
// Returns videos ordered by section order_index, then video order_index
export async function getGlobalVideoOrder(subjectId: number): Promise<VideoWithOrder[]> {
  const sql = `
    SELECT v.id, v.section_id, v.order_index, v.title
    FROM videos v
    JOIN sections s ON v.section_id = s.id
    WHERE s.subject_id = ?
    ORDER BY s.order_index ASC, v.order_index ASC
  `;
  return query<VideoWithOrder>(sql, [subjectId]);
}

// Get previous and next video IDs for a given video in a subject
export async function getPrevNextVideos(
  subjectId: number,
  videoId: number
): Promise<{ previousVideoId: number | null; nextVideoId: number | null }> {
  const videos = await getGlobalVideoOrder(subjectId);
  const currentIndex = videos.findIndex(v => v.id === videoId);
  
  if (currentIndex === -1) {
    return { previousVideoId: null, nextVideoId: null };
  }
  
  const previousVideoId = currentIndex > 0 ? videos[currentIndex - 1].id : null;
  const nextVideoId = currentIndex < videos.length - 1 ? videos[currentIndex + 1].id : null;
  
  return { previousVideoId, nextVideoId };
}

// Get the prerequisite video ID for a given video
// Returns null if this is the first video in the subject
export async function getPrerequisiteVideoId(
  subjectId: number,
  videoId: number
): Promise<number | null> {
  const { previousVideoId } = await getPrevNextVideos(subjectId, videoId);
  return previousVideoId;
}

// Check if a video is unlocked for a user
// A video is unlocked if:
// 1. It has no prerequisite (first video), OR
// 2. The prerequisite video is completed by the user
export async function isVideoUnlocked(
  userId: number,
  subjectId: number,
  videoId: number
): Promise<{ unlocked: boolean; reason?: string; prerequisiteVideoId: number | null }> {
  const prerequisiteVideoId = await getPrerequisiteVideoId(subjectId, videoId);
  
  // First video in subject - always unlocked
  if (prerequisiteVideoId === null) {
    return { unlocked: true, prerequisiteVideoId: null };
  }
  
  // Check if prerequisite is completed
  const sql = `
    SELECT is_completed 
    FROM video_progress 
    WHERE user_id = ? AND video_id = ?
  `;
  const result = await query<{ is_completed: boolean }>(sql, [userId, prerequisiteVideoId]);
  
  const isCompleted = result.length > 0 && result[0].is_completed;
  
  if (isCompleted) {
    return { unlocked: true, prerequisiteVideoId };
  }
  
  return {
    unlocked: false,
    prerequisiteVideoId,
    reason: 'Complete the previous video to unlock this content',
  };
}

// Get the first unlocked video for a user in a subject
export async function getFirstUnlockedVideo(
  userId: number,
  subjectId: number
): Promise<number | null> {
  const videos = await getGlobalVideoOrder(subjectId);
  
  for (const video of videos) {
    const { unlocked } = await isVideoUnlocked(userId, subjectId, video.id);
    if (unlocked) {
      return video.id;
    }
  }
  
  return null;
}

// Get all videos with their locked status for a user in a subject
export async function getVideosWithLockStatus(
  userId: number,
  subjectId: number
): Promise<Array<VideoWithOrder & { locked: boolean; prerequisite_video_id: number | null; is_completed: boolean }>> {
  const videos = await getGlobalVideoOrder(subjectId);
  const result = [];
  
  for (const video of videos) {
    const { unlocked, prerequisiteVideoId } = await isVideoUnlocked(userId, subjectId, video.id);
    
    // Check if this video is completed
    const progressResult = await query<{ is_completed: boolean }>(
      'SELECT is_completed FROM video_progress WHERE user_id = ? AND video_id = ?',
      [userId, video.id]
    );
    const is_completed = progressResult.length > 0 && progressResult[0].is_completed;
    
    result.push({
      ...video,
      locked: !unlocked,
      prerequisite_video_id: prerequisiteVideoId,
      is_completed,
    });
  }
  
  return result;
}
