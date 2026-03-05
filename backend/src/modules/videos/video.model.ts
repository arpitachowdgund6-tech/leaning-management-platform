export interface Video {
  id: number;
  section_id: number;
  title: string;
  description: string | null;
  youtube_url: string;
  youtube_video_id: string;
  order_index: number;
  duration_seconds: number | null;
  created_at: Date;
  updated_at: Date;
}

export interface VideoWithProgress extends Video {
  last_position_seconds: number;
  is_completed: boolean;
}

export interface CreateVideoInput {
  section_id: number;
  title: string;
  description?: string;
  youtube_url: string;
  order_index: number;
  duration_seconds?: number;
}

export interface UpdateVideoInput {
  title?: string;
  description?: string;
  youtube_url?: string;
  order_index?: number;
  duration_seconds?: number;
}

export interface VideoNavigation {
  previous_video_id: number | null;
  next_video_id: number | null;
}

export interface VideoWithMeta extends Video {
  section_title: string;
  subject_id: number;
  subject_title: string;
}
