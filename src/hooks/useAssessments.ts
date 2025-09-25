import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Assessment, AssessmentResponse } from '../types';

const API_BASE = '/api';

// Fetch assessment for a job
const fetchAssessment = async (jobId: string): Promise<Assessment | null> => {
  const response = await fetch(`${API_BASE}/assessments/${jobId}`);
  if (!response.ok) {
    if (response.status === 404) {
      return null; // No assessment exists for this job
    }
    throw new Error('Failed to fetch assessment');
  }
  return response.json();
};

// Save assessment
const saveAssessment = async ({ jobId, assessment }: { jobId: string; assessment: Partial<Assessment> }): Promise<Assessment> => {
  const response = await fetch(`${API_BASE}/assessments/${jobId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(assessment),
  });

  if (!response.ok) {
    throw new Error('Failed to save assessment');
  }

  return response.json();
};

// Submit assessment response
const submitAssessmentResponse = async ({ 
  assessmentId, 
  candidateId, 
  responses 
}: { 
  assessmentId: string; 
  candidateId: string; 
  responses: { [questionId: string]: any } 
}): Promise<AssessmentResponse> => {
  const response = await fetch(`${API_BASE}/assessments/${assessmentId}/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ candidateId, responses }),
  });

  if (!response.ok) {
    throw new Error('Failed to submit assessment response');
  }

  return response.json();
};

// React Query Hooks
export const useAssessment = (jobId: string) => {
  return useQuery(['assessment', jobId], () => fetchAssessment(jobId), {
    enabled: !!jobId,
  });
};

export const useSaveAssessment = () => {
  const queryClient = useQueryClient();

  return useMutation(saveAssessment, {
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries(['assessment', variables.jobId]);
    },
  });
};

export const useSubmitAssessmentResponse = () => {
  const queryClient = useQueryClient();

  return useMutation(submitAssessmentResponse, {
    onSuccess: () => {
      queryClient.invalidateQueries(['assessmentResponses']);
    },
  });
};
