import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useJobs, useCreateJob, useUpdateJob, useDeleteJob } from '../hooks/useJobs';
import { JobFilters, Job } from '../types';
import JobModal from '../components/JobModal';
import ConfirmationDialog from '../components/ConfirmationDialog';

const JobsPage: React.FC = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<JobFilters>({
    page: 1,
    pageSize: 10,
    status: 'all',
    search: '',
    sort: 'order',
    sortOrder: 'asc'
  });

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [jobToDelete, setJobToDelete] = useState<Job | null>(null);

  const { data: jobsResponse, isLoading, error } = useJobs(filters);
  const createJobMutation = useCreateJob();
  const updateJobMutation = useUpdateJob();
  const deleteJobMutation = useDeleteJob();

  const handleCreateJob = async (jobData: any) => {
    try {
      await createJobMutation.mutateAsync(jobData);
      setIsCreateModalOpen(false);
    } catch (error) {
      console.error('Failed to create job:', error);
    }
  };

  const handleEditJob = async (jobData: any) => {
    if (!editingJob) return;
    
    try {
      // Don't update order field through the general update endpoint
      const { order, ...updateData } = jobData;
      
      await updateJobMutation.mutateAsync({
        id: editingJob.id,
        ...updateData
      });
      setEditingJob(null);
    } catch (error) {
      console.error('Failed to update job:', error);
    }
  };

  const handleDeleteJob = async () => {
    if (!jobToDelete) return;
    
    try {
      await deleteJobMutation.mutateAsync(jobToDelete.id);
      setJobToDelete(null);
    } catch (error) {
      console.error('Failed to delete job:', error);
    }
  };

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <p>Loading jobs...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', color: '#dc2626', padding: '2rem' }}>
        <p>Error loading jobs. Please try again.</p>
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
            Job Positions
          </h1>
          <p style={{ 
            color: '#718096', 
            fontSize: '16px', 
            margin: 0
          }}>
            Manage your open positions and hiring pipeline
          </p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          style={{
            background: 'linear-gradient(135deg, #667eea, #764ba2)',
            color: 'white',
            border: 'none',
            padding: '14px 28px',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)',
            transition: 'all 0.3s ease'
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
          + Create Job
        </button>
      </div>

      {/* Filters Section */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.7)',
        borderRadius: '16px',
        padding: '24px',
        marginBottom: '24px',
        border: '1px solid rgba(255, 255, 255, 0.3)',
        backdropFilter: 'blur(10px)'
      }}>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
          gap: '20px',
          alignItems: 'end'
        }}>
          <div>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px', 
              fontWeight: '600',
              color: '#4a5568'
            }}>
              Search Jobs
            </label>
            <input
              type="text"
              placeholder="Search by title, department..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value, page: 1 }))}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '2px solid rgba(102, 126, 234, 0.2)',
                borderRadius: '10px',
                fontSize: '14px',
                background: 'rgba(255, 255, 255, 0.9)',
                transition: 'border-color 0.3s ease',
                outline: 'none'
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#667eea';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'rgba(102, 126, 234, 0.2)';
              }}
            />
          </div>
          
          <div>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px', 
              fontWeight: '600',
              color: '#4a5568'
            }}>
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value as any, page: 1 }))}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '2px solid rgba(102, 126, 234, 0.2)',
                borderRadius: '10px',
                fontSize: '14px',
                background: 'rgba(255, 255, 255, 0.9)',
                outline: 'none'
              }}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px', 
              fontWeight: '600',
              color: '#4a5568'
            }}>
              Sort By
            </label>
            <select
              value={filters.sort}
              onChange={(e) => setFilters(prev => ({ ...prev, sort: e.target.value as any, page: 1 }))}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '2px solid rgba(102, 126, 234, 0.2)',
                borderRadius: '10px',
                fontSize: '14px',
                background: 'rgba(255, 255, 255, 0.9)',
                outline: 'none'
              }}
            >
              <option value="order">Order</option>
              <option value="title">Title</option>
              <option value="createdAt">Created Date</option>
              <option value="status">Status</option>
            </select>
          </div>
        </div>
      </div>

      {/* Jobs Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
        gap: '24px',
        marginBottom: '32px',
        alignItems: 'stretch'
      }}>
        {jobsResponse?.data.map((job, index) => (
          <div
            key={job.id}
            className={`animate-fade-in animate-stagger-${Math.min(index + 1, 5)} hover-lift micro-bounce`}
            style={{
              background: 'rgba(255, 255, 255, 0.9)',
              borderRadius: '16px',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden',
              transition: 'all 0.3s ease',
              backdropFilter: 'blur(10px)',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              height: '100%'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)';
              e.currentTarget.style.boxShadow = '0 20px 60px rgba(0, 0, 0, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)';
              e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.1)';
            }}
          >
            {/* Card Header */}
            <div style={{
              padding: '24px',
              borderBottom: '1px solid rgba(102, 126, 234, 0.1)',
              flex: '1',
              display: 'flex',
              flexDirection: 'column'
            }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'flex-start',
                marginBottom: '12px'
              }}>
                <h3
                  onClick={() => navigate(`/jobs/${job.id}`)}
                  className="hover-lift"
                  style={{
                    fontSize: '20px',
                    fontWeight: '700',
                    color: '#1a202c',
                    cursor: 'pointer',
                    margin: 0,
                    transition: 'all 0.3s ease',
                    position: 'relative'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#667eea';
                    e.currentTarget.style.transform = 'translateX(4px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#1a202c';
                    e.currentTarget.style.transform = 'translateX(0)';
                  }}
                >
                  {job.title}
                  <span style={{
                    opacity: 0,
                    transition: 'opacity 0.3s ease',
                    marginLeft: '8px'
                  }}>
                    →
                  </span>
                </h3>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '6px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '600',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  background: job.status === 'active' 
                    ? 'linear-gradient(135deg, #48bb78, #38a169)'
                    : 'linear-gradient(135deg, #cbd5e0, #a0aec0)',
                  color: 'white',
                  boxShadow: job.status === 'active'
                    ? '0 4px 12px rgba(72, 187, 120, 0.3)'
                    : '0 4px 12px rgba(160, 174, 192, 0.3)'
                }}>
                  <span style={{ marginRight: '6px' }}>
                    {job.status === 'active' ? '🟢' : '⏸️'}
                  </span>
                  <span>
                    {job.status === 'active' ? 'Active' : 'Archived'}
                  </span>
                </div>
              </div>

              {/* Job Description Preview */}
              <p style={{
                color: '#718096',
                fontSize: '14px',
                lineHeight: '1.5',
                margin: '0 0 16px 0'
              }}>
                {job.description ? 
                  `${job.description.substring(0, 100)}${job.description.length > 100 ? '...' : ''}` :
                  'No description available'
                }
              </p>

              {/* Tags */}
              <div style={{ 
                display: 'flex', 
                gap: '8px', 
                flexWrap: 'wrap',
                marginBottom: '16px'
              }}>
                {job.tags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      padding: '4px 12px',
                      fontSize: '12px',
                      fontWeight: '500',
                      borderRadius: '20px',
                      background: 'rgba(102, 126, 234, 0.1)',
                      color: '#667eea',
                      border: '1px solid rgba(102, 126, 234, 0.2)'
                    }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Created Date */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: '#718096',
                fontSize: '12px'
              }}>
                <span>📅</span>
                Created {new Date(job.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </div>
            </div>

            {/* Card Footer with Actions */}
            <div style={{
              padding: '20px 24px',
              background: 'rgba(255, 255, 255, 0.5)',
              display: 'flex',
              gap: '12px',
              justifyContent: 'flex-end',
              marginTop: 'auto',
              borderTop: '1px solid rgba(102, 126, 234, 0.1)'
            }}>
              <button
                onClick={() => setEditingJob(job)}
                style={{
                  padding: '8px 16px',
                  border: '2px solid #667eea',
                  borderRadius: '8px',
                  background: 'transparent',
                  color: '#667eea',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#667eea';
                  e.currentTarget.style.color = 'white';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = '#667eea';
                }}
              >
                ✏️ Edit
              </button>
              <button
                onClick={() => setJobToDelete(job)}
                style={{
                  padding: '8px 16px',
                  border: '2px solid #e53e3e',
                  borderRadius: '8px',
                  background: 'transparent',
                  color: '#e53e3e',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#e53e3e';
                  e.currentTarget.style.color = 'white';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = '#e53e3e';
                }}
              >
                🗑️ Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {jobsResponse && jobsResponse.totalPages > 1 && (
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '32px',
          padding: '20px',
          background: 'rgba(255, 255, 255, 0.7)',
          borderRadius: '16px',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          backdropFilter: 'blur(10px)'
        }}>
          <p style={{
            fontSize: '14px',
            color: '#718096',
            margin: 0,
            fontWeight: '500'
          }}>
            Showing {((filters.page! - 1) * filters.pageSize!) + 1} to{' '}
            {Math.min(filters.page! * filters.pageSize!, jobsResponse.total)} of{' '}
            {jobsResponse.total} results
          </p>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              disabled={filters.page === 1}
              onClick={() => setFilters(prev => ({ ...prev, page: prev.page! - 1 }))}
              style={{
                padding: '10px 20px',
                fontSize: '14px',
                fontWeight: '600',
                background: filters.page === 1 
                  ? 'rgba(160, 174, 192, 0.3)' 
                  : 'rgba(255, 255, 255, 0.9)',
                border: '2px solid',
                borderColor: filters.page === 1 
                  ? 'rgba(160, 174, 192, 0.3)' 
                  : 'rgba(102, 126, 234, 0.2)',
                borderRadius: '10px',
                cursor: filters.page === 1 ? 'not-allowed' : 'pointer',
                color: filters.page === 1 ? '#a0aec0' : '#4a5568',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                if (filters.page !== 1) {
                  e.currentTarget.style.borderColor = '#667eea';
                  e.currentTarget.style.color = '#667eea';
                }
              }}
              onMouseLeave={(e) => {
                if (filters.page !== 1) {
                  e.currentTarget.style.borderColor = 'rgba(102, 126, 234, 0.2)';
                  e.currentTarget.style.color = '#4a5568';
                }
              }}
            >
              ← Previous
            </button>
            <button
              disabled={filters.page === jobsResponse.totalPages}
              onClick={() => setFilters(prev => ({ ...prev, page: prev.page! + 1 }))}
              style={{
                padding: '10px 20px',
                fontSize: '14px',
                fontWeight: '600',
                background: filters.page === jobsResponse.totalPages 
                  ? 'rgba(160, 174, 192, 0.3)' 
                  : 'rgba(255, 255, 255, 0.9)',
                border: '2px solid',
                borderColor: filters.page === jobsResponse.totalPages 
                  ? 'rgba(160, 174, 192, 0.3)' 
                  : 'rgba(102, 126, 234, 0.2)',
                borderRadius: '10px',
                cursor: filters.page === jobsResponse.totalPages ? 'not-allowed' : 'pointer',
                color: filters.page === jobsResponse.totalPages ? '#a0aec0' : '#4a5568',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                if (filters.page !== jobsResponse.totalPages) {
                  e.currentTarget.style.borderColor = '#667eea';
                  e.currentTarget.style.color = '#667eea';
                }
              }}
              onMouseLeave={(e) => {
                if (filters.page !== jobsResponse.totalPages) {
                  e.currentTarget.style.borderColor = 'rgba(102, 126, 234, 0.2)';
                  e.currentTarget.style.color = '#4a5568';
                }
              }}
            >
              Next →
            </button>
          </div>
        </div>
      )}



      {/* Job Creation Modal */}
      <JobModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateJob}
        isLoading={createJobMutation.isLoading}
      />

      {/* Job Edit Modal */}
      <JobModal
        isOpen={!!editingJob}
        onClose={() => setEditingJob(null)}
        onSubmit={handleEditJob}
        initialData={editingJob || undefined}
        isLoading={updateJobMutation.isLoading}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={!!jobToDelete}
        onClose={() => setJobToDelete(null)}
        onConfirm={handleDeleteJob}
        title="Delete Job"
        message={`Are you sure you want to delete "${jobToDelete?.title}"? This action cannot be undone.`}
        confirmButtonText="Delete"
        cancelButtonText="Cancel"
        confirmButtonStyle="danger"
        isLoading={deleteJobMutation.isLoading}
      />
    </div>
  );
};

export default JobsPage;
