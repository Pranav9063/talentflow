import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAssessment, useSubmitAssessmentResponse } from '../hooks/useAssessments';
import { useJobs } from '../hooks/useJobs';
import { Question } from '../types';

interface AssessmentFormData {
  [questionId: string]: any;
}

const AssessmentTakePage: React.FC = () => {
  const { jobId, candidateId } = useParams<{ jobId: string; candidateId: string }>();
  const navigate = useNavigate();
  const [currentSection, setCurrentSection] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Fetch assessment and job details
  const { data: assessment, isLoading: assessmentLoading } = useAssessment(jobId!);
  const { data: jobsData } = useJobs({ status: 'all', pageSize: 100 });
  const job = jobsData?.data.find(j => j.id === jobId);

  const submitResponseMutation = useSubmitAssessmentResponse();

  // Form setup
  const { register, handleSubmit, formState: { errors } } = useForm<AssessmentFormData>();

  // Handle form submission
  const onSubmit = async (data: AssessmentFormData) => {
    if (!assessment || !candidateId) return;

    try {
      await submitResponseMutation.mutateAsync({
        assessmentId: assessment.id,
        candidateId: candidateId,
        responses: data
      });
      setIsSubmitted(true);
    } catch (error) {
      alert('Failed to submit assessment. Please try again.');
    }
  };

  // Navigate between sections
  const goToNextSection = () => {
    if (assessment && currentSection < assessment.sections.length - 1) {
      setCurrentSection(currentSection + 1);
    }
  };

  const goToPreviousSection = () => {
    if (currentSection > 0) {
      setCurrentSection(currentSection - 1);
    }
  };

  // Render question based on type
  const renderQuestion = (question: Question) => {
    const questionKey = question.id;
    const hasError = errors[questionKey];

    switch (question.type) {
      case 'single-choice':
        return (
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ marginBottom: '0.5rem' }}>
              {question.options?.map((option) => (
                <label 
                  key={option.id}
                  style={{ 
                    display: 'block', 
                    marginBottom: '0.5rem',
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="radio"
                    value={option.value}
                    {...register(questionKey, { required: question.required ? 'This field is required' : false })}
                    style={{ marginRight: '0.5rem' }}
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </div>
        );

      case 'multi-choice':
        return (
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ marginBottom: '0.5rem' }}>
              {question.options?.map((option) => (
                <label 
                  key={option.id}
                  style={{ 
                    display: 'block', 
                    marginBottom: '0.5rem',
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="checkbox"
                    value={option.value}
                    {...register(questionKey, { required: question.required ? 'This field is required' : false })}
                    style={{ marginRight: '0.5rem' }}
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </div>
        );

      case 'short-text':
        return (
          <input
            {...register(questionKey, { 
              required: question.required ? 'This field is required' : false,
              minLength: question.validation?.minLength ? {
                value: question.validation.minLength,
                message: `Minimum length is ${question.validation.minLength} characters`
              } : undefined,
              maxLength: question.validation?.maxLength ? {
                value: question.validation.maxLength,
                message: `Maximum length is ${question.validation.maxLength} characters`
              } : undefined
            })}
            style={{
              width: '100%',
              padding: '0.5rem 0.75rem',
              border: `1px solid ${hasError ? '#ef4444' : '#d1d5db'}`,
              borderRadius: '0.375rem',
              fontSize: '0.875rem'
            }}
            placeholder="Enter your response"
          />
        );

      case 'long-text':
        return (
          <textarea
            {...register(questionKey, { 
              required: question.required ? 'This field is required' : false,
              minLength: question.validation?.minLength ? {
                value: question.validation.minLength,
                message: `Minimum length is ${question.validation.minLength} characters`
              } : undefined,
              maxLength: question.validation?.maxLength ? {
                value: question.validation.maxLength,
                message: `Maximum length is ${question.validation.maxLength} characters`
              } : undefined
            })}
            rows={4}
            style={{
              width: '100%',
              padding: '0.5rem 0.75rem',
              border: `1px solid ${hasError ? '#ef4444' : '#d1d5db'}`,
              borderRadius: '0.375rem',
              fontSize: '0.875rem',
              resize: 'vertical'
            }}
            placeholder="Enter your detailed response"
          />
        );

      case 'numeric':
        return (
          <input
            type="number"
            {...register(questionKey, { 
              required: question.required ? 'This field is required' : false,
              min: question.validation?.minValue ? {
                value: question.validation.minValue,
                message: `Minimum value is ${question.validation.minValue}`
              } : undefined,
              max: question.validation?.maxValue ? {
                value: question.validation.maxValue,
                message: `Maximum value is ${question.validation.maxValue}`
              } : undefined
            })}
            style={{
              width: '100%',
              padding: '0.5rem 0.75rem',
              border: `1px solid ${hasError ? '#ef4444' : '#d1d5db'}`,
              borderRadius: '0.375rem',
              fontSize: '0.875rem'
            }}
            placeholder="Enter a number"
          />
        );

      case 'file-upload':
        return (
          <input
            type="file"
            {...register(questionKey, { required: question.required ? 'This field is required' : false })}
            style={{
              width: '100%',
              padding: '0.5rem 0.75rem',
              border: `1px solid ${hasError ? '#ef4444' : '#d1d5db'}`,
              borderRadius: '0.375rem',
              fontSize: '0.875rem'
            }}
          />
        );

      default:
        return <div>Unsupported question type</div>;
    }
  };

  if (assessmentLoading) {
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
          <p style={{ marginTop: '1rem', color: '#6b7280' }}>Loading assessment...</p>
        </div>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div style={{ padding: '2rem' }}>
        <div style={{ 
          background: '#fef2f2', 
          border: '1px solid #fecaca', 
          borderRadius: '0.375rem', 
          padding: '1rem',
          textAlign: 'center'
        }}>
          <p style={{ color: '#dc2626', marginBottom: '1rem' }}>
            No assessment found for this position.
          </p>
          <button
            onClick={() => navigate('/jobs')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#dc2626',
              color: 'white',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: 'pointer'
            }}
          >
            Back to Jobs
          </button>
        </div>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div style={{ padding: '2rem' }}>
        <div style={{ 
          maxWidth: '600px', 
          margin: '0 auto',
          textAlign: 'center'
        }}>
          <div style={{ 
            background: '#f0f9ff', 
            border: '1px solid #bae6fd', 
            borderRadius: '0.5rem', 
            padding: '2rem'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
            <h1 style={{ 
              fontSize: '1.5rem', 
              fontWeight: '600', 
              color: '#111827',
              margin: '0 0 1rem 0'
            }}>
              Assessment Submitted Successfully!
            </h1>
            <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
              Thank you for completing the assessment for <strong>{job?.title}</strong>. 
              Your responses have been submitted and will be reviewed by our team.
            </p>
            <button
              onClick={() => navigate('/jobs')}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '0.375rem',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500'
              }}
            >
              Back to Jobs
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentSectionData = assessment.sections[currentSection];

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#f9fafb',
      padding: '1rem'
    }}>
      <div style={{ 
        maxWidth: '800px', 
        margin: '0 auto'
      }}>
        {/* Header */}
        <div style={{ 
          backgroundColor: 'white',
          borderRadius: '0.5rem',
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
          padding: '1.5rem',
          marginBottom: '1.5rem'
        }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '1rem'
          }}>
            <div>
              <h1 style={{ 
                fontSize: '1.5rem', 
                fontWeight: '700', 
                color: '#111827',
                margin: 0
              }}>
                {assessment.title}
              </h1>
              <p style={{ 
                color: '#6b7280', 
                margin: '0.25rem 0 0 0'
              }}>
                Position: {job?.title}
              </p>
            </div>
            
            <div style={{ textAlign: 'right' }}>
              <div style={{ 
                fontSize: '0.875rem', 
                color: '#6b7280'
              }}>
                Section {currentSection + 1} of {assessment.sections.length}
              </div>
              <div style={{ 
                width: '200px',
                height: '4px',
                backgroundColor: '#e5e7eb',
                borderRadius: '2px',
                marginTop: '0.5rem'
              }}>
                <div style={{
                  width: `${((currentSection + 1) / assessment.sections.length) * 100}%`,
                  height: '100%',
                  backgroundColor: '#3b82f6',
                  borderRadius: '2px',
                  transition: 'width 0.3s ease'
                }}></div>
              </div>
            </div>
          </div>
          
          {assessment.description && (
            <p style={{ 
              color: '#6b7280', 
              margin: 0,
              fontSize: '0.875rem'
            }}>
              {assessment.description}
            </p>
          )}
        </div>

        {/* Current Section */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <div style={{ 
            backgroundColor: 'white',
            borderRadius: '0.5rem',
            boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
            padding: '1.5rem',
            marginBottom: '1.5rem'
          }}>
            <h2 style={{ 
              fontSize: '1.25rem', 
              fontWeight: '600', 
              color: '#111827',
              margin: '0 0 1rem 0'
            }}>
              {currentSectionData.title}
            </h2>
            
            {currentSectionData.description && (
              <p style={{ 
                color: '#6b7280', 
                margin: '0 0 1.5rem 0',
                fontSize: '0.875rem'
              }}>
                {currentSectionData.description}
              </p>
            )}

            {/* Questions */}
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '1.5rem' 
            }}>
              {currentSectionData.questions.map((question, index) => (
                <div key={question.id}>
                  <div style={{ marginBottom: '0.5rem' }}>
                    <label style={{ 
                      display: 'block',
                      fontSize: '0.875rem', 
                      fontWeight: '500', 
                      color: '#374151'
                    }}>
                      {index + 1}. {question.title}
                      {question.required && (
                        <span style={{ color: '#ef4444', marginLeft: '0.25rem' }}>*</span>
                      )}
                    </label>
                    {question.description && (
                      <p style={{ 
                        fontSize: '0.75rem', 
                        color: '#6b7280',
                        margin: '0.25rem 0 0 0'
                      }}>
                        {question.description}
                      </p>
                    )}
                  </div>
                  
                  {renderQuestion(question)}
                  
                  {errors[question.id] && (
                    <p style={{ 
                      color: '#ef4444', 
                      fontSize: '0.75rem', 
                      marginTop: '0.25rem' 
                    }}>
                      {errors[question.id]?.message as string}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center'
          }}>
            <button
              type="button"
              onClick={goToPreviousSection}
              disabled={currentSection === 0}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: currentSection === 0 ? '#f3f4f6' : 'white',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                cursor: currentSection === 0 ? 'not-allowed' : 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: currentSection === 0 ? '#9ca3af' : '#374151'
              }}
            >
              Previous
            </button>

            <div style={{ 
              display: 'flex', 
              gap: '0.5rem'
            }}>
              {assessment.sections.map((_, index) => (
                <div
                  key={index}
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: index === currentSection ? '#3b82f6' : '#d1d5db'
                  }}
                />
              ))}
            </div>

            {currentSection === assessment.sections.length - 1 ? (
              <button
                type="submit"
                disabled={submitResponseMutation.isLoading}
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: submitResponseMutation.isLoading ? 'not-allowed' : 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  opacity: submitResponseMutation.isLoading ? 0.6 : 1
                }}
              >
                {submitResponseMutation.isLoading ? 'Submitting...' : 'Submit Assessment'}
              </button>
            ) : (
              <button
                type="button"
                onClick={goToNextSection}
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: '500'
                }}
              >
                Next
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssessmentTakePage;
