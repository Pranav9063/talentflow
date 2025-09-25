import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCandidates, useApplications } from '../hooks/useCandidates';
import { useJobs } from '../hooks/useJobs';

const CandidatesPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStage, setSelectedStage] = useState<string>('all');
  const [selectedJob, setSelectedJob] = useState<string>('all');
  const navigate = useNavigate();

  // Fetch data
  const { data: candidatesData, isLoading: candidatesLoading, error: candidatesError } = useCandidates({
    search: searchTerm || undefined,
    page: 1,
    pageSize: 50
  });

  const { data: applicationsData } = useApplications({
    stage: selectedStage === 'all' ? undefined : selectedStage,
    jobId: selectedJob === 'all' ? undefined : selectedJob
  });

  const { data: jobsData } = useJobs({ status: 'all', pageSize: 100 });

  const candidates = candidatesData?.data || [];
  const applications = applicationsData || [];
  const jobs = jobsData?.data || [];

  // Helper function to get applications for a candidate
  const getCandidateApplications = (candidateId: string) => {
    return applications.filter((app: any) => app.candidateId === candidateId);
  };

  if (candidatesLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '400px',
        flexDirection: 'column',
        gap: '16px'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '4px solid #f3f4f6',
          borderTop: '4px solid #667eea',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
        <p style={{ color: '#718096' }}>Loading candidates...</p>
      </div>
    );
  }

  if (candidatesError) {
    return (
      <div style={{
        background: 'rgba(254, 242, 242, 0.9)',
        borderRadius: '16px',
        padding: '24px',
        textAlign: 'center',
        border: '1px solid rgba(252, 165, 165, 0.3)'
      }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
        <p style={{ color: '#dc2626', fontSize: '18px', fontWeight: '600' }}>
          Error loading candidates. Please try again.
        </p>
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
            Talent Pool
          </h1>
          <p style={{ 
            color: '#718096', 
            fontSize: '16px', 
            margin: 0
          }}>
            Manage candidate applications and track their journey
          </p>
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{
            background: 'rgba(102, 126, 234, 0.1)',
            borderRadius: '12px',
            padding: '12px 20px',
            border: '2px solid rgba(102, 126, 234, 0.2)'
          }}>
            <span style={{ 
              fontSize: '24px',
              fontWeight: '800',
              color: '#667eea'
            }}>
              {candidates.length}
            </span>
            <span style={{ 
              fontSize: '14px',
              color: '#718096',
              marginLeft: '8px',
              fontWeight: '500'
            }}>
              Total Candidates
            </span>
          </div>
        </div>
      </div>

      {/* Enhanced Filters Section */}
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
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', 
          gap: '24px',
          alignItems: 'end'
        }}>
          {/* Search */}
          <div>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px', 
              fontWeight: '600',
              color: '#4a5568'
            }}>
              🔍 Search Candidates
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, email, skills..."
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

          {/* Stage Filter */}
          <div>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px', 
              fontWeight: '600',
              color: '#4a5568'
            }}>
              📈 Application Stage
            </label>
            <select
              value={selectedStage}
              onChange={(e) => setSelectedStage(e.target.value)}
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
              <option value="all">All Stages</option>
              <option value="applied">📝 Applied</option>
              <option value="screening">📞 Screening</option>
              <option value="interview">💼 Interview</option>
              <option value="offer">🎯 Offer</option>
              <option value="hired">✅ Hired</option>
              <option value="rejected">❌ Rejected</option>
            </select>
          </div>

          {/* Job Filter */}
          <div>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px', 
              fontWeight: '600',
              color: '#4a5568'
            }}>
              💼 Position
            </label>
            <select
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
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
              <option value="all">All Positions</option>
              {jobs.map(job => (
                <option key={job.id} value={job.id}>
                  {job.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Modern Candidates Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))',
        gap: '24px',
        marginBottom: '32px'
      }}>
        {candidates.length === 0 ? (
          <div style={{
            gridColumn: '1 / -1',
            background: 'rgba(255, 255, 255, 0.9)',
            borderRadius: '16px',
            padding: '48px',
            textAlign: 'center',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{
              fontSize: '48px',
              marginBottom: '16px'
            }}>
              🔍
            </div>
            <h3 style={{
              fontSize: '20px',
              fontWeight: '600',
              color: '#1a202c',
              margin: '0 0 8px 0'
            }}>
              No candidates found
            </h3>
            <p style={{
              color: '#718096',
              margin: 0
            }}>
              Try adjusting your search or filters to find candidates
            </p>
          </div>
        ) : (
          candidates.map((candidate, index) => {
            const candidateApplications = getCandidateApplications(candidate.id);
            
            return (
              <div
                key={candidate.id}
                className={`animate-slide-up animate-stagger-${Math.min(index + 1, 5)} hover-lift micro-bounce`}
                style={{
                  background: 'rgba(255, 255, 255, 0.9)',
                  borderRadius: '16px',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
                  overflow: 'hidden',
                  transition: 'all 0.3s ease',
                  backdropFilter: 'blur(10px)'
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
                {/* Candidate Header */}
                <div style={{
                  padding: '24px',
                  borderBottom: '1px solid rgba(102, 126, 234, 0.1)'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '16px'
                  }}>
                    {/* Avatar */}
                    <div style={{
                      width: '60px',
                      height: '60px',
                      background: 'linear-gradient(135deg, #667eea, #764ba2)',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '24px',
                      fontWeight: 'bold',
                      color: 'white',
                      flexShrink: 0,
                      boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)'
                    }}>
                      {candidate.name.charAt(0).toUpperCase()}
                    </div>

                    {/* Candidate Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3
                        onClick={() => navigate(`/candidates/${candidate.id}`)}
                        style={{
                          fontSize: '20px',
                          fontWeight: '700',
                          color: '#1a202c',
                          margin: '0 0 4px 0',
                          cursor: 'pointer',
                          transition: 'color 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = '#667eea';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = '#1a202c';
                        }}
                      >
                        {candidate.name}
                      </h3>
                      <p style={{
                        color: '#718096',
                        fontSize: '14px',
                        margin: '0 0 4px 0'
                      }}>
                        📧 {candidate.email}
                      </p>
                      {candidate.phone && (
                        <p style={{
                          color: '#718096',
                          fontSize: '14px',
                          margin: '0 0 12px 0'
                        }}>
                          📞 {candidate.phone}
                        </p>
                      )}
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        color: '#718096',
                        fontSize: '12px'
                      }}>
                        <span>📅</span>
                        Joined {new Date(candidate.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Applications Section */}
                <div style={{
                  padding: '20px 24px',
                  background: 'rgba(255, 255, 255, 0.5)'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '16px'
                  }}>
                    <h4 style={{
                      fontSize: '16px',
                      fontWeight: '600',
                      color: '#4a5568',
                      margin: 0
                    }}>
                      Applications
                    </h4>
                    <div style={{
                      background: 'rgba(102, 126, 234, 0.1)',
                      borderRadius: '20px',
                      padding: '4px 12px',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: '#667eea'
                    }}>
                      {candidateApplications.length} active
                    </div>
                  </div>

                  {candidateApplications.length === 0 ? (
                    <div style={{
                      textAlign: 'center',
                      padding: '20px',
                      color: '#a0aec0',
                      fontSize: '14px'
                    }}>
                      <div style={{ fontSize: '24px', marginBottom: '8px' }}>📋</div>
                      No applications yet
                    </div>
                  ) : (
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px'
                    }}>
                      {candidateApplications.map((application: any) => {
                        const job = jobs.find(j => j.id === application.jobId);
                        const stageColors = {
                          applied: '#3b82f6',
                          screening: '#f59e0b', 
                          interview: '#8b5cf6',
                          offer: '#10b981',
                          hired: '#22c55e',
                          rejected: '#ef4444'
                        };
                        const stageColor = stageColors[application.stage as keyof typeof stageColors] || '#6b7280';

                        return (
                          <div
                            key={application.id}
                            style={{
                              background: 'rgba(255, 255, 255, 0.8)',
                              border: '1px solid rgba(255, 255, 255, 0.3)',
                              borderRadius: '10px',
                              padding: '16px',
                              transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = 'rgba(255, 255, 255, 1)';
                              e.currentTarget.style.transform = 'translateX(4px)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.8)';
                              e.currentTarget.style.transform = 'translateX(0)';
                            }}
                          >
                            <div style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'flex-start',
                              marginBottom: '8px'
                            }}>
                              <h5 style={{
                                fontSize: '14px',
                                fontWeight: '600',
                                color: '#1a202c',
                                margin: 0
                              }}>
                                {job?.title || 'Unknown Position'}
                              </h5>
                              <div style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                padding: '4px 8px',
                                borderRadius: '20px',
                                fontSize: '11px',
                                fontWeight: '600',
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px',
                                background: stageColor,
                                color: 'white',
                                boxShadow: `0 2px 8px ${stageColor}30`
                              }}>
                                {application.stage}
                              </div>
                            </div>
                            <p style={{
                              color: '#718096',
                              fontSize: '12px',
                              margin: 0
                            }}>
                              Applied {new Date(application.appliedAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric'
                              })}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default CandidatesPage;