import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Candidate, Application, CandidateFilters, PaginatedResponse } from '../types';

const API_BASE = '/api';

// Fetch candidates with filters
const fetchCandidates = async (filters: CandidateFilters = {}): Promise<PaginatedResponse<Candidate>> => {
  const params = new URLSearchParams();
  
  if (filters.search) params.append('search', filters.search);
  if (filters.page) params.append('page', filters.page.toString());
  if (filters.pageSize) params.append('pageSize', filters.pageSize.toString());
  if (filters.sort) params.append('sort', filters.sort);
  if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

  const response = await fetch(`${API_BASE}/candidates?${params}`);
  if (!response.ok) {
    throw new Error('Failed to fetch candidates');
  }
  
  return response.json();
};

// Fetch candidates by job
const fetchCandidatesByJob = async (jobId: string): Promise<Candidate[]> => {
  const response = await fetch(`${API_BASE}/jobs/${jobId}/candidates`);
  if (!response.ok) {
    throw new Error('Failed to fetch job candidates');
  }
  
  return response.json();
};

// Fetch single candidate
const fetchCandidate = async (id: string): Promise<Candidate> => {
  const response = await fetch(`${API_BASE}/candidates/${id}`);
  if (!response.ok) {
    throw new Error('Failed to fetch candidate');
  }
  
  return response.json();
};

// Create candidate
const createCandidate = async (candidateData: Omit<Candidate, 'id' | 'applications' | 'notes' | 'createdAt' | 'updatedAt'>): Promise<Candidate> => {
  const response = await fetch(`${API_BASE}/candidates`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(candidateData),
  });
  
  if (!response.ok) {
    throw new Error('Failed to create candidate');
  }
  
  return response.json();
};

// Update candidate
const updateCandidate = async ({ id, ...updates }: Partial<Candidate> & { id: string }): Promise<Candidate> => {
  const response = await fetch(`${API_BASE}/candidates/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  
  if (!response.ok) {
    throw new Error('Failed to update candidate');
  }
  
  return response.json();
};

// Delete candidate
const deleteCandidate = async (id: string): Promise<void> => {
  const response = await fetch(`${API_BASE}/candidates/${id}`, {
    method: 'DELETE',
  });
  
  if (!response.ok) {
    throw new Error('Failed to delete candidate');
  }
};

// Fetch applications
const fetchApplications = async (filters?: { jobId?: string; candidateId?: string; stage?: string }) => {
  const params = new URLSearchParams();
  
  if (filters?.jobId) params.append('jobId', filters.jobId);
  if (filters?.candidateId) params.append('candidateId', filters.candidateId);
  if (filters?.stage) params.append('stage', filters.stage);

  const response = await fetch(`${API_BASE}/applications?${params}`);
  if (!response.ok) {
    throw new Error('Failed to fetch applications');
  }
  
  return response.json();
};

// Create application
const createApplication = async (applicationData: Omit<Application, 'id' | 'appliedAt' | 'updatedAt'>): Promise<Application> => {
  const response = await fetch(`${API_BASE}/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(applicationData),
  });
  
  if (!response.ok) {
    throw new Error('Failed to create application');
  }
  
  return response.json();
};

// Update application stage
const updateApplicationStage = async ({ id, stage, authorId, authorName }: { 
  id: string; 
  stage: string; 
  authorId?: string; 
  authorName?: string; 
}): Promise<Application> => {
  const response = await fetch(`${API_BASE}/applications/${id}/stage`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stage, authorId, authorName }),
  });
  
  if (!response.ok) {
    throw new Error('Failed to update application stage');
  }
  
  return response.json();
};

// Fetch candidate timeline
const fetchCandidateTimeline = async (candidateId: string) => {
  const response = await fetch(`${API_BASE}/candidates/${candidateId}/timeline`);
  if (!response.ok) {
    throw new Error('Failed to fetch candidate timeline');
  }
  
  return response.json();
};

// Custom hooks
export const useCandidates = (filters: CandidateFilters = {}) => {
  return useQuery(['candidates', filters], () => fetchCandidates(filters), {
    keepPreviousData: true,
    staleTime: 30000, // 30 seconds
  });
};

export const useCandidatesByJob = (jobId: string) => {
  return useQuery(['candidates', 'job', jobId], () => fetchCandidatesByJob(jobId), {
    enabled: !!jobId,
    staleTime: 30000,
  });
};

export const useCandidate = (id: string) => {
  return useQuery(['candidate', id], () => fetchCandidate(id), {
    enabled: !!id,
  });
};

export const useCreateCandidate = () => {
  const queryClient = useQueryClient();
  
  return useMutation(createCandidate, {
    onSuccess: () => {
      queryClient.invalidateQueries(['candidates']);
    },
  });
};

export const useUpdateCandidate = () => {
  const queryClient = useQueryClient();
  
  return useMutation(updateCandidate, {
    onSuccess: (updatedCandidate) => {
      queryClient.invalidateQueries(['candidates']);
      queryClient.setQueryData(['candidate', updatedCandidate.id], updatedCandidate);
    },
  });
};

export const useDeleteCandidate = () => {
  const queryClient = useQueryClient();
  
  return useMutation(deleteCandidate, {
    onSuccess: () => {
      queryClient.invalidateQueries(['candidates']);
    },
  });
};

export const useApplications = (filters?: { jobId?: string; candidateId?: string; stage?: string }) => {
  return useQuery(['applications', filters], () => fetchApplications(filters), {
    keepPreviousData: true,
    staleTime: 30000,
  });
};

export const useCreateApplication = () => {
  const queryClient = useQueryClient();
  
  return useMutation(createApplication, {
    onSuccess: () => {
      queryClient.invalidateQueries(['applications']);
      queryClient.invalidateQueries(['candidates']);
    },
  });
};

export const useUpdateApplicationStage = () => {
  const queryClient = useQueryClient();
  
  return useMutation(updateApplicationStage, {
    onSuccess: () => {
      queryClient.invalidateQueries(['applications']);
      queryClient.invalidateQueries(['candidates']);
    },
  });
};

export const useCandidateTimeline = (candidateId: string) => {
  return useQuery(['candidateTimeline', candidateId], () => fetchCandidateTimeline(candidateId), {
    enabled: !!candidateId,
  });
};
