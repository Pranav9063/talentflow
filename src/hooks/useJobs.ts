import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Job, JobFilters, PaginatedResponse } from '../types';

const API_BASE = '/api';

// Fetch jobs with filters
const fetchJobs = async (filters: JobFilters = {}): Promise<PaginatedResponse<Job>> => {
  const params = new URLSearchParams();
  
  if (filters.search) params.append('search', filters.search);
  if (filters.status && filters.status !== 'all') params.append('status', filters.status);
  if (filters.page) params.append('page', filters.page.toString());
  if (filters.pageSize) params.append('pageSize', filters.pageSize.toString());
  if (filters.sort) params.append('sort', filters.sort);
  if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

  const response = await fetch(`${API_BASE}/jobs?${params}`);
  if (!response.ok) {
    throw new Error('Failed to fetch jobs');
  }
  
  return response.json();
};

// Fetch single job
const fetchJob = async (id: string): Promise<Job> => {
  const response = await fetch(`${API_BASE}/jobs/${id}`);
  if (!response.ok) {
    throw new Error('Failed to fetch job');
  }
  
  return response.json();
};

// Create job
const createJob = async (jobData: Omit<Job, 'id' | 'createdAt' | 'updatedAt'>): Promise<Job> => {
  const response = await fetch(`${API_BASE}/jobs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(jobData),
  });
  
  if (!response.ok) {
    throw new Error('Failed to create job');
  }
  
  return response.json();
};

// Update job
const updateJob = async ({ id, ...updates }: Partial<Job> & { id: string }): Promise<Job> => {
  const response = await fetch(`${API_BASE}/jobs/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  
  if (!response.ok) {
    throw new Error('Failed to update job');
  }
  
  return response.json();
};

// Delete job
const deleteJob = async (id: string): Promise<void> => {
  const response = await fetch(`${API_BASE}/jobs/${id}`, {
    method: 'DELETE',
  });
  
  if (!response.ok) {
    throw new Error('Failed to delete job');
  }
};

// Reorder job
const reorderJob = async (jobId: string, fromOrder: number, toOrder: number): Promise<{ success: boolean }> => {
  const response = await fetch(`${API_BASE}/jobs/${jobId}/reorder`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fromOrder, toOrder }),
  });
  
  if (!response.ok) {
    throw new Error('Failed to reorder job');
  }
  
  return response.json();
};

// Custom hooks
export const useJobs = (filters: JobFilters = {}) => {
  return useQuery(['jobs', filters], () => fetchJobs(filters), {
    keepPreviousData: true,
    staleTime: 30000, // 30 seconds
  });
};

export const useJob = (id: string) => {
  return useQuery(['job', id], () => fetchJob(id), {
    enabled: !!id,
  });
};

export const useCreateJob = () => {
  const queryClient = useQueryClient();
  
  return useMutation(createJob, {
    onSuccess: () => {
      queryClient.invalidateQueries(['jobs']);
    },
  });
};

export const useUpdateJob = () => {
  const queryClient = useQueryClient();
  
  return useMutation(updateJob, {
    onSuccess: (updatedJob) => {
      queryClient.invalidateQueries(['jobs']);
      queryClient.setQueryData(['job', updatedJob.id], updatedJob);
    },
  });
};

export const useDeleteJob = () => {
  const queryClient = useQueryClient();
  
  return useMutation(
    (id: string) => deleteJob(id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['jobs']);
      },
    }
  );
};

export const useReorderJob = () => {
  const queryClient = useQueryClient();
  
  return useMutation(
    ({ jobId, fromOrder, toOrder }: { jobId: string; fromOrder: number; toOrder: number }) =>
      reorderJob(jobId, fromOrder, toOrder),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['jobs']);
      },
    }
  );
};
