import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  DndContext, 
  DragEndEvent, 
  DragOverlay, 
  DragStartEvent,
  closestCorners,
  useSensor,
  useSensors,
  PointerSensor
} from '@dnd-kit/core';
import { useCandidates, useApplications, useUpdateApplicationStage } from '../hooks/useCandidates';
import { useJobs } from '../hooks/useJobs';
import { ApplicationStage } from '../types';
import { DroppableStage } from '../components/DroppableStage';
import { DraggableCandidateCard } from '../components/DraggableCandidateCard';
import { SelectableCandidateCard } from '../components/SelectableCandidateCard';
import { BulkActionsToolbar } from '../components/BulkActionsToolbar';
import { BulkOperationsProvider, useBulkOperations } from '../contexts/BulkOperationsContext';

// Stage configuration
const STAGES: { id: ApplicationStage; title: string; color: string }[] = [
  { id: 'applied', title: 'Applied', color: '#3b82f6' },
  { id: 'screening', title: 'Screening', color: '#f59e0b' },
  { id: 'interview', title: 'Interview', color: '#8b5cf6' },
  { id: 'offer', title: 'Offer', color: '#10b981' },
  { id: 'hired', title: 'Hired', color: '#22c55e' },
  { id: 'rejected', title: 'Rejected', color: '#ef4444' }
];

interface StageColumnProps {
  stage: { id: ApplicationStage; title: string; color: string };
  candidates: any[];
  applications: any[];
  jobs: any[];
}

const StageColumn: React.FC<StageColumnProps> = ({ stage, candidates, applications, jobs }) => {
  const { isSelectionMode, selectedCandidates, selectAll, toggleCandidate } = useBulkOperations();
  
  // Filter applications for this stage
  const stageApplications = applications.filter((app: any) => app.stage === stage.id);
  
  // Get candidates for these applications
  const stageCandidates = stageApplications.map((app: any) => ({
    candidate: candidates.find((c: any) => c.id === app.candidateId),
    application: app,
    job: jobs.find((j: any) => j.id === app.jobId)
  })).filter((item: any) => item.candidate);

  const handleSelectAll = () => {
    const candidateIds = stageCandidates.map(({ candidate }) => candidate.id);
    if (allSelected) {
      // Deselect all candidates in this stage
      candidateIds.forEach(id => toggleCandidate(id));
    } else {
      selectAll(candidateIds);
    }
  };

  const allSelected = stageCandidates.length > 0 && 
    stageCandidates.every(({ candidate }) => selectedCandidates.has(candidate.id));

  return (
    <div style={{ 
      height: '100%',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Modern Stage Header */}
      <div style={{
        background: `linear-gradient(135deg, ${stage.color}15, ${stage.color}05)`,
        borderRadius: '16px 16px 0 0',
        padding: '20px',
        border: `2px solid ${stage.color}30`,
        borderBottom: 'none',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            background: stage.color,
            boxShadow: `0 0 12px ${stage.color}60`
          }}></div>
          <h3 style={{
            fontSize: '18px',
            fontWeight: '700',
            color: '#2d3748',
            margin: 0
          }}>
            {stage.title}
          </h3>
          {isSelectionMode && stageCandidates.length > 0 && (
            <button
              onClick={handleSelectAll}
              style={{
                border: 'none',
                cursor: 'pointer',
                fontSize: '12px',
                color: '#667eea',
                fontWeight: '600',
                padding: '4px 8px',
                borderRadius: '6px',
                background: 'rgba(102, 126, 234, 0.1)'
              }}
            >
              {allSelected ? '↩️ Unselect' : '✅ Select All'}
            </button>
          )}
        </div>
        
        <div style={{
          background: stage.color,
          color: 'white',
          fontSize: '14px',
          fontWeight: '700',
          padding: '6px 12px',
          borderRadius: '20px',
          minWidth: '32px',
          textAlign: 'center',
          boxShadow: `0 4px 12px ${stage.color}40`
        }}>
          {stageCandidates.length}
        </div>
      </div>

      {/* Droppable Area with Modern Styling */}
      <DroppableStage id={stage.id}>
        <div style={{
          background: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(10px)',
          border: `2px solid ${stage.color}30`,
          borderTop: 'none',
          borderRadius: '0 0 16px 16px',
          minHeight: '500px',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          {stageCandidates.length === 0 ? (
            <div style={{
              textAlign: 'center',
              color: '#a0aec0',
              padding: '60px 20px',
              fontSize: '14px',
              fontWeight: '500',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
              background: `linear-gradient(135deg, ${stage.color}05, transparent)`,
              borderRadius: '12px',
              border: `2px dashed ${stage.color}30`
            }}>
              <div style={{ 
                fontSize: '32px', 
                marginBottom: '12px',
                opacity: 0.5
              }}>
                📝
              </div>
              <div>Drop candidates here</div>
              <div style={{ 
                fontSize: '12px', 
                opacity: 0.7,
                marginTop: '4px'
              }}>
                or drag from other stages
              </div>
            </div>
          ) : (
            stageCandidates.map(({ candidate, application, job }) => (
              <SelectableCandidateCard
                key={application.id}
                candidateId={candidate.id}
                style={{ marginBottom: '0' }}
              >
                <DraggableCandidateCard
                  id={application.id}
                  candidate={candidate}
                  application={application}
                  job={job}
                />
              </SelectableCandidateCard>
            ))
          )}
        </div>
      </DroppableStage>
    </div>
  );
};

const PipelinePageContent: React.FC = () => {
  const navigate = useNavigate();
  const [selectedJob, setSelectedJob] = useState<string>('all');
  const [draggedCandidate, setDraggedCandidate] = useState<any>(null);
  const { isSelectionMode, toggleSelectionMode, selectedCandidates, selectAll, clearSelection } = useBulkOperations();

  // Fetch data
  const { data: candidatesData, isLoading: candidatesLoading } = useCandidates({
    page: 1,
    pageSize: 100
  });

  const { data: applicationsData, isLoading: applicationsLoading } = useApplications({
    jobId: selectedJob === 'all' ? undefined : selectedJob
  });

  const { data: jobsData } = useJobs({ status: 'all', pageSize: 100 });

  const updateApplicationStageMutation = useUpdateApplicationStage();

  const candidates = candidatesData?.data || [];
  const applications = applicationsData || [];
  const jobs = jobsData?.data || [];

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    if (isSelectionMode) return; // Disable drag during selection mode
    
    const applicationId = event.active.id as string;
    const application = applications.find((app: any) => app.id === applicationId);
    const candidate = candidates.find((c: any) => c.id === application?.candidateId);
    const job = jobs.find((j: any) => j.id === application?.jobId);
    
    if (candidate && application && job) {
      setDraggedCandidate({ candidate, application, job });
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setDraggedCandidate(null);

    if (!over || isSelectionMode) return;

    const applicationId = active.id as string;
    const newStage = over.id as ApplicationStage;
    const application = applications.find((app: any) => app.id === applicationId);

    if (application && application.stage !== newStage) {
      try {
        await updateApplicationStageMutation.mutateAsync({
          id: applicationId,
          stage: newStage,
          authorId: 'hr-user',
          authorName: 'HR User'
        });
      } catch (error) {
        console.error('Failed to update application stage:', error);
        alert('Failed to move candidate. Please try again.');
      }
    }
  };

  const handleSelectAllVisible = () => {
    const visibleCandidateIds = candidates.map((c: any) => c.id);
    selectAll(visibleCandidateIds);
  };

  if (candidatesLoading || applicationsLoading) {
    return (
      <div style={{ padding: '2rem' }}>
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          <div style={{ 
            display: 'inline-block', 
            width: '40px', 
            height: '40px', 
            border: '4px solid #f3f4f6',
            borderTop: '4px solid #4f46e5',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}></div>
          <p style={{ marginTop: '1rem', color: '#6b7280' }}>Loading pipeline...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '0' }}>
      {/* Header Section */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '32px'
      }}>
        <div>
          <h1 style={{ 
            fontSize: '32px', 
            fontWeight: '800', 
            color: '#1a202c',
            margin: '0 0 8px 0',
            background: 'linear-gradient(135deg, #667eea, #764ba2)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Hiring Pipeline
          </h1>
          <p style={{ 
            color: '#718096', 
            fontSize: '16px', 
            margin: 0
          }}>
            {isSelectionMode ? 
              '✋ Select candidates for bulk actions' : 
              '🎯 Drag candidates between stages to manage their hiring progress'
            }
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <select
            value={selectedJob}
            onChange={(e) => setSelectedJob(e.target.value)}
            style={{
              padding: '12px 16px',
              border: '2px solid rgba(102, 126, 234, 0.2)',
              borderRadius: '12px',
              fontSize: '14px',
              background: 'rgba(255, 255, 255, 0.9)',
              outline: 'none',
              fontWeight: '500'
            }}
          >
            <option value="all">All Positions</option>
            {jobs.map((job: any) => (
              <option key={job.id} value={job.id}>{job.title}</option>
            ))}
          </select>
          
          <button
            onClick={toggleSelectionMode}
            style={{
              padding: '12px 20px',
              background: isSelectionMode 
                ? 'linear-gradient(135deg, #e53e3e, #c53030)' 
                : 'linear-gradient(135deg, #667eea, #764ba2)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              transition: 'all 0.3s ease',
              boxShadow: isSelectionMode
                ? '0 4px 16px rgba(229, 62, 62, 0.3)'
                : '0 4px 16px rgba(102, 126, 234, 0.3)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = isSelectionMode
                ? '0 8px 24px rgba(229, 62, 62, 0.4)'
                : '0 8px 24px rgba(102, 126, 234, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = isSelectionMode
                ? '0 4px 16px rgba(229, 62, 62, 0.3)'
                : '0 4px 16px rgba(102, 126, 234, 0.3)';
            }}
          >
            {isSelectionMode ? '❌ Cancel Selection' : '✅ Select Mode'}
          </button>

          {isSelectionMode && (
            <button
              onClick={handleSelectAllVisible}
              style={{
                padding: '12px 20px',
                background: 'linear-gradient(135deg, #48bb78, #38a169)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 16px rgba(72, 187, 120, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(72, 187, 120, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(72, 187, 120, 0.3)';
              }}
            >
              🎯 Select All
            </button>
          )}
          
          <button
            onClick={() => navigate('/candidates')}
            style={{
              padding: '12px 20px',
              background: 'rgba(255, 255, 255, 0.9)',
              border: '2px solid rgba(102, 126, 234, 0.2)',
              borderRadius: '12px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              color: '#4a5568',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(102, 126, 234, 0.1)';
              e.currentTarget.style.borderColor = '#667eea';
              e.currentTarget.style.color = '#667eea';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.9)';
              e.currentTarget.style.borderColor = 'rgba(102, 126, 234, 0.2)';
              e.currentTarget.style.color = '#4a5568';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            📋 List View
          </button>
        </div>
      </div>

      {/* Selection Info */}
      {isSelectionMode && selectedCandidates.size > 0 && (
        <div style={{
          backgroundColor: '#eff6ff',
          border: '1px solid #bfdbfe',
          borderRadius: '0.5rem',
          padding: '1rem',
          marginBottom: '1rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span style={{ fontSize: '0.875rem', color: '#1d4ed8' }}>
            {selectedCandidates.size} candidate{selectedCandidates.size !== 1 ? 's' : ''} selected
          </span>
          <button
            onClick={clearSelection}
            style={{
              fontSize: '0.875rem',
              color: '#dc2626',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
          >
            Clear Selection
          </button>
        </div>
      )}

      {/* Stats Summary */}
      <div style={{ 
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        {STAGES.map(stage => {
          const count = applications.filter((app: any) => app.stage === stage.id).length;
          return (
            <div
              key={stage.id}
              style={{
                backgroundColor: 'white',
                padding: '1rem',
                borderRadius: '0.5rem',
                boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
                textAlign: 'center',
                border: '1px solid #e5e7eb'
              }}
            >
              <div style={{
                fontSize: '1.5rem',
                fontWeight: '700',
                color: stage.color,
                marginBottom: '0.25rem'
              }}>
                {count}
              </div>
              <div style={{
                fontSize: '0.75rem',
                color: '#6b7280',
                fontWeight: '500'
              }}>
                {stage.title}
              </div>
            </div>
          );
        })}
      </div>

      {/* Pipeline Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div style={{ 
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '24px',
          marginBottom: '32px'
        }}>
          {STAGES.map(stage => (
            <div key={stage.id} style={{ minHeight: '600px' }}>
              <StageColumn
                stage={stage}
                candidates={candidates}
                applications={applications}
                jobs={jobs}
              />
            </div>
          ))}
        </div>

        <DragOverlay>
          {draggedCandidate && !isSelectionMode && (
            <div style={{
              transform: 'rotate(-3deg) scale(1.05)',
              filter: 'drop-shadow(0 25px 50px rgba(0, 0, 0, 0.25))',
              opacity: 0.95,
              pointerEvents: 'none',
              zIndex: 9999
            }}>
              <div style={{
                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.85))',
                borderRadius: '12px',
                border: '2px solid #667eea',
                padding: '16px',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 20px 40px rgba(102, 126, 234, 0.3)'
              }}>
                <div style={{ marginBottom: '8px' }}>
                  <h4 style={{ 
                    fontSize: '14px', 
                    fontWeight: '600', 
                    color: '#1a202c',
                    margin: 0
                  }}>
                    {draggedCandidate.candidate.name}
                  </h4>
                  <p style={{ 
                    fontSize: '12px', 
                    color: '#4a5568',
                    margin: '4px 0 0 0'
                  }}>
                    {draggedCandidate.candidate.email}
                  </p>
                </div>
                
                <div style={{ marginBottom: '8px' }}>
                  <p style={{ 
                    fontSize: '12px', 
                    fontWeight: '500',
                    color: '#2d3748',
                    margin: 0
                  }}>
                    {draggedCandidate.job?.title || 'Unknown Position'}
                  </p>
                </div>
                
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '11px',
                  color: '#718096'
                }}>
                  <span>Applied {new Date(draggedCandidate.application.appliedAt).toLocaleDateString()}</span>
                  <span style={{
                    padding: '2px 8px',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    borderRadius: '12px',
                    fontSize: '10px',
                    fontWeight: '600',
                    color: '#667eea'
                  }}>
                    Moving...
                  </span>
                </div>
              </div>
            </div>
          )}
        </DragOverlay>
      </DndContext>

      {/* Modern Empty State */}
      {applications.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '80px 40px',
          background: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(10px)',
          borderRadius: '20px',
          border: '2px dashed rgba(102, 126, 234, 0.3)',
          marginTop: '32px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ 
            fontSize: '64px', 
            marginBottom: '24px',
            filter: 'grayscale(0.3)'
          }}>
            🎯
          </div>
          <h3 style={{ 
            fontSize: '28px',
            fontWeight: '700',
            color: '#2d3748',
            margin: '0 0 16px 0',
            background: 'linear-gradient(135deg, #667eea, #764ba2)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Ready to build your team?
          </h3>
          <p style={{ 
            color: '#718096',
            marginBottom: '32px',
            fontSize: '18px',
            maxWidth: '400px',
            margin: '0 auto 32px'
          }}>
            When candidates apply for jobs, they'll appear here in your hiring pipeline for easy management.
          </p>
          <button
            onClick={() => navigate('/candidates')}
            style={{
              padding: '16px 32px',
              background: 'linear-gradient(135deg, #667eea, #764ba2)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: '600',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(102, 126, 234, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 16px rgba(102, 126, 234, 0.3)';
            }}
          >
            ➕ View All Candidates
          </button>
        </div>
      )}

      {/* Bulk Actions Toolbar */}
      <BulkActionsToolbar candidateIds={candidates.map((c: any) => c.id)} applications={applications} />
    </div>
  );
};

const PipelinePage: React.FC = () => {
  return (
    <BulkOperationsProvider>
      <PipelinePageContent />
    </BulkOperationsProvider>
  );
};

export default PipelinePage;
