import { useMutation, useQuery, useQueryClient } from 'react-query';
import { Interview, InterviewFeedback, TimeSlot, InterviewTemplate } from '../types';

// Interview hooks
export const useInterviews = (filters?: { candidateId?: string; jobId?: string; status?: string }) => {
  return useQuery(
    ['interviews', filters],
    async () => {
      const response = await fetch(`/api/interviews?${new URLSearchParams(filters || {})}`);
      if (!response.ok) throw new Error('Failed to fetch interviews');
      return response.json();
    }
  );
};

export const useInterview = (id: string) => {
  return useQuery(
    ['interviews', id],
    async () => {
      const response = await fetch(`/api/interviews/${id}`);
      if (!response.ok) throw new Error('Failed to fetch interview');
      return response.json();
    },
    { enabled: !!id }
  );
};

export const useCreateInterview = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (interviewData: Omit<Interview, 'id' | 'createdAt' | 'updatedAt'>) => {
      const response = await fetch('/api/interviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(interviewData),
      });
      
      if (!response.ok) throw new Error('Failed to create interview');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['interviews']);
      queryClient.invalidateQueries(['candidates']);
    },
  });
};

export const useUpdateInterview = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Interview> }) => {
      const response = await fetch(`/api/interviews/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      
      if (!response.ok) throw new Error('Failed to update interview');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['interviews']);
    },
  });
};

export const useDeleteInterview = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/interviews/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) throw new Error('Failed to delete interview');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['interviews']);
    },
  });
};

export const useUpcomingInterviews = (limit = 10) => {
  return useQuery(
    ['interviews', 'upcoming', limit],
    async () => {
      const response = await fetch(`/api/interviews/upcoming?limit=${limit}`);
      if (!response.ok) throw new Error('Failed to fetch upcoming interviews');
      return response.json();
    }
  );
};

// Interview feedback hooks
export const useInterviewFeedback = (interviewId: string) => {
  return useQuery(
    ['interview-feedback', interviewId],
    async () => {
      const response = await fetch(`/api/interviews/${interviewId}/feedback`);
      if (!response.ok) throw new Error('Failed to fetch interview feedback');
      return response.json();
    },
    { enabled: !!interviewId }
  );
};

export const useCreateInterviewFeedback = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (feedbackData: Omit<InterviewFeedback, 'id' | 'createdAt'>) => {
      const response = await fetch('/api/interview-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(feedbackData),
      });
      
      if (!response.ok) throw new Error('Failed to create feedback');
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries(['interview-feedback', data.interviewId]);
      queryClient.invalidateQueries(['interviews']);
    },
  });
};

// Time slot hooks
export const useTimeSlots = (userId: string, startDate?: Date, endDate?: Date) => {
  return useQuery(
    ['time-slots', userId, startDate?.toISOString(), endDate?.toISOString()],
    async () => {
      const params = new URLSearchParams({ userId });
      if (startDate) params.append('startDate', startDate.toISOString());
      if (endDate) params.append('endDate', endDate.toISOString());
      
      const response = await fetch(`/api/time-slots?${params}`);
      if (!response.ok) throw new Error('Failed to fetch time slots');
      return response.json();
    },
    { enabled: !!userId }
  );
};

export const useAvailableTimeSlots = (userId: string, startDate: Date, endDate: Date) => {
  return useQuery(
    ['time-slots', 'available', userId, startDate.toISOString(), endDate.toISOString()],
    async () => {
      const params = new URLSearchParams({
        userId,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        available: 'true'
      });
      
      const response = await fetch(`/api/time-slots?${params}`);
      if (!response.ok) throw new Error('Failed to fetch available time slots');
      return response.json();
    },
    { enabled: !!userId && !!startDate && !!endDate }
  );
};

export const useCreateTimeSlot = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (slotData: Omit<TimeSlot, 'id'>) => {
      const response = await fetch('/api/time-slots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(slotData),
      });
      
      if (!response.ok) throw new Error('Failed to create time slot');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['time-slots']);
    },
  });
};

export const useBulkCreateTimeSlots = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (slots: Omit<TimeSlot, 'id'>[]) => {
      const response = await fetch('/api/time-slots/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slots }),
      });
      
      if (!response.ok) throw new Error('Failed to create time slots');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['time-slots']);
    },
  });
};

// Interview template hooks
export const useInterviewTemplates = () => {
  return useQuery(
    ['interview-templates'],
    async () => {
      const response = await fetch('/api/interview-templates');
      if (!response.ok) throw new Error('Failed to fetch interview templates');
      return response.json();
    }
  );
};

export const useCreateInterviewTemplate = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (templateData: Omit<InterviewTemplate, 'id'>) => {
      const response = await fetch('/api/interview-templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(templateData),
      });
      
      if (!response.ok) throw new Error('Failed to create template');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['interview-templates']);
    },
  });
};
