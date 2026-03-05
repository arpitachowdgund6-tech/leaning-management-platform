export interface Section {
  id: number;
  subject_id: number;
  title: string;
  order_index: number;
  created_at: Date;
  updated_at: Date;
}

export interface CreateSectionInput {
  subject_id: number;
  title: string;
  order_index: number;
}

export interface UpdateSectionInput {
  title?: string;
  order_index?: number;
}
