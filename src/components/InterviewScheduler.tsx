import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { 
  useCreateInterview, 
  useInterviewTemplates
} from '../hooks/useInterviews';
import { useJobs } from '../hooks/useJobs';
import { useCandidates } from '../hooks/useCandidates';
import { Interview } from '../types';

interface InterviewSchedulerProps {
  candidateId?: string;
  jobId?: string;
  onClose: () => void;
  onSuccess?: (interview: Interview) => void;
}

interface InterviewFormData {
  candidateId: string;
  jobId: string;
  type: Interview['type'];
  dateTime: string;
  duration: number;
  location?: string;
  meetingLink?: string;
  interviewers: string[];
  notes?: string;
  templateId?: string;
}

export const InterviewScheduler: React.FC<InterviewSchedulerProps> = ({
  candidateId: defaultCandidateId,
  jobId: defaultJobId,
  onClose,
  onSuccess
}) => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [availableSlots, setAvailableSlots] = useState<any[]>([]);
  
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<InterviewFormData>({
    defaultValues: {
      candidateId: defaultCandidateId || '',
      jobId: defaultJobId || '',
      type: 'video',
      duration: 60,
      interviewers: []
    }
  });

  const createInterviewMutation = useCreateInterview();
  const { data: templates } = useInterviewTemplates();
  const { data: jobsData } = useJobs({ status: 'all', pageSize: 100 });
  const { data: candidatesData } = useCandidates({ page: 1, pageSize: 100 });

  const jobs = jobsData?.data || [];
  const candidates = candidatesData?.data || [];
  const watchedTemplate = watch('templateId');

  // Generate time slots for the selected date
  const generateTimeSlots = (date: Date) => {
    const slots = [];
    const start = new Date(date);
    start.setHours(9, 0, 0, 0); // Start at 9 AM
    
    for (let hour = 9; hour < 17; hour++) { // Until 5 PM
      for (let minute = 0; minute < 60; minute += 30) { // 30-minute intervals
        const slotTime = new Date(start);
        slotTime.setHours(hour, minute);
        
        slots.push({
          time: slotTime,
          available: Math.random() > 0.3 // 70% availability simulation
        });
      }
    }
    
    return slots;
  };

  React.useEffect(() => {
    const slots = generateTimeSlots(selectedDate);
    setAvailableSlots(slots);
  }, [selectedDate]);

  // Apply template when selected
  React.useEffect(() => {
    if (watchedTemplate && templates) {
      const template = templates.find((t: any) => t.id === watchedTemplate);
      if (template) {
        setValue('type', template.type);
        setValue('duration', template.duration);
      }
    }
  }, [watchedTemplate, templates, setValue]);

  const onSubmit = async (data: InterviewFormData) => {
    try {
      const interviewData = {
        ...data,
        dateTime: new Date(data.dateTime),
        status: 'scheduled' as const,
        interviewers: data.interviewers.filter(Boolean)
      };

      const interview = await createInterviewMutation.mutateAsync(interviewData);
      onSuccess?.(interview);
      onClose();
    } catch (error) {
      console.error('Failed to schedule interview:', error);
      alert('Failed to schedule interview. Please try again.');
    }
  };

  const formatTimeSlot = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  return (
    <div 
      className="animate-fade-in" 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 99999,
        overflow: 'hidden',
        padding: '40px 20px'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="animate-scale-in"
        style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '20px',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          padding: '24px',
          width: '100%',
          maxWidth: '580px',
          maxHeight: 'calc(100vh - 80px)',
          minHeight: 'auto',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 32px 64px rgba(0, 0, 0, 0.2)',
          position: 'relative',
          zIndex: 100000
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '32px'
        }}>
          <h2 style={{ 
            fontSize: '28px', 
            fontWeight: '800',
            background: 'linear-gradient(135deg, #667eea, #764ba2)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0
          }}>
            📅 Schedule Interview
          </h2>
          <button
            onClick={onClose}
            className="hover-lift micro-bounce"
            style={{
              background: 'linear-gradient(135deg, #ff6b6b, #ee5a52)',
              border: 'none',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              fontSize: '20px',
              cursor: 'pointer',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 12px rgba(255, 107, 107, 0.3)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.1)';
              e.currentTarget.style.boxShadow = '0 6px 20px rgba(255, 107, 107, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(255, 107, 107, 0.3)';
            }}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
          <div style={{ 
            flex: '1', 
            overflowY: 'auto', 
            paddingRight: '8px',
            marginRight: '-8px',
            display: 'flex', 
            flexDirection: 'column', 
            gap: '20px'
          }}>
          {/* Template Selection */}
          <div className="animate-slide-up">
            <label style={{ 
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '14px', 
              fontWeight: '600', 
              color: '#4a5568',
              marginBottom: '8px'
            }}>
              📋 Interview Template (Optional)
            </label>
            <select
              {...register('templateId')}
              className="hover-lift"
              style={{
                width: '100%',
                padding: '16px 20px',
                border: '2px solid rgba(102, 126, 234, 0.2)',
                borderRadius: '12px',
                fontSize: '16px',
                background: 'rgba(255, 255, 255, 0.9)',
                transition: 'all 0.3s ease',
                outline: 'none'
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#667eea';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'rgba(102, 126, 234, 0.2)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <option value="">Select a template...</option>
              {templates?.map((template: any) => (
                <option key={template.id} value={template.id}>
                  {template.name} ({template.duration} min)
                </option>
              ))}
            </select>
          </div>

          {/* Candidate and Job Selection */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="animate-slide-up">
              <label style={{ 
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '14px', 
                fontWeight: '600', 
                color: '#4a5568',
                marginBottom: '8px'
              }}>
                👤 Candidate *
              </label>
              <select
                {...register('candidateId', { required: 'Candidate is required' })}
                className="hover-lift"
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  border: errors.candidateId ? '2px solid #e53e3e' : '2px solid rgba(102, 126, 234, 0.2)',
                  borderRadius: '12px',
                  fontSize: '16px',
                  background: 'rgba(255, 255, 255, 0.9)',
                  transition: 'all 0.3s ease',
                  outline: 'none'
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = errors.candidateId ? '#e53e3e' : '#667eea';
                  e.currentTarget.style.boxShadow = `0 0 0 3px ${errors.candidateId ? 'rgba(229, 62, 62, 0.1)' : 'rgba(102, 126, 234, 0.1)'}`;
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = errors.candidateId ? '#e53e3e' : 'rgba(102, 126, 234, 0.2)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <option value="">Select candidate...</option>
                {candidates.map((candidate: any) => (
                  <option key={candidate.id} value={candidate.id}>
                    {candidate.name}
                  </option>
                ))}
              </select>
              {errors.candidateId && (
                <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                  {errors.candidateId.message}
                </p>
              )}
            </div>

            <div className="animate-slide-up">
              <label style={{ 
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '14px', 
                fontWeight: '600', 
                color: '#4a5568',
                marginBottom: '8px'
              }}>
                💼 Job Position *
              </label>
              <select
                {...register('jobId', { required: 'Job position is required' })}
                className="hover-lift"
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  border: errors.jobId ? '2px solid #e53e3e' : '2px solid rgba(102, 126, 234, 0.2)',
                  borderRadius: '12px',
                  fontSize: '16px',
                  background: 'rgba(255, 255, 255, 0.9)',
                  transition: 'all 0.3s ease',
                  outline: 'none'
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = errors.jobId ? '#e53e3e' : '#667eea';
                  e.currentTarget.style.boxShadow = `0 0 0 3px ${errors.jobId ? 'rgba(229, 62, 62, 0.1)' : 'rgba(102, 126, 234, 0.1)'}`;
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = errors.jobId ? '#e53e3e' : 'rgba(102, 126, 234, 0.2)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <option value="">Select position...</option>
                {jobs.map((job: any) => (
                  <option key={job.id} value={job.id}>
                    {job.title}
                  </option>
                ))}
              </select>
              {errors.jobId && (
                <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                  {errors.jobId.message}
                </p>
              )}
            </div>
          </div>

          {/* Interview Type and Duration */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ 
                display: 'block', 
                fontSize: '0.875rem', 
                fontWeight: '500', 
                color: '#374151',
                marginBottom: '0.5rem'
              }}>
                Interview Type *
              </label>
              <select
                {...register('type', { required: 'Interview type is required' })}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.375rem',
                  fontSize: '0.875rem'
                }}
              >
                <option value="phone">Phone Interview</option>
                <option value="video">Video Interview</option>
                <option value="in-person">In-Person Interview</option>
                <option value="panel">Panel Interview</option>
              </select>
            </div>

            <div>
              <label style={{ 
                display: 'block', 
                fontSize: '0.875rem', 
                fontWeight: '500', 
                color: '#374151',
                marginBottom: '0.5rem'
              }}>
                Duration (minutes) *
              </label>
              <input
                type="number"
                {...register('duration', { required: 'Duration is required', min: 15, max: 240 })}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.375rem',
                  fontSize: '0.875rem'
                }}
              />
            </div>
          </div>

          {/* Date Selection */}
          <div>
            <label style={{ 
              display: 'block', 
              fontSize: '0.875rem', 
              fontWeight: '500', 
              color: '#374151',
              marginBottom: '0.5rem'
            }}>
              Interview Date *
            </label>
            <input
              type="date"
              value={selectedDate.toISOString().split('T')[0]}
              onChange={(e) => setSelectedDate(new Date(e.target.value))}
              min={new Date().toISOString().split('T')[0]}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                fontSize: '0.875rem'
              }}
            />
          </div>

          {/* Time Slot Selection */}
          <div>
            <label style={{ 
              display: 'block', 
              fontSize: '0.875rem', 
              fontWeight: '500', 
              color: '#374151',
              marginBottom: '0.5rem'
            }}>
              Available Time Slots *
            </label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
              gap: '0.5rem',
              maxHeight: '200px',
              overflowY: 'auto',
              padding: '0.5rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.375rem'
            }}>
              {availableSlots.map((slot, index) => (
                <label
                  key={index}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem',
                    backgroundColor: slot.available ? '#f0f9ff' : '#f9fafb',
                    borderRadius: '0.25rem',
                    cursor: slot.available ? 'pointer' : 'not-allowed',
                    opacity: slot.available ? 1 : 0.5,
                    fontSize: '0.75rem'
                  }}
                >
                  <input
                    type="radio"
                    {...register('dateTime', { required: 'Please select a time slot' })}
                    value={slot.time.toISOString()}
                    disabled={!slot.available}
                    style={{ margin: 0 }}
                  />
                  {formatTimeSlot(slot.time)}
                </label>
              ))}
            </div>
            {errors.dateTime && (
              <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                {errors.dateTime.message}
              </p>
            )}
          </div>

          {/* Location/Meeting Link */}
          <div>
            <label style={{ 
              display: 'block', 
              fontSize: '0.875rem', 
              fontWeight: '500', 
              color: '#374151',
              marginBottom: '0.5rem'
            }}>
              {watch('type') === 'in-person' ? 'Location' : 'Meeting Link'}
            </label>
            <input
              type={watch('type') === 'in-person' ? 'text' : 'url'}
              {...register(watch('type') === 'in-person' ? 'location' : 'meetingLink')}
              placeholder={watch('type') === 'in-person' ? 'Office address or room number' : 'https://meet.example.com/...'}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                fontSize: '0.875rem'
              }}
            />
          </div>

          {/* Notes */}
          <div>
            <label style={{ 
              display: 'block', 
              fontSize: '0.875rem', 
              fontWeight: '500', 
              color: '#374151',
              marginBottom: '0.5rem'
            }}>
              Notes (Optional)
            </label>
            <textarea
              {...register('notes')}
              rows={3}
              placeholder="Additional notes or preparation instructions..."
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                fontSize: '0.875rem',
                resize: 'vertical'
              }}
            />
          </div>
          </div>

          {/* Actions */}
          <div style={{ 
            display: 'flex', 
            gap: '16px', 
            justifyContent: 'flex-end',
            paddingTop: '20px',
            marginTop: '16px',
            borderTop: '1px solid rgba(102, 126, 234, 0.1)',
            flexShrink: 0
          }}>
            <button
              type="button"
              onClick={onClose}
              className="hover-lift micro-bounce"
              style={{
                padding: '14px 28px',
                border: '2px solid rgba(102, 126, 234, 0.3)',
                borderRadius: '12px',
                background: 'rgba(255, 255, 255, 0.9)',
                color: '#4a5568',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: '600',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(102, 126, 234, 0.1)';
                e.currentTarget.style.borderColor = '#667eea';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.9)';
                e.currentTarget.style.borderColor = 'rgba(102, 126, 234, 0.3)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              ❌ Cancel
            </button>
            <button
              type="submit"
              disabled={createInterviewMutation.isLoading}
              className="hover-lift micro-bounce"
              style={{
                padding: '14px 28px',
                border: 'none',
                borderRadius: '12px',
                background: createInterviewMutation.isLoading 
                  ? 'linear-gradient(135deg, #a0aec0, #9ca3af)' 
                  : 'linear-gradient(135deg, #48bb78, #38a169)',
                color: 'white',
                cursor: createInterviewMutation.isLoading ? 'not-allowed' : 'pointer',
                fontSize: '16px',
                fontWeight: '600',
                transition: 'all 0.3s ease',
                boxShadow: createInterviewMutation.isLoading 
                  ? 'none' 
                  : '0 4px 12px rgba(72, 187, 120, 0.3)'
              }}
              onMouseEnter={(e) => {
                if (!createInterviewMutation.isLoading) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 8px 20px rgba(72, 187, 120, 0.4)';
                }
              }}
              onMouseLeave={(e) => {
                if (!createInterviewMutation.isLoading) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(72, 187, 120, 0.3)';
                }
              }}
            >
              {createInterviewMutation.isLoading ? '⏳ Scheduling...' : '📅 Schedule Interview'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
