import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useJob } from '../hooks/useJobs';

interface JobDetailsPageProps {}

export const JobDetailsPage: React.FC<JobDetailsPageProps> = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: job, isLoading: jobLoading, error: jobError } = useJob(id!);

  if (!id) {
    navigate('/jobs');
    return null;
  }

  if (jobLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '400px'
      }}>
        <div>Loading job details...</div>
      </div>
    );
  }

  if (jobError || !job) {
    return (
      <div style={{
        padding: '2rem',
        textAlign: 'center',
        color: '#dc2626'
      }}>
        <h2>Job not found</h2>
        <p>The job you're looking for doesn't exist or has been removed.</p>
        <button
          onClick={() => navigate('/jobs')}
          style={{
            marginTop: '1rem',
            padding: '0.5rem 1rem',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '0.25rem',
            cursor: 'pointer'
          }}
        >
          Back to Jobs
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '2rem',
        paddingBottom: '1rem',
        borderBottom: '1px solid #e5e7eb'
      }}>
        <div>
          <button
            onClick={() => navigate('/jobs')}
            style={{
              marginBottom: '1rem',
              padding: '0.5rem 1rem',
              backgroundColor: '#f3f4f6',
              border: '1px solid #d1d5db',
              borderRadius: '0.25rem',
              cursor: 'pointer'
            }}
          >
            ← Back to Jobs
          </button>
          <h1 style={{ margin: '0 0 0.5rem 0', color: '#111827' }}>{job.title}</h1>
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.875rem', color: '#6b7280' }}>
            <span style={{
              padding: '0.25rem 0.75rem',
              backgroundColor: job.status === 'active' ? '#dcfce7' : '#fee2e2',
              color: job.status === 'active' ? '#166534' : '#991b1b',
              borderRadius: '1rem',
              fontSize: '0.75rem',
              fontWeight: '500'
            }}>
              {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
            </span>
            {job.tags.length > 0 && (
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {job.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    style={{
                      backgroundColor: '#dbeafe',
                      color: '#1e40af',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '1rem',
                      fontSize: '0.75rem',
                      fontWeight: '500'
                    }}
                  >
                    {tag}
                  </span>
                ))}
                {job.tags.length > 3 && (
                  <span style={{ color: '#6b7280', fontSize: '0.75rem' }}>
                    +{job.tags.length - 3} more
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Job Details Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '2fr 1fr',
        gap: '2rem',
        marginBottom: '2rem'
      }}>
        {/* Job Information */}
        <div>
          <div style={{
            backgroundColor: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '0.5rem',
            padding: '1.5rem',
            marginBottom: '1rem'
          }}>
            <h2 style={{ margin: '0 0 1rem 0', color: '#111827', fontSize: '1.25rem' }}>Job Description</h2>
            <div style={{ 
              color: '#374151', 
              lineHeight: '1.6',
              whiteSpace: 'pre-wrap'
            }}>
              {job.description}
            </div>
          </div>

          {job.requirements && (
            <div style={{
              backgroundColor: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '0.5rem',
              padding: '1.5rem',
              marginBottom: '1rem'
            }}>
              <h2 style={{ margin: '0 0 1rem 0', color: '#111827', fontSize: '1.25rem' }}>Requirements</h2>
              <div style={{ 
                color: '#374151', 
                lineHeight: '1.6',
                whiteSpace: 'pre-wrap'
              }}>
                {job.requirements}
              </div>
            </div>
          )}
        </div>

        {/* Job Metadata */}
        <div>
          <div style={{
            backgroundColor: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '0.5rem',
            padding: '1.5rem'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#111827', fontSize: '1.125rem' }}>Job Details</h3>
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Status
                </div>
                <div style={{ fontWeight: '600', color: job.status === 'active' ? '#059669' : '#dc2626' }}>
                  {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Order
                </div>
                <div style={{ fontWeight: '600', color: '#111827' }}>#{job.order}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Slug
                </div>
                <div style={{ fontWeight: '600', color: '#111827' }}>{job.slug}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Tags
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                  {job.tags.length > 0 ? job.tags.map((tag) => (
                    <span
                      key={tag}
                      style={{
                        backgroundColor: '#dbeafe',
                        color: '#1e40af',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '1rem',
                        fontSize: '0.75rem',
                        fontWeight: '500'
                      }}
                    >
                      {tag}
                    </span>
                  )) : (
                    <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>No tags</span>
                  )}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Posted
                </div>
                <div style={{ color: '#6b7280' }}>
                  {new Date(job.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Assessment Management Section */}
      <div style={{
        backgroundColor: 'white',
        border: '1px solid #e5e7eb',
        borderRadius: '0.5rem',
        padding: '1.5rem',
        marginBottom: '1rem'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem'
        }}>
          <h2 style={{ margin: 0, color: '#111827', fontSize: '1.25rem' }}>
            Job Assessment
          </h2>
          <button
            onClick={() => navigate(`/jobs/${job.id}/assessment`)}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#4f46e5',
              color: 'white',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500'
            }}
          >
            Manage Assessment
          </button>
        </div>
        
        <div style={{ color: '#6b7280', marginBottom: '1rem' }}>
          <p>Create and manage assessment questionnaires for this position.</p>
          <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
            Assessments help evaluate candidate skills and qualifications systematically.
          </p>
        </div>
        
        <div style={{
          padding: '1.5rem',
          backgroundColor: '#f9fafb',
          borderRadius: '0.375rem',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📝</div>
          <div style={{ fontWeight: '500', color: '#374151' }}>Assessment Builder</div>
          <div style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem' }}>
            Create questionnaires, skill tests, and evaluation forms
          </div>
        </div>
      </div>

      {/* Candidate Management Section */}
      <div style={{
        backgroundColor: 'white',
        border: '1px solid #e5e7eb',
        borderRadius: '0.5rem',
        padding: '1.5rem',
        marginBottom: '1rem'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem'
        }}>
          <h2 style={{ margin: 0, color: '#111827', fontSize: '1.25rem' }}>
            Candidate Pipeline
          </h2>
          <button
            onClick={() => navigate('/candidates')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#10b981',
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
        
        <div style={{ color: '#6b7280', marginBottom: '1rem' }}>
          <p>Track and manage candidates who have applied for this position.</p>
          <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
            Move candidates through hiring stages and manage their application progress.
          </p>
        </div>
        
        <div style={{
          padding: '1.5rem',
          backgroundColor: '#f9fafb',
          borderRadius: '0.375rem',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>👥</div>
          <div style={{ fontWeight: '500', color: '#374151' }}>Hiring Workflow</div>
          <div style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem' }}>
            Applied • Screening • Interview • Offer • Hired
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetailsPage;
