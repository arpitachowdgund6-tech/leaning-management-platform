export interface Subject {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  is_published: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateSubjectInput {
  title: string;
  slug: string;
  description?: string;
  is_published?: boolean;
}

export interface UpdateSubjectInput {
  title?: string;
  slug?: string;
  description?: string;
  is_published?: boolean;
}

export interface SubjectListItem {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  created_at: Date;
}

export interface SubjectWithProgress extends Subject {
  total_videos: number;
  completed_videos: number;
  percent_complete: number;
}
