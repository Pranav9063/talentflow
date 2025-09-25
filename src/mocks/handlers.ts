
import { http, HttpResponse } from 'msw';
import { 
  jobOperations, 
  candidateOperations,
  applicationOperations,
  assessmentOperations, 
  timelineOperations,
  userOperations,
  interviewOperations,
  interviewFeedbackOperations,
  timeSlotOperations,
  interviewTemplateOperations
} from '../database/operations';
import { PaginatedResponse, JobFilters, CandidateFilters } from '../types';

// Utility to add artificial delay
const delay = (min: number = 200, max: number = 1200) => {
  const time = Math.random() * (max - min) + min;
  return new Promise(resolve => setTimeout(resolve, time));
};

// Utility to simulate errors
const shouldError = (rate: number = 0.08) => Math.random() < rate; // 8% error rate

export const handlers = [
  // Jobs endpoints
  http.get('/api/jobs', async ({ request }) => {
    console.log('MSW intercepted GET /api/jobs');
    await delay();
    
    // Temporarily disable random errors for better UX
    // if (shouldError()) {
    //   return HttpResponse.json(
    //     { error: 'Internal server error' },
    //     { status: 500 }
    //   );
    // }

    try {
      const url = new URL(request.url);
      const search = url.searchParams.get('search') || '';
      const status = url.searchParams.get('status') || 'all';
      const page = parseInt(url.searchParams.get('page') || '1');
      const pageSize = parseInt(url.searchParams.get('pageSize') || '10');
      const sort = url.searchParams.get('sort') || 'order';
      const sortOrder = url.searchParams.get('sortOrder') || 'asc';

      const filters: JobFilters = {
        search: search || undefined,
        status: status === 'all' ? undefined : status as any,
        page,
        pageSize,
        sort: sort as any,
        sortOrder: sortOrder as any
      };

      let jobs = await jobOperations.getAll({ 
        status: filters.status, 
        search: filters.search 
      });

      // Apply sorting
      if (sort === 'title') {
        jobs.sort((a, b) => {
          const comparison = a.title.localeCompare(b.title);
          return sortOrder === 'desc' ? -comparison : comparison;
        });
      } else if (sort === 'createdAt') {
        jobs.sort((a, b) => {
          const comparison = a.createdAt.getTime() - b.createdAt.getTime();
          return sortOrder === 'desc' ? -comparison : comparison;
        });
      }

      // Pagination
      const total = jobs.length;
      const totalPages = Math.ceil(total / pageSize);
      const startIndex = (page - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const paginatedJobs = jobs.slice(startIndex, endIndex);

      const response: PaginatedResponse<typeof jobs[0]> = {
        data: paginatedJobs,
        total,
        page,
        pageSize,
        totalPages
      };

      return HttpResponse.json(response);
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to fetch jobs' },
        { status: 500 }
      );
    }
  }),

  http.get('/api/jobs/:id', async ({ params }) => {
    await delay();
    
    // Temporarily disable random errors for better UX
    // if (shouldError()) {
    //   return HttpResponse.json(
    //     { error: 'Internal server error' },
    //     { status: 500 }
    //   );
    // }

    try {
      const { id } = params;
      const job = await jobOperations.getById(id as string);

      if (!job) {
        return HttpResponse.json(
          { error: 'Job not found' },
          { status: 404 }
        );
      }

      return HttpResponse.json(job);
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to fetch job' },
        { status: 500 }
      );
    }
  }),

  http.post('/api/jobs', async ({ request }) => {
    await delay();
    
    // Temporarily disable random errors for better UX
    // if (shouldError()) {
    //   return HttpResponse.json(
    //     { error: 'Failed to create job' },
    //     { status: 500 }
    //   );
    // }

    try {
      const jobData = await request.json() as any;
      const job = await jobOperations.create(jobData);
      
      return HttpResponse.json(job, { status: 201 });
    } catch (error) {
      return HttpResponse.json(
        { error: 'Invalid job data' },
        { status: 400 }
      );
    }
  }),

  http.patch('/api/jobs/:id', async ({ params, request }) => {
    await delay();
    
    // Temporarily disable random errors for debugging
    // if (shouldError()) {
    //   return HttpResponse.json(
    //     { error: 'Failed to update job' },
    //     { status: 500 }
    //   );
    // }

    try {
      const { id } = params;
      const updates = await request.json() as any;
      console.log('Update job request:', { id, updates });
      
      const job = await jobOperations.update(id as string, updates);
      
      if (!job) {
        return HttpResponse.json(
          { error: 'Job not found' },
          { status: 404 }
        );
      }

      return HttpResponse.json(job);
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to update job' },
        { status: 400 }
      );
    }
  }),

  http.delete('/api/jobs/:id', async ({ params }) => {
    await delay();
    
    // Temporarily disable random errors for better UX
    // if (shouldError()) {
    //   return HttpResponse.json(
    //     { error: 'Failed to delete job' },
    //     { status: 500 }
    //   );
    // }

    try {
      const { id } = params;
      
      // Check if job exists first
      const job = await jobOperations.getById(id as string);
      if (!job) {
        return HttpResponse.json(
          { error: 'Job not found' },
          { status: 404 }
        );
      }
      
      await jobOperations.delete(id as string);
      return HttpResponse.json({ success: true });
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to delete job' },
        { status: 500 }
      );
    }
  }),

  http.patch('/api/jobs/:id/reorder', async ({ params, request }) => {
    await delay();
    
    // Higher error rate for reorder to test rollback
    if (shouldError(0.15)) { // 15% error rate
      return HttpResponse.json(
        { error: 'Reorder operation failed' },
        { status: 500 }
      );
    }

    try {
      const { id } = params;
      const { toOrder } = await request.json() as any;
      await jobOperations.reorder(id as string, toOrder);
      
      return HttpResponse.json({ success: true });
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to reorder job' },
        { status: 500 }
      );
    }
  }),

  // Candidates endpoints
  http.get('/api/candidates', async ({ request }) => {
    await delay();
    
    try {
      const url = new URL(request.url);
      const search = url.searchParams.get('search') || '';
      const page = parseInt(url.searchParams.get('page') || '1');
      const pageSize = parseInt(url.searchParams.get('pageSize') || '50');

      const filters: CandidateFilters = {
        search: search || undefined,
        page,
        pageSize
      };

      let candidates = await candidateOperations.getAll(filters);

      // Pagination
      const total = candidates.length;
      const totalPages = Math.ceil(total / pageSize);
      const startIndex = (page - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const paginatedCandidates = candidates.slice(startIndex, endIndex);

      const response: PaginatedResponse<typeof candidates[0]> = {
        data: paginatedCandidates,
        total,
        page,
        pageSize,
        totalPages
      };

      return HttpResponse.json(response);
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to fetch candidates' },
        { status: 500 }
      );
    }
  }),

  http.get('/api/candidates/:id', async ({ params }) => {
    await delay();
    
    try {
      const { id } = params;
      const candidate = await candidateOperations.getCandidateWithApplications(id as string);

      if (!candidate) {
        return HttpResponse.json(
          { error: 'Candidate not found' },
          { status: 404 }
        );
      }

      return HttpResponse.json(candidate);
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to fetch candidate' },
        { status: 500 }
      );
    }
  }),

  http.post('/api/candidates', async ({ request }) => {
    await delay();
    
    try {
      const candidateData = await request.json() as any;
      const candidate = await candidateOperations.create(candidateData);
      
      return HttpResponse.json(candidate, { status: 201 });
    } catch (error) {
      return HttpResponse.json(
        { error: 'Invalid candidate data' },
        { status: 400 }
      );
    }
  }),

  http.patch('/api/candidates/:id', async ({ params, request }) => {
    await delay();
    
    try {
      const { id } = params;
      const updates = await request.json() as any;
      const candidate = await candidateOperations.update(id as string, updates);
      
      if (!candidate) {
        return HttpResponse.json(
          { error: 'Candidate not found' },
          { status: 404 }
        );
      }

      return HttpResponse.json(candidate);
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to update candidate' },
        { status: 400 }
      );
    }
  }),

  http.delete('/api/candidates/:id', async ({ params }) => {
    await delay();
    
    try {
      const { id } = params;
      
      // Check if candidate exists first
      const candidate = await candidateOperations.getById(id as string);
      if (!candidate) {
        return HttpResponse.json(
          { error: 'Candidate not found' },
          { status: 404 }
        );
      }
      
      await candidateOperations.delete(id as string);
      return HttpResponse.json({ success: true });
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to delete candidate' },
        { status: 500 }
      );
    }
  }),

  // Application endpoints
  http.get('/api/applications', async ({ request }) => {
    await delay();
    
    try {
      const url = new URL(request.url);
      const jobId = url.searchParams.get('jobId') || undefined;
      const candidateId = url.searchParams.get('candidateId') || undefined;
      const stage = url.searchParams.get('stage') || undefined;

      const applications = await applicationOperations.getApplicationsWithDetails();
      const filtered = applications.filter(app => {
        if (jobId && app.jobId !== jobId) return false;
        if (candidateId && app.candidateId !== candidateId) return false;
        if (stage && stage !== 'all' && app.stage !== stage) return false;
        return true;
      });

      return HttpResponse.json(filtered);
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to fetch applications' },
        { status: 500 }
      );
    }
  }),

  http.post('/api/applications', async ({ request }) => {
    await delay();
    
    try {
      const applicationData = await request.json() as any;
      const application = await applicationOperations.create(applicationData);
      
      return HttpResponse.json(application, { status: 201 });
    } catch (error) {
      return HttpResponse.json(
        { error: 'Invalid application data' },
        { status: 400 }
      );
    }
  }),

  http.patch('/api/applications/:id/stage', async ({ params, request }) => {
    console.log('MSW intercepted PATCH /api/applications/:id/stage');
    await delay();
    
    try {
      const { id } = params;
      const { stage, authorId, authorName } = await request.json() as any;
      
      const application = await applicationOperations.updateStage(
        id as string, 
        stage,
        authorId || 'user-1',
        authorName || 'HR System'
      );
      
      if (!application) {
        return HttpResponse.json(
          { error: 'Application not found' },
          { status: 404 }
        );
      }

      return HttpResponse.json(application);
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to update application stage' },
        { status: 400 }
      );
    }
  }),

  http.get('/api/candidates/:id/timeline', async ({ params }) => {
    await delay();
    
    try {
      const { id } = params;
      const timeline = await timelineOperations.getByCandidateId(id as string);
      
      return HttpResponse.json(timeline);
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to fetch timeline' },
        { status: 500 }
      );
    }
  }),

  // Assessments endpoints
  http.get('/api/assessments/:jobId', async ({ params }) => {
    await delay();
    
    if (shouldError()) {
      return HttpResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }

    try {
      const { jobId } = params;
      const assessment = await assessmentOperations.getByJobId(jobId as string);
      
      return HttpResponse.json(assessment || null);
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to fetch assessment' },
        { status: 500 }
      );
    }
  }),

  http.put('/api/assessments/:jobId', async ({ params, request }) => {
    await delay();
    
    if (shouldError()) {
      return HttpResponse.json(
        { error: 'Failed to save assessment' },
        { status: 500 }
      );
    }

    try {
      const { jobId } = params;
      const assessmentData = await request.json() as any;
      
      // Check if assessment exists
      const existing = await assessmentOperations.getByJobId(jobId as string);
      
      let assessment;
      if (existing) {
        assessment = await assessmentOperations.update(existing.id, assessmentData);
      } else {
        assessment = await assessmentOperations.create({
          ...assessmentData,
          jobId: jobId as string
        });
      }
      
      return HttpResponse.json(assessment);
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to save assessment' },
        { status: 400 }
      );
    }
  }),

  http.post('/api/assessments/:jobId/submit', async ({ params, request }) => {
    await delay();
    
    if (shouldError()) {
      return HttpResponse.json(
        { error: 'Failed to submit assessment' },
        { status: 500 }
      );
    }

    try {
      const { jobId } = params;
      const responseData = await request.json() as any;
      
      const assessment = await assessmentOperations.getByJobId(jobId as string);
      if (!assessment) {
        return HttpResponse.json(
          { error: 'Assessment not found' },
          { status: 404 }
        );
      }

      const response = await assessmentOperations.saveResponse({
        assessmentId: assessment.id,
        candidateId: responseData.candidateId,
        responses: responseData.responses
      });
      
      return HttpResponse.json(response, { status: 201 });
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to submit assessment' },
        { status: 400 }
      );
    }
  }),

  // Users endpoint
  http.get('/api/users', async () => {
    await delay();
    
    if (shouldError()) {
      return HttpResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }

    try {
      const users = await userOperations.getAll();
      return HttpResponse.json(users);
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to fetch users' },
        { status: 500 }
      );
    }
  }),

  // Bulk operations endpoints
  http.post('/api/applications/bulk-update-stage', async ({ request }) => {
    await delay();
    
    try {
      const { applicationIds, stage, authorId, authorName } = await request.json() as any;
      
      const updatedApplications = [];
      for (const id of applicationIds) {
        const updated = await applicationOperations.updateStage(id, stage, authorId, authorName);
        if (updated) {
          updatedApplications.push(updated);
        }
      }
      
      return HttpResponse.json({
        success: true,
        updated: updatedApplications.length,
        applications: updatedApplications
      });
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to bulk update stages' },
        { status: 500 }
      );
    }
  }),

  http.post('/api/communications/bulk-send', async ({ request }) => {
    await delay();
    
    try {
      const { candidateIds } = await request.json() as any;
      
      // Simulate email sending
      const emailResults = candidateIds.map((candidateId: string) => ({
        candidateId,
        success: Math.random() > 0.05, // 95% success rate
        sentAt: new Date().toISOString()
      }));
      
      const successCount = emailResults.filter((r: any) => r.success).length;
      
      return HttpResponse.json({
        success: true,
        sent: successCount,
        failed: candidateIds.length - successCount,
        results: emailResults
      });
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to send bulk emails' },
        { status: 500 }
      );
    }
  }),

  http.post('/api/candidates/bulk-export', async ({ request }) => {
    await delay();
    
    try {
      const { candidateIds, format, fields } = await request.json() as any;
      
      // Get candidates data
      const candidates = [];
      for (const id of candidateIds) {
        const candidate = await candidateOperations.getById(id);
        if (candidate) {
          candidates.push(candidate);
        }
      }
      
      // Create CSV content
      let csvContent = '';
      if (format === 'csv') {
        const headers = fields.join(',');
        csvContent = headers + '\n';
        
        candidates.forEach(candidate => {
          const row = fields.map((field: string) => {
            const value = (candidate as any)[field] || '';
            return `"${String(value).replace(/"/g, '""')}"`;
          }).join(',');
          csvContent += row + '\n';
        });
      }
      
      // Return as blob
      const blob = new Blob([csvContent], { type: 'text/csv' });
      return HttpResponse.arrayBuffer(await blob.arrayBuffer(), {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="candidates.${format}"`
        }
      });
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to export candidates' },
        { status: 500 }
      );
    }
  }),

  http.post('/api/applications/bulk-delete', async ({ request }) => {
    await delay();
    
    try {
      const { applicationIds } = await request.json() as any;
      
      const deletedCount = await applicationOperations.bulkDelete(applicationIds);
      
      return HttpResponse.json({
        success: true,
        deleted: deletedCount
      });
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to bulk delete applications' },
        { status: 500 }
      );
    }
  }),

  // Interview endpoints
  http.get('/api/interviews', async ({ request }) => {
    await delay();
    
    try {
      const url = new URL(request.url);
      const candidateId = url.searchParams.get('candidateId') || undefined;
      const jobId = url.searchParams.get('jobId') || undefined;
      const status = url.searchParams.get('status') || undefined;
      
      const interviews = await interviewOperations.getAll({ candidateId, jobId, status });
      return HttpResponse.json(interviews);
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to fetch interviews' },
        { status: 500 }
      );
    }
  }),

  http.get('/api/interviews/upcoming', async ({ request }) => {
    await delay();
    
    try {
      const url = new URL(request.url);
      const limit = parseInt(url.searchParams.get('limit') || '10');
      
      const interviews = await interviewOperations.getUpcoming(limit);
      return HttpResponse.json(interviews);
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to fetch upcoming interviews' },
        { status: 500 }
      );
    }
  }),

  http.get('/api/interviews/:id', async ({ params }) => {
    await delay();
    
    try {
      const interview = await interviewOperations.getById(params.id as string);
      if (!interview) {
        return HttpResponse.json({ error: 'Interview not found' }, { status: 404 });
      }
      return HttpResponse.json(interview);
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to fetch interview' },
        { status: 500 }
      );
    }
  }),

  http.post('/api/interviews', async ({ request }) => {
    await delay();
    
    try {
      const interviewData = await request.json() as any;
      
      // Convert dateTime string to Date object
      if (interviewData.dateTime) {
        interviewData.dateTime = new Date(interviewData.dateTime);
      }
      
      const interview = await interviewOperations.create(interviewData);
      return HttpResponse.json(interview, { status: 201 });
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to create interview' },
        { status: 500 }
      );
    }
  }),

  http.patch('/api/interviews/:id', async ({ params, request }) => {
    await delay();
    
    try {
      const updates = await request.json() as any;
      
      // Convert dateTime string to Date object if present
      if (updates.dateTime) {
        updates.dateTime = new Date(updates.dateTime);
      }
      
      const interview = await interviewOperations.update(params.id as string, updates);
      if (!interview) {
        return HttpResponse.json({ error: 'Interview not found' }, { status: 404 });
      }
      return HttpResponse.json(interview);
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to update interview' },
        { status: 500 }
      );
    }
  }),

  http.delete('/api/interviews/:id', async ({ params }) => {
    await delay();
    
    try {
      await interviewOperations.delete(params.id as string);
      return HttpResponse.json({ success: true });
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to delete interview' },
        { status: 500 }
      );
    }
  }),

  // Interview feedback endpoints
  http.get('/api/interviews/:id/feedback', async ({ params }) => {
    await delay();
    
    try {
      const feedback = await interviewFeedbackOperations.getByInterviewId(params.id as string);
      return HttpResponse.json(feedback);
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to fetch interview feedback' },
        { status: 500 }
      );
    }
  }),

  http.post('/api/interview-feedback', async ({ request }) => {
    await delay();
    
    try {
      const feedbackData = await request.json() as any;
      const feedback = await interviewFeedbackOperations.create(feedbackData);
      return HttpResponse.json(feedback, { status: 201 });
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to create feedback' },
        { status: 500 }
      );
    }
  }),

  // Time slot endpoints
  http.get('/api/time-slots', async ({ request }) => {
    await delay();
    
    try {
      const url = new URL(request.url);
      const userId = url.searchParams.get('userId');
      const startDate = url.searchParams.get('startDate');
      const endDate = url.searchParams.get('endDate');
      const available = url.searchParams.get('available');
      
      if (!userId) {
        return HttpResponse.json({ error: 'userId is required' }, { status: 400 });
      }
      
      let slots;
      if (available === 'true') {
        slots = await timeSlotOperations.getAvailable(
          userId,
          startDate ? new Date(startDate) : new Date(),
          endDate ? new Date(endDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        );
      } else {
        slots = await timeSlotOperations.getByUserId(
          userId,
          startDate ? new Date(startDate) : undefined,
          endDate ? new Date(endDate) : undefined
        );
      }
      
      return HttpResponse.json(slots);
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to fetch time slots' },
        { status: 500 }
      );
    }
  }),

  http.post('/api/time-slots', async ({ request }) => {
    await delay();
    
    try {
      const slotData = await request.json() as any;
      
      // Convert date strings to Date objects
      if (slotData.startTime) slotData.startTime = new Date(slotData.startTime);
      if (slotData.endTime) slotData.endTime = new Date(slotData.endTime);
      if (slotData.recurringUntil) slotData.recurringUntil = new Date(slotData.recurringUntil);
      
      const slot = await timeSlotOperations.create(slotData);
      return HttpResponse.json(slot, { status: 201 });
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to create time slot' },
        { status: 500 }
      );
    }
  }),

  http.post('/api/time-slots/bulk', async ({ request }) => {
    await delay();
    
    try {
      const { slots } = await request.json() as any;
      
      // Convert date strings to Date objects for each slot
      const processedSlots = slots.map((slot: any) => ({
        ...slot,
        startTime: new Date(slot.startTime),
        endTime: new Date(slot.endTime),
        recurringUntil: slot.recurringUntil ? new Date(slot.recurringUntil) : undefined
      }));
      
      const createdSlots = await timeSlotOperations.bulkCreate(processedSlots);
      return HttpResponse.json(createdSlots, { status: 201 });
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to create time slots' },
        { status: 500 }
      );
    }
  }),

  // Interview template endpoints
  http.get('/api/interview-templates', async () => {
    await delay();
    
    try {
      const templates = await interviewTemplateOperations.getAll();
      return HttpResponse.json(templates);
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to fetch interview templates' },
        { status: 500 }
      );
    }
  }),

  http.post('/api/interview-templates', async ({ request }) => {
    await delay();
    
    try {
      const templateData = await request.json() as any;
      const template = await interviewTemplateOperations.create(templateData);
      return HttpResponse.json(template, { status: 201 });
    } catch (error) {
      return HttpResponse.json(
        { error: 'Failed to create template' },
        { status: 500 }
      );
    }
  })
];
