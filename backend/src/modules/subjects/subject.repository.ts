import { query, queryOne, insert, execute } from '../../config/db';
import { Subject, CreateSubjectInput, UpdateSubjectInput, SubjectListItem } from './subject.model';

export async function findAll(
  page: number = 1,
  pageSize: number = 20,
  searchQuery?: string
): Promise<{ subjects: SubjectListItem[]; total: number }> {
  const offset = (page - 1) * pageSize;
  
  let whereClause = 'WHERE is_published = true';
  const params: any[] = [];
  
  if (searchQuery) {
    whereClause += ' AND (title LIKE ? OR description LIKE ?)';
    params.push(`%${searchQuery}%`, `%${searchQuery}%`);
  }
  
  // Get total count
  const countResult = await queryOne<{ total: number }>(
    `SELECT COUNT(*) as total FROM subjects ${whereClause}`,
    params
  );
  const total = countResult?.total || 0;
  
  // Get subjects
  const subjects = await query<SubjectListItem>(
    `SELECT id, title, slug, description, created_at 
     FROM subjects 
     ${whereClause}
     ORDER BY created_at DESC 
     LIMIT ${pageSize} OFFSET ${offset}`,
    params
  );
  
  return { subjects, total };
}

export async function findById(id: number): Promise<Subject | null> {
  return queryOne<Subject>('SELECT * FROM subjects WHERE id = ?', [id]);
}

export async function findBySlug(slug: string): Promise<Subject | null> {
  return queryOne<Subject>('SELECT * FROM subjects WHERE slug = ?', [slug]);
}

export async function create(input: CreateSubjectInput): Promise<number> {
  return insert(
    'INSERT INTO subjects (title, slug, description, is_published) VALUES (?, ?, ?, ?)',
    [input.title, input.slug, input.description || null, input.is_published ?? false]
  );
}

export async function update(id: number, input: UpdateSubjectInput): Promise<boolean> {
  const fields: string[] = [];
  const values: any[] = [];
  
  if (input.title !== undefined) {
    fields.push('title = ?');
    values.push(input.title);
  }
  if (input.slug !== undefined) {
    fields.push('slug = ?');
    values.push(input.slug);
  }
  if (input.description !== undefined) {
    fields.push('description = ?');
    values.push(input.description);
  }
  if (input.is_published !== undefined) {
    fields.push('is_published = ?');
    values.push(input.is_published);
  }
  
  if (fields.length === 0) return false;
  
  values.push(id);
  const affectedRows = await execute(
    `UPDATE subjects SET ${fields.join(', ')} WHERE id = ?`,
    values
  );
  
  return affectedRows > 0;
}

export async function remove(id: number): Promise<boolean> {
  const affectedRows = await execute('DELETE FROM subjects WHERE id = ?', [id]);
  return affectedRows > 0;
}

export async function existsBySlug(slug: string, excludeId?: number): Promise<boolean> {
  let sql = 'SELECT 1 FROM subjects WHERE slug = ?';
  const params: any[] = [slug];
  
  if (excludeId) {
    sql += ' AND id != ?';
    params.push(excludeId);
  }
  
  const result = await queryOne(sql, params);
  return !!result;
}
