import Dexie, { Table } from 'dexie';
import { 
  Job, 
  Candidate, 
  Application,
  Assessment, 
  AssessmentResponse, 
  TimelineEvent, 
  Note, 
  User,
  Interview,
  InterviewFeedback,
  TimeSlot,
  InterviewTemplate
} from '../types';

export class TalentFlowDatabase extends Dexie {
  jobs!: Table<Job>;
  candidates!: Table<Candidate>;
  applications!: Table<Application>;
  assessments!: Table<Assessment>;
  assessmentResponses!: Table<AssessmentResponse>;
  timelineEvents!: Table<TimelineEvent>;
  notes!: Table<Note>;
  users!: Table<User>;
  interviews!: Table<Interview>;
  interviewFeedback!: Table<InterviewFeedback>;
  timeSlots!: Table<TimeSlot>;
  interviewTemplates!: Table<InterviewTemplate>;

  constructor() {
    super('TalentFlowDB');
    
    this.version(1).stores({
      jobs: 'id, title, slug, status, order, createdAt',
      candidates: 'id, name, email, createdAt',
      applications: 'id, candidateId, jobId, stage, appliedAt, updatedAt',
      assessments: 'id, jobId, title, isPublished, createdAt',
      assessmentResponses: 'id, assessmentId, candidateId, submittedAt',
      timelineEvents: 'id, candidateId, type, createdAt',
      notes: 'id, candidateId, authorId, createdAt',
      users: 'id, email, name, role',
      interviews: 'id, candidateId, jobId, dateTime, status, type, createdAt',
      interviewFeedback: 'id, interviewId, interviewerId, createdAt',
      timeSlots: 'id, userId, startTime, endTime, isAvailable',
      interviewTemplates: 'id, name, type, isActive'
    });
  }
}

export const db = new TalentFlowDatabase();
