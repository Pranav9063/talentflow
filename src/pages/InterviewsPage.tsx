import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInterviews, useUpcomingInterviews } from '../hooks/useInterviews';
import { useCandidates } from '../hooks/useCandidates';
import { useJobs } from '../hooks/useJobs';
import { InterviewScheduler } from '../components/InterviewScheduler';

const InterviewsPage: React.FC = () => {
  const navigate = useNavigate();
  const [showScheduler, setShowScheduler] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'upcoming' | 'calendar' | 'all'>('upcoming');

  const { data: interviews, isLoading: interviewsLoading } = useInterviews();
  const { data: upcomingInterviews } = useUpcomingInterviews(10);
  const { data: candidatesData } = useCandidates({ page: 1, pageSize: 100 });
  const { data: jobsData } = useJobs({ status: 'all', pageSize: 100 });

  const candidates = candidatesData?.data || [];
  const jobs = jobsData?.data || [];
  const allInterviews = interviews || [];

  // Get interviews for selected date
  const getInterviewsForDate = (date: Date) => {
    return allInterviews.filter((interview: any) => {
      const interviewDate = new Date(interview.dateTime);
      return interviewDate.toDateString() === date.toDateString();
    });
  };

  // Generate calendar days for current month
  const generateCalendarDays = () => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const days = [];
    const current = new Date(startDate);

    for (let i = 0; i < 42; i++) { // 6 weeks
      const dayInterviews = getInterviewsForDate(current);
      days.push({
        date: new Date(current),
        isCurrentMonth: current.getMonth() === month,
        interviews: dayInterviews,
        isToday: current.toDateString() === new Date().toDateString()
      });
      current.setDate(current.getDate() + 1);
    }

    return days;
  };

  const calendarDays = generateCalendarDays();

  const getInterviewStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return '#3b82f6';
      case 'completed': return '#10b981';
      case 'cancelled': return '#ef4444';
      case 'rescheduled': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const formatTime = (dateTime: string | Date) => {
    return new Date(dateTime).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const getMonthName = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  if (interviewsLoading) {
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
          <p style={{ marginTop: '1rem', color: '#6b7280' }}>Loading interviews...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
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
              Interview Scheduling
            </h1>
            <p style={{ 
              color: '#6b7280', 
              marginTop: '0.25rem',
              margin: 0
            }}>
              Manage and schedule candidate interviews
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ display: 'flex', backgroundColor: '#f3f4f6', borderRadius: '0.5rem', padding: '0.25rem' }}>
              {[
                { key: 'upcoming', label: 'Upcoming' },
                { key: 'calendar', label: 'Calendar' },
                { key: 'all', label: 'All' }
              ].map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setViewMode(key as any)}
                  style={{
                    padding: '0.5rem 1rem',
                    backgroundColor: viewMode === key ? 'white' : 'transparent',
                    color: viewMode === key ? '#4f46e5' : '#6b7280',
                    border: 'none',
                    borderRadius: '0.375rem',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    boxShadow: viewMode === key ? '0 1px 2px 0 rgb(0 0 0 / 0.05)' : 'none'
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            
            <button
              onClick={() => setShowScheduler(true)}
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
              Schedule Interview
            </button>
          </div>
        </div>

        {/* Upcoming Interviews View */}
        {viewMode === 'upcoming' && (
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: '#111827' }}>
              Upcoming Interviews
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {upcomingInterviews?.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '3rem',
                  backgroundColor: 'white',
                  borderRadius: '0.5rem',
                  border: '2px dashed #d1d5db'
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📅</div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#374151', margin: '0 0 0.5rem 0' }}>
                    No upcoming interviews
                  </h3>
                  <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
                    Schedule your first interview to get started.
                  </p>
                  <button
                    onClick={() => setShowScheduler(true)}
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
                    Schedule Interview
                  </button>
                </div>
              ) : (
                upcomingInterviews?.map((interview: any) => {
                  const candidate = candidates.find(c => c.id === interview.candidateId);
                  const job = jobs.find(j => j.id === interview.jobId);
                  
                  return (
                    <div
                      key={interview.id}
                      style={{
                        backgroundColor: 'white',
                        borderRadius: '0.5rem',
                        padding: '1.5rem',
                        boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
                        border: '1px solid #e5e7eb'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827', margin: 0 }}>
                              {candidate?.name || 'Unknown Candidate'}
                            </h3>
                            <span style={{
                              padding: '0.25rem 0.75rem',
                              backgroundColor: getInterviewStatusColor(interview.status),
                              color: 'white',
                              borderRadius: '9999px',
                              fontSize: '0.75rem',
                              fontWeight: '500'
                            }}>
                              {interview.type}
                            </span>
                          </div>
                          
                          <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: '0 0 0.75rem 0' }}>
                            {job?.title || 'Unknown Position'}
                          </p>
                          
                          <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.875rem', color: '#374151' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <span>📅</span>
                              {new Date(interview.dateTime).toLocaleDateString()}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <span>🕐</span>
                              {formatTime(interview.dateTime)}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <span>⏱️</span>
                              {interview.duration} minutes
                            </div>
                          </div>
                        </div>
                        
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => navigate(`/candidates/${candidate?.id}`)}
                            style={{
                              padding: '0.5rem 1rem',
                              backgroundColor: '#f3f4f6',
                              color: '#374151',
                              border: 'none',
                              borderRadius: '0.375rem',
                              cursor: 'pointer',
                              fontSize: '0.875rem'
                            }}
                          >
                            View Candidate
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Calendar View */}
        {viewMode === 'calendar' && (
          <div>
            <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', padding: '1.5rem', boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)' }}>
              {/* Calendar Header */}
              <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#111827', margin: 0 }}>
                  {getMonthName(selectedDate)}
                </h2>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 1))}
                    style={{
                      padding: '0.5rem',
                      backgroundColor: '#f3f4f6',
                      border: 'none',
                      borderRadius: '0.375rem',
                      cursor: 'pointer'
                    }}
                  >
                    ‹
                  </button>
                  <button
                    onClick={() => setSelectedDate(new Date())}
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: '#f3f4f6',
                      border: 'none',
                      borderRadius: '0.375rem',
                      cursor: 'pointer',
                      fontSize: '0.875rem'
                    }}
                  >
                    Today
                  </button>
                  <button
                    onClick={() => setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1))}
                    style={{
                      padding: '0.5rem',
                      backgroundColor: '#f3f4f6',
                      border: 'none',
                      borderRadius: '0.375rem',
                      cursor: 'pointer'
                    }}
                  >
                    ›
                  </button>
                </div>
              </div>

              {/* Calendar Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '1px', backgroundColor: '#e5e7eb' }}>
                {/* Day Headers */}
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div
                    key={day}
                    style={{
                      backgroundColor: '#f9fafb',
                      padding: '0.75rem',
                      textAlign: 'center',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      color: '#6b7280'
                    }}
                  >
                    {day}
                  </div>
                ))}

                {/* Calendar Days */}
                {calendarDays.map((day, index) => (
                  <div
                    key={index}
                    style={{
                      backgroundColor: 'white',
                      minHeight: '100px',
                      padding: '0.5rem',
                      opacity: day.isCurrentMonth ? 1 : 0.4,
                      position: 'relative',
                      cursor: 'pointer'
                    }}
                    onClick={() => day.isCurrentMonth && setSelectedDate(day.date)}
                  >
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: day.isToday ? '#4f46e5' : 'transparent',
                      color: day.isToday ? 'white' : '#111827',
                      fontSize: '0.875rem',
                      fontWeight: day.isToday ? '600' : '400',
                      marginBottom: '0.25rem'
                    }}>
                      {day.date.getDate()}
                    </div>
                    
                    {day.interviews.slice(0, 2).map((interview: any, i: number) => {
                      const candidate = candidates.find(c => c.id === interview.candidateId);
                      return (
                        <div
                          key={interview.id}
                          style={{
                            backgroundColor: getInterviewStatusColor(interview.status),
                            color: 'white',
                            padding: '0.125rem 0.25rem',
                            borderRadius: '0.25rem',
                            fontSize: '0.625rem',
                            marginBottom: '0.125rem',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                          title={`${formatTime(interview.dateTime)} - ${candidate?.name}`}
                        >
                          {formatTime(interview.dateTime)} {candidate?.name}
                        </div>
                      );
                    })}
                    
                    {day.interviews.length > 2 && (
                      <div style={{
                        fontSize: '0.625rem',
                        color: '#6b7280',
                        textAlign: 'center'
                      }}>
                        +{day.interviews.length - 2} more
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* All Interviews View */}
        {viewMode === 'all' && (
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: '#111827' }}>
              All Interviews
            </h2>
            <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', overflow: 'hidden', boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f9fafb' }}>
                      <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '500', color: '#6b7280' }}>
                        Candidate
                      </th>
                      <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '500', color: '#6b7280' }}>
                        Position
                      </th>
                      <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '500', color: '#6b7280' }}>
                        Type
                      </th>
                      <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '500', color: '#6b7280' }}>
                        Date & Time
                      </th>
                      <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '500', color: '#6b7280' }}>
                        Status
                      </th>
                      <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '500', color: '#6b7280' }}>
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {allInterviews.map((interview: any) => {
                      const candidate = candidates.find(c => c.id === interview.candidateId);
                      const job = jobs.find(j => j.id === interview.jobId);
                      
                      return (
                        <tr key={interview.id} style={{ borderTop: '1px solid #e5e7eb' }}>
                          <td style={{ padding: '0.75rem' }}>
                            <div style={{ fontWeight: '500', color: '#111827' }}>
                              {candidate?.name || 'Unknown'}
                            </div>
                            <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                              {candidate?.email}
                            </div>
                          </td>
                          <td style={{ padding: '0.75rem', color: '#374151' }}>
                            {job?.title || 'Unknown'}
                          </td>
                          <td style={{ padding: '0.75rem' }}>
                            <span style={{
                              padding: '0.25rem 0.75rem',
                              backgroundColor: '#e0e7ff',
                              color: '#4338ca',
                              borderRadius: '9999px',
                              fontSize: '0.75rem',
                              fontWeight: '500'
                            }}>
                              {interview.type}
                            </span>
                          </td>
                          <td style={{ padding: '0.75rem', color: '#374151' }}>
                            <div>{new Date(interview.dateTime).toLocaleDateString()}</div>
                            <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                              {formatTime(interview.dateTime)}
                            </div>
                          </td>
                          <td style={{ padding: '0.75rem' }}>
                            <span style={{
                              padding: '0.25rem 0.75rem',
                              backgroundColor: getInterviewStatusColor(interview.status),
                              color: 'white',
                              borderRadius: '9999px',
                              fontSize: '0.75rem',
                              fontWeight: '500'
                            }}>
                              {interview.status}
                            </span>
                          </td>
                          <td style={{ padding: '0.75rem' }}>
                            <button
                              onClick={() => navigate(`/candidates/${candidate?.id}`)}
                              style={{
                                padding: '0.375rem 0.75rem',
                                backgroundColor: '#f3f4f6',
                                color: '#374151',
                                border: 'none',
                                borderRadius: '0.375rem',
                                cursor: 'pointer',
                                fontSize: '0.75rem'
                              }}
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Interview Scheduler Modal */}
        {showScheduler && (
          <InterviewScheduler
            onClose={() => setShowScheduler(false)}
            onSuccess={() => {
              setShowScheduler(false);
              // Refresh data
            }}
          />
        )}
      </div>
    </div>
  );
};

export default InterviewsPage;
