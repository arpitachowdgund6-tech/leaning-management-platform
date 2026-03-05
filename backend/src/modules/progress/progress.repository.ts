import { query, queryOne, insert, execute } from '../../config/db';
import { VideoProgress, UpdateProgressInput } from './progress.model';

export async function findByUserAndVideo(
  userId: number,
  videoId: number
): Promise<VideoProgress | null> {
  return queryOne<VideoProgress>(
    'SELECT * FROM video_progress WHERE user_id = ? AND video_id = ?',
    [userId, videoId]
  );
}

export async function upsert(
  userId: number,
  videoId: number,
  input: UpdateProgressInput
): Promise<void> {
  const existing = await findByUserAndVideo(userId, videoId);
  
  if (existing) {
    // Update existing record
    const fields: string[] = ['last_position_seconds = ?'];
    const values: any[] = [input.last_position_seconds];
    
    if (input.is_completed !== undefined) {
      fields.push('is_completed = ?');
      values.push(input.is_completed);
      
      if (input.is_completed && !existing.is_completed) {
        fields.push('completed_at = NOW()');
      }
    }
    
    values.push(userId, videoId);
    await execute(
      `UPDATE video_progress SET ${fields.join(', ')} WHERE user_id = ? AND video_id = ?`,
      values
    );
  } else {
    // Insert new record
    const completedAt = input.is_completed ? 'NOW()' : null;
    await insert(
      `INSERT INTO video_progress (user_id, video_id, last_position_seconds, is_completed, completed_at) 
       VALUES (?, ?, ?, ?, ${completedAt})`,
      [userId, videoId, input.last_position_seconds, input.is_completed || false]
    );
  }
}

export async function getSubjectProgress(
  userId: number,
  subjectId: number
): Promise<{
  total_videos: number;
  completed_videos: number;
  last_video_id: number | null;
  last_position_seconds: number | null;
}> {
  const sql = `
    SELECT 
      COUNT(DISTINCT v.id) as total_videos,
      COUNT(DISTINCT CASE WHEN vp.is_completed = true THEN v.id END) as completed_videos,
      (SELECT vp2.video_id 
       FROM video_progress vp2 
       JOIN videos v2 ON vp2.video_id = v2.id
       JOIN sections s2 ON v2.section_id = s2.id
       WHERE vp2.user_id = ? AND s2.subject_id = ?
       ORDER BY vp2.updated_at DESC 
       LIMIT 1) as last_video_id,
      (SELECT vp2.last_position_seconds 
       FROM video_progress vp2 
       JOIN videos v2 ON vp2.video_id = v2.id
       JOIN sections s2 ON v2.section_id = s2.id
       WHERE vp2.user_id = ? AND s2.subject_id = ?
       ORDER BY vp2.updated_at DESC 
       LIMIT 1) as last_position_seconds
    FROM videos v
    JOIN sections s ON v.section_id = s.id
    LEFT JOIN video_progress vp ON v.id = vp.video_id AND vp.user_id = ?
    WHERE s.subject_id = ?
  `;
  
  const result = await queryOne<{
    total_videos: number;
    completed_videos: number;
    last_video_id: number | null;
    last_position_seconds: number | null;
  }>(sql, [userId, subjectId, userId, subjectId, userId, subjectId]);
  
  return result || {
    total_videos: 0,
    completed_videos: 0,
    last_video_id: null,
    last_position_seconds: null,
  };
}

export async function getVideoDuration(videoId: number): Promise<number | null> {
  const result = await queryOne<{ duration_seconds: number | null }>(
    'SELECT duration_seconds FROM videos WHERE id = ?',
    [videoId]
  );
  return result?.duration_seconds || null;
}
