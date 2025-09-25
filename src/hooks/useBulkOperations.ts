import { useMutation, useQueryClient } from 'react-query';
import { ApplicationStage } from '../types';

interface BulkUpdateStageParams {
  applicationIds: string[];
  stage: ApplicationStage;
  authorId: string;
  authorName: string;
}

interface BulkEmailParams {
  candidateIds: string[];
  template: string;
  subject: string;
  customMessage?: string;
}

interface BulkExportParams {
  candidateIds: string[];
  format: 'csv' | 'excel';
  fields: string[];
}

// Bulk update application stages
export const useBulkUpdateStage = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (params: BulkUpdateStageParams) => {
      const response = await fetch('/api/applications/bulk-update-stage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update application stages');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['applications']);
      queryClient.invalidateQueries(['candidates']);
    },
  });
};

// Bulk send emails
export const useBulkSendEmail = () => {
  return useMutation({
    mutationFn: async (params: BulkEmailParams) => {
      const response = await fetch('/api/communications/bulk-send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      
      if (!response.ok) {
        throw new Error('Failed to send bulk emails');
      }
      
      return response.json();
    },
  });
};

// Bulk export candidates
export const useBulkExport = () => {
  return useMutation({
    mutationFn: async (params: BulkExportParams) => {
      const response = await fetch('/api/candidates/bulk-export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      
      if (!response.ok) {
        throw new Error('Failed to export candidates');
      }
      
      // Return blob for download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `candidates-export.${params.format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      return { success: true };
    },
  });
};

// Bulk delete applications
export const useBulkDeleteApplications = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (applicationIds: string[]) => {
      const response = await fetch('/api/applications/bulk-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationIds }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete applications');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['applications']);
      queryClient.invalidateQueries(['candidates']);
    },
  });
};
