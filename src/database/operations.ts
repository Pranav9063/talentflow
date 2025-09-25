import { db } from './index';
import { 
  Job, 
  Candidate, 
  Application, 
  Assessment, 
  AssessmentResponse, 
  TimelineEvent, 
  Note, 
  CandidateFilters,
  Interview,
  InterviewFeedback,
  TimeSlot,
  InterviewTemplate
} from '../types';
import { v4 as uuidv4 } from 'uuid';

// Job operations
export const jobOperations = {
  async getAll(filters?: { status?: string; search?: string }) {
    let query = db.jobs.orderBy('order');
    
    if (filters?.status && filters.status !== 'all') {
      query = query.filter(job => job.status === filters.status);
    }
    
    const jobs = await query.toArray();
    
    if (filters?.search) {
      return jobs.filter(job => 
        job.title.toLowerCase().includes(filters.search!.toLowerCase()) ||
        job.tags.some(tag => tag.toLowerCase().includes(filters.search!.toLowerCase()))
      );
    }
    
    return jobs;
  },

  async getById(id: string) {
    return await db.jobs.get(id);
  },

  async create(job: Omit<Job, 'id' | 'createdAt' | 'updatedAt'>) {
    const newJob: Job = {
      ...job,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    await db.jobs.add(newJob);
    return newJob;
  },

  async update(id: string, updates: Partial<Job>) {
    await db.jobs.update(id, { ...updates, updatedAt: new Date() });
    return await db.jobs.get(id);
  },

  async delete(id: string) {
    await db.jobs.delete(id);
  },

  async reorder(jobId: string, newOrder: number) {
    await db.jobs.update(jobId, { order: newOrder });
  }
};

// Candidate operations with normalized data model
export const candidateOperations = {
  async getAll(filters?: CandidateFilters) {
    const candidates = await db.candidates.orderBy('createdAt').reverse().toArray();
    
    if (filters?.search) {
      const searchTerm = filters.search.toLowerCase();
      return candidates.filter(candidate => 
        candidate.name.toLowerCase().includes(searchTerm) ||
        candidate.email.toLowerCase().includes(searchTerm)
      );
    }
    
    return candidates;
  },

  async getById(id: string) {
    return await db.candidates.get(id);
  },

  async create(candidateData: Omit<Candidate, 'id' | 'applications' | 'notes' | 'createdAt' | 'updatedAt'>) {
    const newCandidate: Candidate = {
      ...candidateData,
      id: uuidv4(),
      applications: [],
      notes: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    await db.candidates.add(newCandidate);
    return newCandidate;
  },

  async update(id: string, updates: Partial<Candidate>) {
    const updated = { ...updates, updatedAt: new Date() };
    await db.candidates.update(id, updated);
    return await db.candidates.get(id);
  },

  async delete(id: string) {
    // Delete candidate and all related applications
    await db.applications.where('candidateId').equals(id).delete();
    await db.candidates.delete(id);
  },

  // Get candidates with their applications populated
  async getCandidateWithApplications(id: string) {
    const candidate = await db.candidates.get(id);
    if (!candidate) return null;
    
    const applications = await db.applications.where('candidateId').equals(id).toArray();
    return {
      ...candidate,
      applications
    };
  }
};

// Application operations
export const applicationOperations = {
  async getAll(filters?: { jobId?: string; candidateId?: string; stage?: string }) {
    let query = db.applications.orderBy('appliedAt').reverse();
    
    const applications = await query.toArray();
    
    return applications.filter(app => {
      if (filters?.jobId && app.jobId !== filters.jobId) return false;
      if (filters?.candidateId && app.candidateId !== filters.candidateId) return false;
      if (filters?.stage && filters.stage !== 'all' && app.stage !== filters.stage) return false;
      return true;
    });
  },

  async getById(id: string) {
    return await db.applications.get(id);
  },

  async create(applicationData: Omit<Application, 'id' | 'appliedAt' | 'updatedAt'>) {
    const newApplication: Application = {
      ...applicationData,
      id: uuidv4(),
      appliedAt: new Date(),
      updatedAt: new Date()
    };
    
    await db.applications.add(newApplication);
    
    // Create timeline event
    await timelineOperations.create({
      candidateId: newApplication.candidateId,
      type: 'stage_change',
      toStage: newApplication.stage,
      description: `Applied to job`,
      createdAt: new Date(),
      authorId: 'system',
      authorName: 'System'
    });
    
    return newApplication;
  },

  async updateStage(id: string, newStage: string, authorId: string, authorName: string) {
    const application = await db.applications.get(id);
    if (!application) throw new Error('Application not found');

    const oldStage = application.stage;
    await db.applications.update(id, { stage: newStage as any, updatedAt: new Date() });

    // Create timeline event
    await timelineOperations.create({
      candidateId: application.candidateId,
      type: 'stage_change',
      fromStage: oldStage,
      toStage: newStage,
      description: `Moved from ${oldStage} to ${newStage}`,
      createdAt: new Date(),
      authorId,
      authorName
    });
    
    return await db.applications.get(id);
  },

  async delete(id: string) {
    await db.applications.delete(id);
  },

  async bulkDelete(ids: string[]) {
    let deletedCount = 0;
    for (const id of ids) {
      try {
        await db.applications.delete(id);
        deletedCount++;
      } catch (error) {
        console.error(`Failed to delete application ${id}:`, error);
      }
    }
    return deletedCount;
  },

  // Get applications with candidate and job info
  async getApplicationsWithDetails() {
    const applications = await db.applications.toArray();
    const candidates = await db.candidates.toArray();
    const jobs = await db.jobs.toArray();
    
    return applications.map(app => ({
      ...app,
      candidate: candidates.find(c => c.id === app.candidateId),
      job: jobs.find(j => j.id === app.jobId)
    }));
  }
};

// Candidate operations - temporarily disabled due to data model refactoring
/*
export const candidateOperations = {
  async getAll(filters?: { stage?: string; search?: string; jobId?: string }) {
    let query = db.candidates.orderBy('createdAt').reverse();
    
    const candidates = await query.toArray();
    
    return candidates.filter(candidate => {
      if (filters?.stage && filters.stage !== 'all' && candidate.stage !== filters.stage) {
        return false;
      }
      
      if (filters?.jobId && candidate.jobId !== filters.jobId) {
        return false;
      }
      
      if (filters?.search) {
        const searchTerm = filters.search.toLowerCase();
        return candidate.name.toLowerCase().includes(searchTerm) ||
               candidate.email.toLowerCase().includes(searchTerm);
      }
      
      return true;
    });
  },

  async getById(id: string) {
    return await db.candidates.get(id);
  },

  async create(candidate: Omit<Candidate, 'id' | 'createdAt' | 'updatedAt' | 'notes'>) {
    const newCandidate: Candidate = {
      ...candidate,
      id: uuidv4(),
      notes: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    await db.candidates.add(newCandidate);
    return newCandidate;
  },

  async update(id: string, updates: Partial<Candidate>) {
    const updated = { ...updates, updatedAt: new Date() };
    await db.candidates.update(id, updated);
    return await db.candidates.get(id);
  },

  async updateStage(candidateId: string, newStage: Candidate['stage'], authorId: string, authorName: string) {
    const candidate = await db.candidates.get(candidateId);
    if (!candidate) throw new Error('Candidate not found');

    const oldStage = candidate.stage;
    await db.candidates.update(candidateId, { stage: newStage, updatedAt: new Date() });

    // Create timeline event
    const timelineEvent: TimelineEvent = {
      id: uuidv4(),
      candidateId,
      type: 'stage_change',
      fromStage: oldStage,
      toStage: newStage,
      description: `Moved from ${oldStage} to ${newStage}`,
      createdAt: new Date(),
      authorId,
      authorName
    };
    
    await db.timelineEvents.add(timelineEvent);
    
    return await db.candidates.get(candidateId);
  }
};
*/

// Assessment operations
export const assessmentOperations = {
  async getByJobId(jobId: string) {
    return await db.assessments.where('jobId').equals(jobId).first();
  },

  async create(assessment: Omit<Assessment, 'id' | 'createdAt' | 'updatedAt'>) {
    const newAssessment: Assessment = {
      ...assessment,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    await db.assessments.add(newAssessment);
    return newAssessment;
  },

  async update(id: string, updates: Partial<Assessment>) {
    await db.assessments.update(id, { ...updates, updatedAt: new Date() });
    return await db.assessments.get(id);
  },

  async saveResponse(response: Omit<AssessmentResponse, 'id' | 'submittedAt'>) {
    const newResponse: AssessmentResponse = {
      ...response,
      id: uuidv4(),
      submittedAt: new Date()
    };
    
    await db.assessmentResponses.add(newResponse);
    return newResponse;
  }
};

// Timeline operations
export const timelineOperations = {
  async getByCandidateId(candidateId: string) {
    const events = await db.timelineEvents
      .where('candidateId')
      .equals(candidateId)
      .toArray();
    
    return events.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  },

  async create(event: Omit<TimelineEvent, 'id'>) {
    const newEvent: TimelineEvent = {
      ...event,
      id: uuidv4()
    };
    
    await db.timelineEvents.add(newEvent);
    return newEvent;
  }
};

// Note operations
export const noteOperations = {
  async create(note: Omit<Note, 'id' | 'createdAt'>) {
    const newNote: Note = {
      ...note,
      id: uuidv4(),
      createdAt: new Date()
    };
    
    await db.notes.add(newNote);
    
    // Add to candidate's notes array
    const candidate = await db.candidates.get(note.candidateId);
    if (candidate) {
      await db.candidates.update(note.candidateId, {
        notes: [...candidate.notes, newNote]
      });
    }
    
    // Create timeline event
    const timelineEvent: TimelineEvent = {
      id: uuidv4(),
      candidateId: note.candidateId,
      type: 'note_added',
      description: 'Added a note',
      createdAt: new Date(),
      authorId: note.authorId,
      authorName: note.authorName
    };
    
    await db.timelineEvents.add(timelineEvent);
    
    return newNote;
  },

  async getByCandidateId(candidateId: string) {
    const notes = await db.notes
      .where('candidateId')
      .equals(candidateId)
      .toArray();
    
    return notes.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
};

// User operations
export const userOperations = {
  async getAll() {
    return await db.users.toArray();
  },

  async getById(id: string) {
    return await db.users.get(id);
  }
};

// Interview operations  
export const interviewOperations = {
  async getAll(filters?: { candidateId?: string; jobId?: string; status?: string }) {
    let query = db.interviews.orderBy('dateTime');
    
    const interviews = await query.toArray();
    
    return interviews.filter(interview => {
      if (filters?.candidateId && interview.candidateId !== filters.candidateId) return false;
      if (filters?.jobId && interview.jobId !== filters.jobId) return false;
      if (filters?.status && filters.status !== 'all' && interview.status !== filters.status) return false;
      return true;
    });
  },

  async getById(id: string) {
    return await db.interviews.get(id);
  },

  async create(interviewData: Omit<Interview, 'id' | 'createdAt' | 'updatedAt'>) {
    const newInterview: Interview = {
      ...interviewData,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    await db.interviews.add(newInterview);
    
    // Create timeline event
    await timelineOperations.create({
      candidateId: newInterview.candidateId,
      type: 'interview_scheduled',
      description: `${newInterview.type} interview scheduled for ${newInterview.dateTime.toLocaleDateString()}`,
      createdAt: new Date(),
      authorId: 'system',
      authorName: 'System'
    });
    
    return newInterview;
  },

  async update(id: string, updates: Partial<Interview>) {
    await db.interviews.update(id, { ...updates, updatedAt: new Date() });
    return await db.interviews.get(id);
  },

  async delete(id: string) {
    await db.interviews.delete(id);
  },

  async getUpcoming(limit = 10) {
    const now = new Date();
    return await db.interviews
      .where('dateTime')
      .above(now)
      .and(interview => interview.status === 'scheduled')
      .limit(limit)
      .toArray();
  },

  async getByDateRange(startDate: Date, endDate: Date) {
    return await db.interviews
      .where('dateTime')
      .between(startDate, endDate, true, true)
      .toArray();
  }
};

// Interview feedback operations
export const interviewFeedbackOperations = {
  async getByInterviewId(interviewId: string) {
    return await db.interviewFeedback
      .where('interviewId')
      .equals(interviewId)
      .toArray();
  },

  async create(feedbackData: Omit<InterviewFeedback, 'id' | 'createdAt'>) {
    const newFeedback: InterviewFeedback = {
      ...feedbackData,
      id: uuidv4(),
      createdAt: new Date()
    };
    
    await db.interviewFeedback.add(newFeedback);
    return newFeedback;
  },

  async update(id: string, updates: Partial<InterviewFeedback>) {
    await db.interviewFeedback.update(id, updates);
    return await db.interviewFeedback.get(id);
  }
};

// Time slot operations
export const timeSlotOperations = {
  async getByUserId(userId: string, startDate?: Date, endDate?: Date) {
    let query = db.timeSlots.where('userId').equals(userId);
    
    let slots = await query.toArray();
    
    if (startDate || endDate) {
      slots = slots.filter(slot => {
        if (startDate && slot.startTime < startDate) return false;
        if (endDate && slot.endTime > endDate) return false;
        return true;
      });
    }
    
    return slots.sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
  },

  async getAvailable(userId: string, startDate: Date, endDate: Date) {
    const slots = await this.getByUserId(userId, startDate, endDate);
    return slots.filter(slot => slot.isAvailable);
  },

  async create(slotData: Omit<TimeSlot, 'id'>) {
    const newSlot: TimeSlot = {
      ...slotData,
      id: uuidv4()
    };
    
    await db.timeSlots.add(newSlot);
    return newSlot;
  },

  async update(id: string, updates: Partial<TimeSlot>) {
    await db.timeSlots.update(id, updates);
    return await db.timeSlots.get(id);
  },

  async delete(id: string) {
    await db.timeSlots.delete(id);
  },

  async bulkCreate(slots: Omit<TimeSlot, 'id'>[]) {
    const newSlots = slots.map(slot => ({
      ...slot,
      id: uuidv4()
    }));
    
    await db.timeSlots.bulkAdd(newSlots);
    return newSlots;
  }
};

// Interview template operations
export const interviewTemplateOperations = {
  async getAll() {
    return await db.interviewTemplates
      .filter(template => template.isActive === true)
      .toArray();
  },

  async getById(id: string) {
    return await db.interviewTemplates.get(id);
  },

  async create(templateData: Omit<InterviewTemplate, 'id'>) {
    const newTemplate: InterviewTemplate = {
      ...templateData,
      id: uuidv4()
    };
    
    await db.interviewTemplates.add(newTemplate);
    return newTemplate;
  },

  async update(id: string, updates: Partial<InterviewTemplate>) {
    await db.interviewTemplates.update(id, updates);
    return await db.interviewTemplates.get(id);
  },

  async delete(id: string) {
    await db.interviewTemplates.update(id, { isActive: false });
  }
};
