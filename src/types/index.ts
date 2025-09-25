// Core types for the TalentFlow application
export * from './interview';

export interface Job {
  id: string;
  title: string;
  slug: string;
  status: 'active' | 'archived';
  tags: string[];
  order: number;
  description?: string;
  requirements?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone?: string;
  resume?: string;
  applications: Application[];
  notes: Note[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Application {
  id: string;
  candidateId: string;
  jobId: string;
  stage: ApplicationStage;
  appliedAt: Date;
  updatedAt: Date;
}

export type ApplicationStage = 'applied' | 'screening' | 'interview' | 'offer' | 'hired' | 'rejected';

export interface Note {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  mentions: string[];
  createdAt: Date;
  candidateId: string;
}

export interface TimelineEvent {
  id: string;
  candidateId: string;
  type: 'stage_change' | 'note_added' | 'assessment_completed' | 'interview_scheduled' | 'interview_completed';
  fromStage?: string;
  toStage?: string;
  description: string;
  createdAt: Date;
  authorId: string;
  authorName: string;
}

export interface Assessment {
  id: string;
  jobId: string;
  title: string;
  description?: string;
  sections: AssessmentSection[];
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AssessmentSection {
  id: string;
  title: string;
  description?: string;
  questions: Question[];
  order: number;
}

export interface Question {
  id: string;
  type: 'single-choice' | 'multi-choice' | 'short-text' | 'long-text' | 'numeric' | 'file-upload';
  title: string;
  description?: string;
  required: boolean;
  options?: QuestionOption[];
  validation?: QuestionValidation;
  conditionalLogic?: ConditionalLogic;
  order: number;
}

export interface QuestionOption {
  id: string;
  value: string;
  label: string;
}

export interface QuestionValidation {
  minLength?: number;
  maxLength?: number;
  minValue?: number;
  maxValue?: number;
  pattern?: string;
}

export interface ConditionalLogic {
  dependsOn: string; // question ID
  showWhen: 'equals' | 'not_equals' | 'contains';
  value: string | string[];
}

export interface AssessmentResponse {
  id: string;
  assessmentId: string;
  candidateId: string;
  responses: { [questionId: string]: any };
  submittedAt: Date;
  score?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'hr' | 'recruiter' | 'manager';
}

// API Response types
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Filter and search types
export interface JobFilters {
  search?: string;
  status?: 'active' | 'archived' | 'all';
  tags?: string[];
  page?: number;
  pageSize?: number;
  sort?: 'title' | 'createdAt' | 'order';
  sortOrder?: 'asc' | 'desc';
}

export interface CandidateFilters {
  search?: string;
  stage?: ApplicationStage | 'all';
  jobId?: string;
  page?: number;
  pageSize?: number;
  sort?: string;
  sortOrder?: 'asc' | 'desc';
}

// Drag and drop types
export interface ReorderJobRequest {
  jobId: string;
  fromOrder: number;
  toOrder: number;
}

export interface DragResult {
  success: boolean;
  error?: string;
}
