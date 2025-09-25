import React, { useState } from 'react';
import { useBulkOperations } from '../contexts/BulkOperationsContext';
import { useBulkUpdateStage, useBulkSendEmail, useBulkExport, useBulkDeleteApplications } from '../hooks/useBulkOperations';
import { ApplicationStage } from '../types';

interface BulkActionsToolbarProps {
  candidateIds: string[];
  applications: any[];
}

const STAGE_OPTIONS: { value: ApplicationStage; label: string; color: string }[] = [
  { value: 'applied', label: 'Applied', color: '#3b82f6' },
  { value: 'screening', label: 'Screening', color: '#f59e0b' },
  { value: 'interview', label: 'Interview', color: '#8b5cf6' },
  { value: 'offer', label: 'Offer', color: '#10b981' },
  { value: 'hired', label: 'Hired', color: '#22c55e' },
  { value: 'rejected', label: 'Rejected', color: '#ef4444' }
];

const EMAIL_TEMPLATES = [
  { value: 'interview_invitation', label: 'Interview Invitation' },
  { value: 'status_update', label: 'Status Update' },
  { value: 'rejection', label: 'Rejection Notice' },
  { value: 'offer_letter', label: 'Offer Letter' },
  { value: 'custom', label: 'Custom Message' }
];

export const BulkActionsToolbar: React.FC<BulkActionsToolbarProps> = ({ candidateIds, applications }) => {
  const { selectedCandidates, clearSelection, isSelectionMode } = useBulkOperations();
  const [showActions, setShowActions] = useState(false);
  const [selectedAction, setSelectedAction] = useState<string>('');
  const [selectedStage, setSelectedStage] = useState<ApplicationStage>('screening');
  const [emailTemplate, setEmailTemplate] = useState('status_update');
  const [customSubject, setCustomSubject] = useState('');
  const [customMessage, setCustomMessage] = useState('');

  const bulkUpdateStageMutation = useBulkUpdateStage();
  const bulkSendEmailMutation = useBulkSendEmail();
  const bulkExportMutation = useBulkExport();
  const bulkDeleteMutation = useBulkDeleteApplications();

  const selectedCount = selectedCandidates.size;
  const selectedApplications = applications.filter(app => selectedCandidates.has(app.candidateId));

  if (!isSelectionMode || selectedCount === 0) {
    return null;
  }

  const handleAction = async () => {
    try {
      switch (selectedAction) {
        case 'update_stage':
          await bulkUpdateStageMutation.mutateAsync({
            applicationIds: selectedApplications.map(app => app.id),
            stage: selectedStage,
            authorId: 'hr-user',
            authorName: 'HR User'
          });
          alert(`Successfully moved ${selectedCount} candidates to ${selectedStage}`);
          break;

        case 'send_email':
          await bulkSendEmailMutation.mutateAsync({
            candidateIds: Array.from(selectedCandidates),
            template: emailTemplate,
            subject: customSubject || `Update on your application`,
            customMessage
          });
          alert(`Successfully sent emails to ${selectedCount} candidates`);
          break;

        case 'export':
          await bulkExportMutation.mutateAsync({
            candidateIds: Array.from(selectedCandidates),
            format: 'csv',
            fields: ['name', 'email', 'phone', 'experience', 'education', 'skills', 'stage']
          });
          break;

        case 'delete':
          if (window.confirm(`Are you sure you want to remove ${selectedCount} candidate applications? This action cannot be undone.`)) {
            await bulkDeleteMutation.mutateAsync(selectedApplications.map(app => app.id));
            alert(`Successfully removed ${selectedCount} applications`);
          }
          break;
      }
      
      clearSelection();
      setShowActions(false);
      setSelectedAction('');
    } catch (error) {
      console.error('Bulk action failed:', error);
      alert('Action failed. Please try again.');
    }
  };

  const isLoading = bulkUpdateStageMutation.isLoading || 
                   bulkSendEmailMutation.isLoading || 
                   bulkExportMutation.isLoading ||
                   bulkDeleteMutation.isLoading;

  return (
    <div style={{
      position: 'fixed',
      bottom: '2rem',
      left: '50%',
      transform: 'translateX(-50%)',
      backgroundColor: 'white',
      boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
      borderRadius: '0.75rem',
      padding: '1rem 1.5rem',
      border: '1px solid #e5e7eb',
      zIndex: 1000,
      maxWidth: '90vw',
      minWidth: '300px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        {/* Selection Info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{
            width: '20px',
            height: '20px',
            backgroundColor: '#4f46e5',
            borderRadius: '50%',
            color: 'white',
            fontSize: '0.75rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: '600'
          }}>
            {selectedCount}
          </div>
          <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>
            {selectedCount} selected
          </span>
        </div>

        {/* Action Selector */}
        {!showActions ? (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => setShowActions(true)}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#4f46e5',
                color: 'white',
                border: 'none',
                borderRadius: '0.375rem',
                fontSize: '0.875rem',
                fontWeight: '500',
                cursor: 'pointer'
              }}
            >
              Actions
            </button>
            <button
              onClick={clearSelection}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#f3f4f6',
                color: '#374151',
                border: 'none',
                borderRadius: '0.375rem',
                fontSize: '0.875rem',
                cursor: 'pointer'
              }}
            >
              Clear
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              value={selectedAction}
              onChange={(e) => setSelectedAction(e.target.value)}
              style={{
                padding: '0.5rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                fontSize: '0.875rem'
              }}
            >
              <option value="">Choose action...</option>
              <option value="update_stage">Update Stage</option>
              <option value="send_email">Send Email</option>
              <option value="export">Export Data</option>
              <option value="delete">Remove Applications</option>
            </select>

            {/* Stage Selection */}
            {selectedAction === 'update_stage' && (
              <select
                value={selectedStage}
                onChange={(e) => setSelectedStage(e.target.value as ApplicationStage)}
                style={{
                  padding: '0.5rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.375rem',
                  fontSize: '0.875rem'
                }}
              >
                {STAGE_OPTIONS.map(stage => (
                  <option key={stage.value} value={stage.value}>
                    {stage.label}
                  </option>
                ))}
              </select>
            )}

            {/* Email Template Selection */}
            {selectedAction === 'send_email' && (
              <>
                <select
                  value={emailTemplate}
                  onChange={(e) => setEmailTemplate(e.target.value)}
                  style={{
                    padding: '0.5rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.375rem',
                    fontSize: '0.875rem'
                  }}
                >
                  {EMAIL_TEMPLATES.map(template => (
                    <option key={template.value} value={template.value}>
                      {template.label}
                    </option>
                  ))}
                </select>
                {emailTemplate === 'custom' && (
                  <input
                    type="text"
                    placeholder="Subject"
                    value={customSubject}
                    onChange={(e) => setCustomSubject(e.target.value)}
                    style={{
                      padding: '0.5rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.375rem',
                      fontSize: '0.875rem',
                      minWidth: '150px'
                    }}
                  />
                )}
              </>
            )}

            {/* Action Buttons */}
            <button
              onClick={handleAction}
              disabled={!selectedAction || isLoading}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: selectedAction ? '#10b981' : '#d1d5db',
                color: 'white',
                border: 'none',
                borderRadius: '0.375rem',
                fontSize: '0.875rem',
                fontWeight: '500',
                cursor: selectedAction ? 'pointer' : 'not-allowed',
                opacity: isLoading ? 0.6 : 1
              }}
            >
              {isLoading ? 'Processing...' : 'Apply'}
            </button>
            
            <button
              onClick={() => {
                setShowActions(false);
                setSelectedAction('');
              }}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#f3f4f6',
                color: '#374151',
                border: 'none',
                borderRadius: '0.375rem',
                fontSize: '0.875rem',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Custom Message for Email */}
      {selectedAction === 'send_email' && emailTemplate === 'custom' && (
        <div style={{ marginTop: '1rem' }}>
          <textarea
            placeholder="Custom message (optional)"
            value={customMessage}
            onChange={(e) => setCustomMessage(e.target.value)}
            rows={3}
            style={{
              width: '100%',
              padding: '0.5rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.375rem',
              fontSize: '0.875rem',
              resize: 'vertical'
            }}
          />
        </div>
      )}
    </div>
  );
};
