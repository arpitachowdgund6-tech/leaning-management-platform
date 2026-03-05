import * as subjectRepository from './subject.repository';
import { Subject, CreateSubjectInput, UpdateSubjectInput, SubjectListItem } from './subject.model';

export interface SubjectListResponse {
  subjects: SubjectListItem[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

// List all published subjects with pagination
export async function listSubjects(
  page: number = 1,
  pageSize: number = 20,
  searchQuery?: string
): Promise<SubjectListResponse> {
  const { subjects, total } = await subjectRepository.findAll(page, pageSize, searchQuery);
  
  return {
    subjects,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

// Get subject by ID
export async function getSubjectById(id: number): Promise<Subject | null> {
  return subjectRepository.findById(id);
}

// Get subject by slug
export async function getSubjectBySlug(slug: string): Promise<Subject | null> {
  return subjectRepository.findBySlug(slug);
}

// Create new subject
export async function createSubject(input: CreateSubjectInput): Promise<Subject> {
  // Check if slug already exists
  const slugExists = await subjectRepository.existsBySlug(input.slug);
  if (slugExists) {
    throw Object.assign(new Error('Subject with this slug already exists'), { statusCode: 409 });
  }
  
  const id = await subjectRepository.create(input);
  const subject = await subjectRepository.findById(id);
  
  if (!subject) {
    throw new Error('Failed to create subject');
  }
  
  return subject;
}

// Update subject
export async function updateSubject(id: number, input: UpdateSubjectInput): Promise<Subject> {
  // Check if subject exists
  const existing = await subjectRepository.findById(id);
  if (!existing) {
    throw Object.assign(new Error('Subject not found'), { statusCode: 404 });
  }
  
  // Check slug uniqueness if being updated
  if (input.slug && input.slug !== existing.slug) {
    const slugExists = await subjectRepository.existsBySlug(input.slug, id);
    if (slugExists) {
      throw Object.assign(new Error('Subject with this slug already exists'), { statusCode: 409 });
    }
  }
  
  const updated = await subjectRepository.update(id, input);
  if (!updated) {
    throw new Error('Failed to update subject');
  }
  
  const subject = await subjectRepository.findById(id);
  if (!subject) {
    throw new Error('Subject not found after update');
  }
  
  return subject;
}

// Delete subject
export async function deleteSubject(id: number): Promise<void> {
  const existing = await subjectRepository.findById(id);
  if (!existing) {
    throw Object.assign(new Error('Subject not found'), { statusCode: 404 });
  }
  
  const deleted = await subjectRepository.remove(id);
  if (!deleted) {
    throw new Error('Failed to delete subject');
  }
}
