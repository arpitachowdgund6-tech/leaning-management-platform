import { query, queryOne, insert, execute } from '../../config/db';
import { Video, CreateVideoInput, UpdateVideoInput, VideoWithProgress, VideoWithMeta } from './video.model';

export async function findBySectionId(sectionId: number): Promise<Video[]> {
  return query<Video>(
    'SELECT * FROM videos WHERE section_id = ? ORDER BY order_index ASC',
    [sectionId]
  );
}

export async function findBySectionIdWithProgress(sectionId: number, userId: number): Promise<VideoWithProgress[]> {
  return query<VideoWithProgress>(
    `SELECT v.*, 
            COALESCE(vp.last_position_seconds, 0) as last_position_seconds,
            COALESCE(vp.is_completed, false) as is_completed
     FROM videos v
     LEFT JOIN video_progress vp ON v.id = vp.video_id AND vp.user_id = ?
     WHERE v.section_id = ?
     ORDER BY v.order_index ASC`,
    [userId, sectionId]
  );
}

export async function findById(id: number): Promise<Video | null> {
  return queryOne<Video>('SELECT * FROM videos WHERE id = ?', [id]);
}

export async function findByIdWithMeta(id: number): Promise<VideoWithMeta | null> {
  return queryOne<VideoWithMeta>(
    `SELECT v.*, s.title as section_title, sub.id as subject_id, sub.title as subject_title
     FROM videos v
     JOIN sections s ON v.section_id = s.id
     JOIN subjects sub ON s.subject_id = sub.id
     WHERE v.id = ?`,
    [id]
  );
}

export async function findByIdWithProgress(id: number, userId: number): Promise<VideoWithProgress | null> {
  return queryOne<VideoWithProgress>(
    `SELECT v.*, 
            COALESCE(vp.last_position_seconds, 0) as last_position_seconds,
            COALESCE(vp.is_completed, false) as is_completed
     FROM videos v
     LEFT JOIN video_progress vp ON v.id = vp.video_id AND vp.user_id = ?
     WHERE v.id = ?`,
    [userId, id]
  );
}

export async function create(input: CreateVideoInput): Promise<number> {
  return insert(
    'INSERT INTO videos (section_id, title, description, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)',
    [input.section_id, input.title, input.description || null, input.youtube_url, input.order_index, input.duration_seconds || null]
  );
}

export async function update(id: number, input: UpdateVideoInput): Promise<boolean> {
  const fields: string[] = [];
  const values: any[] = [];
  
  if (input.title !== undefined) {
    fields.push('title = ?');
    values.push(input.title);
  }
  if (input.description !== undefined) {
    fields.push('description = ?');
    values.push(input.description);
  }
  if (input.youtube_url !== undefined) {
    fields.push('youtube_url = ?');
    values.push(input.youtube_url);
  }
  if (input.order_index !== undefined) {
    fields.push('order_index = ?');
    values.push(input.order_index);
  }
  if (input.duration_seconds !== undefined) {
    fields.push('duration_seconds = ?');
    values.push(input.duration_seconds);
  }
  
  if (fields.length === 0) return false;
  
  values.push(id);
  const affectedRows = await execute(
    `UPDATE videos SET ${fields.join(', ')} WHERE id = ?`,
    values
  );
  
  return affectedRows > 0;
}

export async function remove(id: number): Promise<boolean> {
  const affectedRows = await execute('DELETE FROM videos WHERE id = ?', [id]);
  return affectedRows > 0;
}

export async function getMaxOrderIndex(sectionId: number): Promise<number> {
  const result = await queryOne<{ max_index: number }>(
    'SELECT MAX(order_index) as max_index FROM videos WHERE section_id = ?',
    [sectionId]
  );
  return result?.max_index || 0;
}
