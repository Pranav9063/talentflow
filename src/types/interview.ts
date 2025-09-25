// Interview scheduling types
export interface Interview {
  id: string;
  candidateId: string;
  jobId: string;
  type: 'phone' | 'video' | 'in-person' | 'panel';
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
  dateTime: Date;
  duration: number; // in minutes
  location?: string;
  meetingLink?: string;
  interviewers: string[]; // User IDs
  notes?: string;
  feedback?: InterviewFeedback[];
  createdAt: Date;
  updatedAt: Date;
}

export interface InterviewFeedback {
  id: string;
  interviewId: string;
  interviewerId: string;
  interviewerName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  technicalSkills?: number;
  communication?: number;
  culturalFit?: number;
  notes: string;
  recommendation: 'hire' | 'no-hire' | 'maybe';
  createdAt: Date;
}

export interface TimeSlot {
  id: string;
  userId: string;
  startTime: Date;
  endTime: Date;
  isAvailable: boolean;
  isRecurring?: boolean;
  recurringPattern?: 'daily' | 'weekly' | 'monthly';
  recurringUntil?: Date;
}

export interface InterviewTemplate {
  id: string;
  name: string;
  type: Interview['type'];
  duration: number;
  questions: string[];
  evaluationCriteria: string[];
  isActive: boolean;
}
