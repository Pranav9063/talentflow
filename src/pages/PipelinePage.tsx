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
  // Filter applications for this stage
  const stageApplications = applications.filter((app: any) => app.stage === stage.id);
  
  // Get candidates for these applications
  const stageCandidates = stageApplications.map((app: any) => ({
    candidate: candidates.find((c: any) => c.id === app.candidateId),
    application: app,
    job: jobs.find((j: any) => j.id === app.jobId)
  })).filter((item: any) => item.candidate);

  return (
    <div style={{ 
      flex: '1',
      minWidth: '280px',
      backgroundColor: '#f9fafb',
      borderRadius: '0.5rem',
      padding: '1rem',
      border: '1px solid #e5e7eb'
    }}>
      {/* Column Header */}
      <div style={{ 
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            backgroundColor: stage.color
          }}></div>
          <h3 style={{ 
            fontSize: '0.875rem',
            fontWeight: '600',
            color: '#374151',
            margin: 0
          }}>
            {stage.title}
          </h3>
        </div>
        <span style={{
          backgroundColor: stage.color,
          color: 'white',
          fontSize: '0.75rem',
          fontWeight: '600',
          padding: '0.25rem 0.5rem',
          borderRadius: '9999px',
          minWidth: '1.5rem',
          textAlign: 'center'
        }}>
          {stageCandidates.length}
        </span>
      </div>

      {/* Droppable Area */}
      <DroppableStage id={stage.id}>
        {stageCandidates.length === 0 ? (
          <div style={{
            textAlign: 'center',
            color: '#9ca3af',
            padding: '2rem 1rem',
            fontSize: '0.875rem',
            fontStyle: 'italic',
            minHeight: '400px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            Drop candidates here
          </div>
        ) : (
          stageCandidates.map(({ candidate, application, job }) => (
            <DraggableCandidateCard
              key={application.id}
              id={application.id}
              candidate={candidate}
              application={application}
              job={job}
            />
          ))
        )}
      </DroppableStage>
    </div>
  );
};

const PipelinePage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedJob, setSelectedJob] = useState<string>('all');
  const [draggedCandidate, setDraggedCandidate] = useState<any>(null);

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

    if (!over) return;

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
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#f9fafb',
      padding: '1rem'
    }}>
      <div style={{ 
        maxWidth: '100%', 
        margin: '0 auto'
      }}>
        {/* Header */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '2rem'
        }}>
          <div>
            <h1 style={{ 
              fontSize: '1.875rem', 
              fontWeight: '700', 
              color: '#111827',
              margin: 0
            }}>
              Hiring Pipeline
            </h1>
            <p style={{ 
              color: '#6b7280', 
              marginTop: '0.25rem',
              margin: 0
            }}>
              Drag candidates between stages to manage their hiring progress
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <select
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
              style={{
                padding: '0.5rem 0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                fontSize: '0.875rem',
                backgroundColor: 'white'
              }}
            >
              <option value="all">All Jobs</option>
              {jobs.map(job => (
                <option key={job.id} value={job.id}>{job.title}</option>
              ))}
            </select>
            
            <button
              onClick={() => navigate('/candidates')}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: 'white',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#374151'
              }}
            >
              List View
            </button>
          </div>
        </div>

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
            display: 'flex',
            gap: '1rem',
            overflowX: 'auto',
            paddingBottom: '1rem'
          }}>
            {STAGES.map(stage => (
              <div
                key={stage.id}
                id={stage.id}
                style={{ minWidth: '280px' }}
              >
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
            {draggedCandidate && (
              <DraggableCandidateCard
                id={draggedCandidate.application.id}
                candidate={draggedCandidate.candidate}
                application={draggedCandidate.application}
                job={draggedCandidate.job}
              />
            )}
          </DragOverlay>
        </DndContext>

        {/* Empty State */}
        {applications.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '4rem',
            backgroundColor: 'white',
            borderRadius: '0.5rem',
            border: '2px dashed #d1d5db',
            marginTop: '2rem'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👥</div>
            <h3 style={{ 
              fontSize: '1.125rem',
              fontWeight: '600',
              color: '#374151',
              margin: '0 0 0.5rem 0'
            }}>
              No candidates yet
            </h3>
            <p style={{ 
              color: '#6b7280',
              marginBottom: '1.5rem'
            }}>
              When candidates apply for jobs, they'll appear here for you to manage.
            </p>
            <button
              onClick={() => navigate('/candidates')}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#4f46e5',
                color: 'white',
                border: 'none',
                borderRadius: '0.375rem',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500'
              }}
            >
              View All Candidates
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PipelinePage;
