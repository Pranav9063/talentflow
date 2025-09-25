import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useJob } from '../hooks/useJobs';

const JobDetailsPage: React.FC = () => {
  const { jobId } = useParams<{ jobId: string }>();
  
  const { data: job, isLoading: jobLoading, error: jobError } = useJob(jobId!);

  if (jobLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <p>Loading job details...</p>
      </div>
    );
  }

  if (jobError || !job) {
    return (
      <div style={{ textAlign: 'center', color: '#dc2626', padding: '2rem' }}>
        <h2>Job Not Found</h2>
        <p>The job you're looking for doesn't exist or has been removed.</p>
        <Link 
          to="/jobs" 
          style={{ color: '#4f46e5', textDecoration: 'underline' }}
        >
          Back to Jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="px-4 py-8">
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Link 
            to="/jobs" 
            style={{ color: '#6b7280', textDecoration: 'none', fontSize: '0.875rem' }}
          >
            ← Back to Jobs
          </Link>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.5rem' }}>
              {job.title}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span
                style={{
                  padding: '0.25rem 0.75rem',
                  borderRadius: '9999px',
                  fontSize: '0.75rem',
                  fontWeight: '600',
                  backgroundColor: job.status === 'active' ? '#dcfce7' : '#f3f4f6',
                  color: job.status === 'active' ? '#166534' : '#374151'
                }}
              >
                {job.status}
              </span>
              <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                Created: {new Date(job.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Job Details */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '2fr 1fr', 
        gap: '2rem', 
        marginBottom: '3rem' 
      }}>
        {/* Main Details */}
        <div>
          {job.description && (
            <div style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem' }}>
                Description
              </h2>
              <div style={{ 
                color: '#374151', 
                lineHeight: '1.6',
                whiteSpace: 'pre-wrap'
              }}>
                {job.description}
              </div>
            </div>
          )}

          {job.requirements && (
            <div style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem' }}>
                Requirements
              </h2>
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

        {/* Sidebar */}
        <div>
          {job.tags.length > 0 && (
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem' }}>
                Tags
              </h3>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {job.tags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      backgroundColor: '#dbeafe',
                      color: '#1e40af',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '9999px',
                      fontSize: '0.75rem',
                      fontWeight: '500'
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div style={{
            border: '1px solid #e5e7eb',
            borderRadius: '0.5rem',
            padding: '1.5rem',
            backgroundColor: '#f9fafb'
          }}>
            <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem' }}>
              Job Information
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6b7280' }}>URL Slug:</span>
                <span style={{ fontWeight: '600' }}>{job.slug}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6b7280' }}>Status:</span>
                <span style={{ fontWeight: '600' }}>{job.status}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6b7280' }}>Created:</span>
                <span style={{ fontWeight: '600' }}>{new Date(job.createdAt).toLocaleDateString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6b7280' }}>Updated:</span>
                <span style={{ fontWeight: '600' }}>{new Date(job.updatedAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Placeholder for Applications Section */}
      <div style={{
        border: '1px solid #e5e7eb',
        borderRadius: '0.5rem',
        padding: '2rem',
        textAlign: 'center',
        backgroundColor: '#f9fafb'
      }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1rem' }}>
          Applications
        </h2>
        <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
          Candidate applications and tracking will be available here once the candidates feature is implemented.
        </p>
        <Link
          to="/candidates"
          style={{
            color: '#4f46e5',
            textDecoration: 'underline'
          }}
        >
          Go to Candidates Page
        </Link>
      </div>
    </div>
  );
};

export default JobDetailsPage;
