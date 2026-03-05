import { query, queryOne, insert, execute } from '../../config/db';
import { Section, CreateSectionInput, UpdateSectionInput } from './section.model';

export async function findBySubjectId(subjectId: number): Promise<Section[]> {
  return query<Section>(
    'SELECT * FROM sections WHERE subject_id = ? ORDER BY order_index ASC',
    [subjectId]
  );
}

export async function findById(id: number): Promise<Section | null> {
  return queryOne<Section>('SELECT * FROM sections WHERE id = ?', [id]);
}

export async function create(input: CreateSectionInput): Promise<number> {
  return insert(
    'INSERT INTO sections (subject_id, title, order_index) VALUES (?, ?, ?)',
    [input.subject_id, input.title, input.order_index]
  );
}

export async function update(id: number, input: UpdateSectionInput): Promise<boolean> {
  const fields: string[] = [];
  const values: any[] = [];
  
  if (input.title !== undefined) {
    fields.push('title = ?');
    values.push(input.title);
  }
  if (input.order_index !== undefined) {
    fields.push('order_index = ?');
    values.push(input.order_index);
  }
  
  if (fields.length === 0) return false;
  
  values.push(id);
  const affectedRows = await execute(
    `UPDATE sections SET ${fields.join(', ')} WHERE id = ?`,
    values
  );
  
  return affectedRows > 0;
}

export async function remove(id: number): Promise<boolean> {
  const affectedRows = await execute('DELETE FROM sections WHERE id = ?', [id]);
  return affectedRows > 0;
}

export async function getMaxOrderIndex(subjectId: number): Promise<number> {
  const result = await queryOne<{ max_index: number }>(
    'SELECT MAX(order_index) as max_index FROM sections WHERE subject_id = ?',
    [subjectId]
  );
  return result?.max_index || 0;
}
