import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCandidates, useApplications, useUpdateApplicationStage } from '../hooks/useCandidates';
import { useJobs } from '../hooks/useJobs';

const CandidateDetailsPage: React.FC = () => {
  const { candidateId } = useParams<{ candidateId: string }>();
  const navigate = useNavigate();

  // Fetch candidate data
  const { data: candidatesData, isLoading: candidatesLoading, error: candidatesError } = useCandidates({
    page: 1,
    pageSize: 100
  });

  // Fetch applications for this candidate
  const { data: applicationsData, isLoading: applicationsLoading } = useApplications({
    candidateId: candidateId
  });

  // Fetch all jobs to display job titles
  const { data: jobsData } = useJobs({ status: 'all', pageSize: 100 });

  const candidates = candidatesData?.data || [];
  const applications = applicationsData || [];
  const jobs = jobsData?.data || [];

  // Find the specific candidate
  const candidate = candidates.find(c => c.id === candidateId);

  // Stage management
  const updateApplicationStageMutation = useUpdateApplicationStage();

  const handleStageChange = async (applicationId: string, newStage: string) => {
    try {
      await updateApplicationStageMutation.mutateAsync({
        id: applicationId,
        stage: newStage,
        authorId: 'hr-user', // In a real app, this would be the current user ID
        authorName: 'HR User' // In a real app, this would be the current user name
      });
    } catch (error) {
      console.error('Failed to update application stage:', error);
    }
  };

  // Available stages for progression
  const stageProgression = {
    applied: ['screening', 'rejected'],
    screening: ['interview', 'rejected'],
    interview: ['offer', 'rejected'],
    offer: ['hired', 'rejected'],
    hired: [],
    rejected: ['applied'] // Allow reactivation
  };

  // Get stage color
  const getStageColor = (stage: string) => {
    const colors = {
      applied: '#3b82f6',
      screening: '#f59e0b',
      interview: '#8b5cf6',
      offer: '#10b981',
      hired: '#22c55e',
      rejected: '#ef4444'
    };
    return colors[stage as keyof typeof colors] || '#6b7280';
  };

  // Get stage display name
  const getStageDisplayName = (stage: string) => {
    const names = {
      applied: 'Applied',
      screening: 'Screening',
      interview: 'Interview',
      offer: 'Offer Extended',
      hired: 'Hired',
      rejected: 'Rejected'
    };
    return names[stage as keyof typeof names] || stage;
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
          <p style={{ marginTop: '1rem', color: '#6b7280' }}>Loading candidate details...</p>
        </div>
      </div>
    );
  }

  if (candidatesError || !candidate) {
    return (
      <div style={{ padding: '2rem' }}>
        <div style={{ 
          background: '#fef2f2', 
          border: '1px solid #fecaca', 
          borderRadius: '0.375rem', 
          padding: '1rem' 
        }}>
          <p style={{ color: '#dc2626' }}>
            {candidatesError ? 'Error loading candidate details.' : 'Candidate not found.'}
          </p>
          <button
            onClick={() => navigate('/candidates')}
            style={{
              marginTop: '0.5rem',
              padding: '0.5rem 1rem',
              backgroundColor: '#dc2626',
              color: 'white',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: 'pointer'
            }}
          >
            Back to Candidates
          </button>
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
        maxWidth: '80rem', 
        margin: '0 auto'
      }}>
        {/* Header with Back Button */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center',
          marginBottom: '2rem'
        }}>
          <button
            onClick={() => navigate('/candidates')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 1rem',
              backgroundColor: 'white',
              border: '1px solid #d1d5db',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              fontSize: '0.875rem',
              color: '#374151'
            }}
          >
            ← Back to Candidates
          </button>
        </div>

        {/* Candidate Profile Header */}
        <div style={{ 
          backgroundColor: 'white',
          borderRadius: '0.5rem',
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
          padding: '2rem',
          marginBottom: '1.5rem'
        }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'flex-start',
            marginBottom: '1.5rem'
          }}>
            <div>
              <h1 style={{ 
                fontSize: '2rem', 
                fontWeight: '700', 
                color: '#111827',
                margin: 0,
                marginBottom: '0.5rem'
              }}>
                {candidate.name}
              </h1>
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '0.25rem'
              }}>
                <p style={{ 
                  color: '#6b7280', 
                  fontSize: '1rem',
                  margin: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  📧 {candidate.email}
                </p>
                {candidate.phone && (
                  <p style={{ 
                    color: '#6b7280', 
                    fontSize: '1rem',
                    margin: 0,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    📞 {candidate.phone}
                  </p>
                )}
              </div>
            </div>
            
            <div style={{ textAlign: 'right' }}>
              <p style={{ 
                color: '#9ca3af', 
                fontSize: '0.875rem',
                margin: 0
              }}>
                Joined {new Date(candidate.createdAt).toLocaleDateString()}
              </p>
              <div style={{
                marginTop: '0.5rem',
                padding: '0.25rem 0.75rem',
                backgroundColor: applications.length > 0 ? '#f0f9ff' : '#f3f4f6',
                color: applications.length > 0 ? '#0369a1' : '#6b7280',
                borderRadius: '9999px',
                fontSize: '0.75rem',
                fontWeight: '500'
              }}>
                {applications.length} Active Application{applications.length !== 1 ? 's' : ''}
              </div>
            </div>
          </div>
        </div>

        {/* Applications Section */}
        <div style={{ 
          backgroundColor: 'white',
          borderRadius: '0.5rem',
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
          overflow: 'hidden'
        }}>
          <div style={{ 
            padding: '1.5rem',
            borderBottom: '1px solid #f3f4f6'
          }}>
            <h2 style={{ 
              fontSize: '1.25rem', 
              fontWeight: '600', 
              color: '#111827',
              margin: 0
            }}>
              Application History
            </h2>
            <p style={{ 
              color: '#6b7280', 
              fontSize: '0.875rem',
              margin: '0.25rem 0 0 0'
            }}>
              Track this candidate's progress across all job applications
            </p>
          </div>

          {applications.length === 0 ? (
            <div style={{ 
              padding: '3rem', 
              textAlign: 'center' 
            }}>
              <p style={{ color: '#6b7280', fontSize: '1.125rem' }}>
                No applications yet
              </p>
              <p style={{ color: '#9ca3af', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                This candidate hasn't applied to any positions yet
              </p>
            </div>
          ) : (
            <div>
              {applications.map((application: any) => {
                const job = jobs.find(j => j.id === application.jobId);
                
                return (
                  <div 
                    key={application.id}
                    style={{ 
                      padding: '1.5rem',
                      borderBottom: '1px solid #f3f4f6'
                    }}
                  >
                    {/* Job and Application Info */}
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'flex-start',
                      marginBottom: '1rem'
                    }}>
                      <div>
                        <h3 style={{ 
                          fontSize: '1.125rem', 
                          fontWeight: '600', 
                          color: '#111827',
                          margin: 0,
                          marginBottom: '0.25rem'
                        }}>
                          {job?.title || 'Unknown Position'}
                        </h3>
                        <p style={{ 
                          color: '#6b7280', 
                          fontSize: '0.875rem',
                          margin: 0
                        }}>
                          Job ID: {job?.id}
                        </p>
                      </div>
                      
                      <div style={{ textAlign: 'right' }}>
                        <div style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.375rem 0.75rem',
                          backgroundColor: getStageColor(application.stage),
                          color: 'white',
                          borderRadius: '0.375rem',
                          fontSize: '0.75rem',
                          fontWeight: '500',
                          marginBottom: '0.75rem'
                        }}>
                          <div style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            backgroundColor: 'rgba(255, 255, 255, 0.8)'
                          }}></div>
                          {getStageDisplayName(application.stage)}
                        </div>
                        
                        {/* Stage Management Buttons */}
                        <div style={{ 
                          display: 'flex', 
                          flexDirection: 'column', 
                          gap: '0.5rem',
                          alignItems: 'flex-end'
                        }}>
                          {stageProgression[application.stage as keyof typeof stageProgression]?.map((nextStage) => (
                            <button
                              key={nextStage}
                              onClick={() => handleStageChange(application.id, nextStage)}
                              disabled={updateApplicationStageMutation.isLoading}
                              style={{
                                padding: '0.375rem 0.75rem',
                                fontSize: '0.75rem',
                                fontWeight: '500',
                                border: '1px solid #d1d5db',
                                borderRadius: '0.375rem',
                                backgroundColor: nextStage === 'rejected' ? '#fef2f2' : '#f0f9ff',
                                color: nextStage === 'rejected' ? '#dc2626' : '#1d4ed8',
                                cursor: updateApplicationStageMutation.isLoading ? 'not-allowed' : 'pointer',
                                opacity: updateApplicationStageMutation.isLoading ? 0.6 : 1
                              }}
                            >
                              {updateApplicationStageMutation.isLoading ? 'Updating...' : `Move to ${getStageDisplayName(nextStage)}`}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Application Timeline */}
                    <div style={{ 
                      backgroundColor: '#f9fafb',
                      borderRadius: '0.375rem',
                      padding: '1rem'
                    }}>
                      <h4 style={{ 
                        fontSize: '0.875rem', 
                        fontWeight: '500', 
                        color: '#374151',
                        margin: '0 0 0.75rem 0'
                      }}>
                        Application Timeline
                      </h4>
                      
                      <div style={{ 
                        display: 'flex', 
                        flexDirection: 'column', 
                        gap: '0.5rem' 
                      }}>
                        <div style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '0.75rem'
                        }}>
                          <div style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            backgroundColor: '#3b82f6'
                          }}></div>
                          <span style={{ 
                            fontSize: '0.875rem', 
                            color: '#374151'
                          }}>
                            Applied on {new Date(application.appliedAt).toLocaleDateString()}
                          </span>
                        </div>
                        
                        {application.stage !== 'applied' && (
                          <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '0.75rem'
                          }}>
                            <div style={{
                              width: '8px',
                              height: '8px',
                              borderRadius: '50%',
                              backgroundColor: getStageColor(application.stage)
                            }}></div>
                            <span style={{ 
                              fontSize: '0.875rem', 
                              color: '#374151'
                            }}>
                              Moved to {getStageDisplayName(application.stage)} stage
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Job Description Preview */}
                    {job?.description && (
                      <div style={{ marginTop: '1rem' }}>
                        <h4 style={{ 
                          fontSize: '0.875rem', 
                          fontWeight: '500', 
                          color: '#374151',
                          margin: '0 0 0.5rem 0'
                        }}>
                          Job Description
                        </h4>
                        <p style={{ 
                          color: '#6b7280', 
                          fontSize: '0.875rem',
                          lineHeight: '1.5',
                          margin: 0
                        }}>
                          {job.description.substring(0, 200)}
                          {job.description.length > 200 && '...'}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CandidateDetailsPage;
