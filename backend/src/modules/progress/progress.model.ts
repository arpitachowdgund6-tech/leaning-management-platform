export interface VideoProgress {
  id: number;
  user_id: number;
  video_id: number;
  last_position_seconds: number;
  is_completed: boolean;
  completed_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface UpdateProgressInput {
  last_position_seconds: number;
  is_completed?: boolean;
}

export interface SubjectProgressSummary {
  total_videos: number;
  completed_videos: number;
  percent_complete: number;
  last_video_id: number | null;
  last_position_seconds: number | null;
}

export interface VideoProgressResponse {
  last_position_seconds: number;
  is_completed: boolean;
}
