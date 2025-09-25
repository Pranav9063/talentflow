import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { useAssessment, useSaveAssessment } from '../hooks/useAssessments';
import { useJobs } from '../hooks/useJobs';
import { AssessmentSection, Question, QuestionOption } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface AssessmentFormData {
  title: string;
  description: string;
  sections: AssessmentSection[];
}

const AssessmentBuilderPage: React.FC = () => {
  const { id: jobId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  // Fetch job details
  const { data: jobsData } = useJobs({ status: 'all', pageSize: 100 });
  const job = jobsData?.data.find(j => j.id === jobId);

  // Fetch existing assessment
  const { data: assessment, isLoading: assessmentLoading } = useAssessment(jobId!);
  const saveAssessmentMutation = useSaveAssessment();

  // Form setup
  const { register, control, handleSubmit, watch, setValue, formState: { errors } } = useForm<AssessmentFormData>({
    defaultValues: assessment || {
      title: `${job?.title || 'Job'} Assessment`,
      description: 'Please complete this assessment as part of your application.',
      sections: [{
        id: uuidv4(),
        title: 'General Questions',
        description: 'Basic questions about your qualifications',
        questions: [],
        order: 0
      }]
    }
  });

  const { fields: sections, append: addSection, remove: removeSection } = useFieldArray({
    control,
    name: 'sections'
  });

  // Watch for form changes
  const watchedValues = watch();

  // Question type options
  const questionTypes = [
    { value: 'single-choice', label: 'Single Choice' },
    { value: 'multi-choice', label: 'Multiple Choice' },
    { value: 'short-text', label: 'Short Text' },
    { value: 'long-text', label: 'Long Text' },
    { value: 'numeric', label: 'Numeric' },
    { value: 'file-upload', label: 'File Upload' }
  ];

  // Add new question to section
  const addQuestion = (sectionIndex: number) => {
    const newQuestion: Question = {
      id: uuidv4(),
      type: 'short-text',
      title: 'New Question',
      description: '',
      required: false,
      options: [],
      order: watchedValues.sections[sectionIndex].questions.length
    };

    const updatedSections = [...watchedValues.sections];
    updatedSections[sectionIndex].questions.push(newQuestion);
    setValue('sections', updatedSections);
  };

  // Remove question from section
  const removeQuestion = (sectionIndex: number, questionIndex: number) => {
    const updatedSections = [...watchedValues.sections];
    updatedSections[sectionIndex].questions.splice(questionIndex, 1);
    setValue('sections', updatedSections);
  };

  // Add option to question
  const addOption = (sectionIndex: number, questionIndex: number) => {
    const newOption: QuestionOption = {
      id: uuidv4(),
      value: `option-${Date.now()}`,
      label: 'New Option'
    };

    const updatedSections = [...watchedValues.sections];
    if (!updatedSections[sectionIndex].questions[questionIndex].options) {
      updatedSections[sectionIndex].questions[questionIndex].options = [];
    }
    updatedSections[sectionIndex].questions[questionIndex].options!.push(newOption);
    setValue('sections', updatedSections);
  };

  // Remove option from question
  const removeOption = (sectionIndex: number, questionIndex: number, optionIndex: number) => {
    const updatedSections = [...watchedValues.sections];
    updatedSections[sectionIndex].questions[questionIndex].options!.splice(optionIndex, 1);
    setValue('sections', updatedSections);
  };

  // Update question property
  const updateQuestion = (sectionIndex: number, questionIndex: number, property: string, value: any) => {
    const updatedSections = [...watchedValues.sections];
    (updatedSections[sectionIndex].questions[questionIndex] as any)[property] = value;
    setValue('sections', updatedSections);
  };

  // Update option property
  const updateOption = (sectionIndex: number, questionIndex: number, optionIndex: number, property: string, value: any) => {
    const updatedSections = [...watchedValues.sections];
    (updatedSections[sectionIndex].questions[questionIndex].options![optionIndex] as any)[property] = value;
    setValue('sections', updatedSections);
  };

  // Save assessment
  const onSubmit = async (data: AssessmentFormData) => {
    try {
      await saveAssessmentMutation.mutateAsync({
        jobId: jobId!,
        assessment: {
          ...data,
          jobId: jobId!,
          isPublished: true
        }
      });
      alert('Assessment saved successfully!');
    } catch (error) {
      alert('Failed to save assessment. Please try again.');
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
        {/* Header */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '2rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
              onClick={() => navigate(`/jobs/${jobId}`)}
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
              ← Back to Job
            </button>
            
            <div>
              <h1 style={{ 
                fontSize: '1.875rem', 
                fontWeight: '700', 
                color: '#111827',
                margin: 0
              }}>
                Assessment Builder
              </h1>
              <p style={{ 
                color: '#6b7280', 
                marginTop: '0.25rem',
                margin: 0
              }}>
                Create assessment for: {job?.title || 'Unknown Job'}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={() => setIsPreviewMode(!isPreviewMode)}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: isPreviewMode ? '#f3f4f6' : 'white',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#374151'
              }}
            >
              {isPreviewMode ? 'Edit Mode' : 'Preview'}
            </button>
            
            <button
              onClick={handleSubmit(onSubmit)}
              disabled={saveAssessmentMutation.isLoading}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#4f46e5',
                color: 'white',
                border: 'none',
                borderRadius: '0.375rem',
                cursor: saveAssessmentMutation.isLoading ? 'not-allowed' : 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500',
                opacity: saveAssessmentMutation.isLoading ? 0.6 : 1
              }}
            >
              {saveAssessmentMutation.isLoading ? 'Saving...' : 'Save Assessment'}
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Assessment Details */}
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
              Assessment Details
            </h2>
            
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: '1fr',
              gap: '1rem'
            }}>
              <div>
                <label style={{ 
                  display: 'block', 
                  fontSize: '0.875rem', 
                  fontWeight: '500', 
                  color: '#374151',
                  marginBottom: '0.5rem'
                }}>
                  Assessment Title *
                </label>
                <input
                  {...register('title', { required: 'Title is required' })}
                  style={{
                    width: '100%',
                    padding: '0.5rem 0.75rem',
                    border: `1px solid ${errors.title ? '#ef4444' : '#d1d5db'}`,
                    borderRadius: '0.375rem',
                    fontSize: '0.875rem'
                  }}
                  placeholder="Enter assessment title"
                />
                {errors.title && (
                  <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                    {errors.title.message}
                  </p>
                )}
              </div>
              
              <div>
                <label style={{ 
                  display: 'block', 
                  fontSize: '0.875rem', 
                  fontWeight: '500', 
                  color: '#374151',
                  marginBottom: '0.5rem'
                }}>
                  Description
                </label>
                <textarea
                  {...register('description')}
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '0.5rem 0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.375rem',
                    fontSize: '0.875rem',
                    resize: 'vertical'
                  }}
                  placeholder="Provide instructions for candidates"
                />
              </div>
            </div>
          </div>

          {/* Sections */}
          {sections.map((section, sectionIndex) => (
            <div 
              key={section.id}
              style={{ 
                backgroundColor: 'white',
                borderRadius: '0.5rem',
                boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
                padding: '1.5rem',
                marginBottom: '1.5rem'
              }}
            >
              {/* Section Header */}
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: '1rem'
              }}>
                <h3 style={{ 
                  fontSize: '1.125rem', 
                  fontWeight: '600', 
                  color: '#111827',
                  margin: 0
                }}>
                  Section {sectionIndex + 1}
                </h3>
                
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => addQuestion(sectionIndex)}
                    style={{
                      padding: '0.375rem 0.75rem',
                      backgroundColor: '#4f46e5',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.375rem',
                      cursor: 'pointer',
                      fontSize: '0.75rem',
                      fontWeight: '500'
                    }}
                  >
                    + Add Question
                  </button>
                  
                  {sections.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSection(sectionIndex)}
                      style={{
                        padding: '0.375rem 0.75rem',
                        backgroundColor: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: '0.375rem',
                        cursor: 'pointer',
                        fontSize: '0.75rem',
                        fontWeight: '500'
                      }}
                    >
                      Remove Section
                    </button>
                  )}
                </div>
              </div>

              {/* Section Details */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1rem',
                marginBottom: '1.5rem'
              }}>
                <div>
                  <label style={{ 
                    display: 'block', 
                    fontSize: '0.875rem', 
                    fontWeight: '500', 
                    color: '#374151',
                    marginBottom: '0.5rem'
                  }}>
                    Section Title
                  </label>
                  <input
                    {...register(`sections.${sectionIndex}.title`)}
                    style={{
                      width: '100%',
                      padding: '0.5rem 0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.375rem',
                      fontSize: '0.875rem'
                    }}
                    placeholder="Section title"
                  />
                </div>
                
                <div>
                  <label style={{ 
                    display: 'block', 
                    fontSize: '0.875rem', 
                    fontWeight: '500', 
                    color: '#374151',
                    marginBottom: '0.5rem'
                  }}>
                    Section Description
                  </label>
                  <input
                    {...register(`sections.${sectionIndex}.description`)}
                    style={{
                      width: '100%',
                      padding: '0.5rem 0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.375rem',
                      fontSize: '0.875rem'
                    }}
                    placeholder="Optional description"
                  />
                </div>
              </div>

              {/* Questions */}
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '1rem' 
              }}>
                {watchedValues.sections[sectionIndex]?.questions?.map((question, questionIndex) => (
                  <div 
                    key={question.id}
                    style={{ 
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.375rem',
                      padding: '1rem',
                      backgroundColor: '#f9fafb'
                    }}
                  >
                    {/* Question Header */}
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginBottom: '1rem'
                    }}>
                      <h4 style={{ 
                        fontSize: '1rem', 
                        fontWeight: '500', 
                        color: '#111827',
                        margin: 0
                      }}>
                        Question {questionIndex + 1}
                      </h4>
                      
                      <button
                        type="button"
                        onClick={() => removeQuestion(sectionIndex, questionIndex)}
                        style={{
                          padding: '0.25rem 0.5rem',
                          backgroundColor: '#ef4444',
                          color: 'white',
                          border: 'none',
                          borderRadius: '0.25rem',
                          cursor: 'pointer',
                          fontSize: '0.75rem'
                        }}
                      >
                        Remove
                      </button>
                    </div>

                    {/* Question Details */}
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                      gap: '1rem',
                      marginBottom: '1rem'
                    }}>
                      <div>
                        <label style={{ 
                          display: 'block', 
                          fontSize: '0.75rem', 
                          fontWeight: '500', 
                          color: '#374151',
                          marginBottom: '0.25rem'
                        }}>
                          Question Type
                        </label>
                        <select
                          value={question.type}
                          onChange={(e) => updateQuestion(sectionIndex, questionIndex, 'type', e.target.value)}
                          style={{
                            width: '100%',
                            padding: '0.375rem 0.5rem',
                            border: '1px solid #d1d5db',
                            borderRadius: '0.25rem',
                            fontSize: '0.75rem'
                          }}
                        >
                          {questionTypes.map(type => (
                            <option key={type.value} value={type.value}>
                              {type.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <input
                          type="checkbox"
                          checked={question.required}
                          onChange={(e) => updateQuestion(sectionIndex, questionIndex, 'required', e.target.checked)}
                          style={{ marginTop: '1rem' }}
                        />
                        <label style={{ 
                          fontSize: '0.75rem', 
                          color: '#374151',
                          marginTop: '1rem'
                        }}>
                          Required
                        </label>
                      </div>
                    </div>

                    <div>
                      <label style={{ 
                        display: 'block', 
                        fontSize: '0.75rem', 
                        fontWeight: '500', 
                        color: '#374151',
                        marginBottom: '0.25rem'
                      }}>
                        Question Title
                      </label>
                      <input
                        value={question.title}
                        onChange={(e) => updateQuestion(sectionIndex, questionIndex, 'title', e.target.value)}
                        style={{
                          width: '100%',
                          padding: '0.375rem 0.5rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '0.25rem',
                          fontSize: '0.75rem',
                          marginBottom: '0.5rem'
                        }}
                        placeholder="Enter question"
                      />
                      
                      <label style={{ 
                        display: 'block', 
                        fontSize: '0.75rem', 
                        fontWeight: '500', 
                        color: '#374151',
                        marginBottom: '0.25rem'
                      }}>
                        Question Description (optional)
                      </label>
                      <textarea
                        value={question.description || ''}
                        onChange={(e) => updateQuestion(sectionIndex, questionIndex, 'description', e.target.value)}
                        rows={2}
                        style={{
                          width: '100%',
                          padding: '0.375rem 0.5rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '0.25rem',
                          fontSize: '0.75rem',
                          resize: 'vertical'
                        }}
                        placeholder="Additional context or instructions"
                      />
                    </div>

                    {/* Options for choice questions */}
                    {(question.type === 'single-choice' || question.type === 'multi-choice') && (
                      <div style={{ marginTop: '1rem' }}>
                        <div style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center',
                          marginBottom: '0.5rem'
                        }}>
                          <label style={{ 
                            fontSize: '0.75rem', 
                            fontWeight: '500', 
                            color: '#374151'
                          }}>
                            Options
                          </label>
                          <button
                            type="button"
                            onClick={() => addOption(sectionIndex, questionIndex)}
                            style={{
                              padding: '0.25rem 0.5rem',
                              backgroundColor: '#10b981',
                              color: 'white',
                              border: 'none',
                              borderRadius: '0.25rem',
                              cursor: 'pointer',
                              fontSize: '0.625rem'
                            }}
                          >
                            + Add Option
                          </button>
                        </div>
                        
                        {question.options?.map((option, optionIndex) => (
                          <div 
                            key={option.id}
                            style={{ 
                              display: 'flex', 
                              gap: '0.5rem',
                              alignItems: 'center',
                              marginBottom: '0.5rem'
                            }}
                          >
                            <input
                              value={option.label}
                              onChange={(e) => updateOption(sectionIndex, questionIndex, optionIndex, 'label', e.target.value)}
                              style={{
                                flex: 1,
                                padding: '0.25rem 0.5rem',
                                border: '1px solid #d1d5db',
                                borderRadius: '0.25rem',
                                fontSize: '0.75rem'
                              }}
                              placeholder="Option text"
                            />
                            <button
                              type="button"
                              onClick={() => removeOption(sectionIndex, questionIndex, optionIndex)}
                              style={{
                                padding: '0.25rem 0.5rem',
                                backgroundColor: '#ef4444',
                                color: 'white',
                                border: 'none',
                                borderRadius: '0.25rem',
                                cursor: 'pointer',
                                fontSize: '0.625rem'
                              }}
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                
                {watchedValues.sections[sectionIndex]?.questions?.length === 0 && (
                  <div style={{ 
                    textAlign: 'center', 
                    padding: '2rem',
                    color: '#6b7280',
                    fontStyle: 'italic'
                  }}>
                    No questions in this section. Click "Add Question" to get started.
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Add Section Button */}
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <button
              type="button"
              onClick={() => addSection({
                id: uuidv4(),
                title: `Section ${sections.length + 1}`,
                description: '',
                questions: [],
                order: sections.length
              })}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: 'white',
                border: '2px dashed #d1d5db',
                borderRadius: '0.375rem',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#6b7280'
              }}
            >
              + Add New Section
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssessmentBuilderPage;
