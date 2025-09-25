import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Job } from '../types';

interface JobModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (jobData: Omit<Job, 'id' | 'createdAt' | 'updatedAt'>) => void;
  initialData?: Partial<Job>;
  isLoading?: boolean;
}

const JobModal: React.FC<JobModalProps> = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  initialData,
  isLoading = false 
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch
  } = useForm<Omit<Job, 'id' | 'createdAt' | 'updatedAt'>>({
    defaultValues: {
      title: initialData?.title || '',
      slug: initialData?.slug || '',
      status: initialData?.status || 'active',
      tags: initialData?.tags || [],
      order: initialData?.order || 0,
      description: initialData?.description || '',
      requirements: initialData?.requirements || ''
    }
  });

  const [tagInput, setTagInput] = useState('');
  const currentTags = watch('tags') || [];
  const title = watch('title');

  // Reset form when initialData changes (for edit mode)
  React.useEffect(() => {
    if (initialData) {
      reset({
        title: initialData.title || '',
        slug: initialData.slug || '',
        status: initialData.status || 'active',
        tags: initialData.tags || [],
        order: initialData.order || 0,
        description: initialData.description || '',
        requirements: initialData.requirements || ''
      });
    } else {
      // Reset to empty form for create mode
      reset({
        title: '',
        slug: '',
        status: 'active',
        tags: [],
        order: 0,
        description: '',
        requirements: ''
      });
    }
    // Also reset the tag input field
    setTagInput('');
  }, [initialData, reset]);

  // Auto-generate slug from title
  React.useEffect(() => {
    if (title && !initialData?.slug) {
      const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();
      setValue('slug', slug);
    }
  }, [title, initialData?.slug, setValue]);

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      const newTag = tagInput.trim();
      if (!currentTags.includes(newTag)) {
        setValue('tags', [...currentTags, newTag]);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setValue('tags', currentTags.filter(tag => tag !== tagToRemove));
  };

  const onFormSubmit = (data: Omit<Job, 'id' | 'createdAt' | 'updatedAt'>) => {
    console.log('Form data being submitted:', data); // Debug log
    onSubmit(data);
    handleClose();
  };

  const handleClose = () => {
    reset();
    setTagInput('');
    onClose();
  };

  if (!isOpen) return null;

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
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div 
        className="animate-scale-in hover-lift"
        style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '20px',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          padding: '24px',
          width: '100%',
          maxWidth: '650px',
          maxHeight: 'calc(100vh - 80px)',
          minHeight: 'auto',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 32px 64px rgba(0, 0, 0, 0.2)',
          transition: 'all 0.3s ease',
          position: 'relative',
          zIndex: 100000
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: '32px',
          paddingBottom: '20px',
          borderBottom: '1px solid rgba(102, 126, 234, 0.1)'
        }}>
          <h2 style={{ 
            fontSize: '28px', 
            fontWeight: '800',
            background: 'linear-gradient(135deg, #667eea, #764ba2)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            {initialData ? '✏️ Edit Job' : '✨ Create New Job'}
          </h2>
          <button
            onClick={handleClose}
            className="hover-lift micro-bounce"
            style={{
              background: 'linear-gradient(135deg, #ff6b6b, #ee5a52)',
              border: 'none',
              borderRadius: '50%',
              width: '44px',
              height: '44px',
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

        <form onSubmit={handleSubmit(onFormSubmit)} style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
          <div style={{ 
            flex: '1', 
            overflowY: 'auto', 
            paddingRight: '8px',
            marginRight: '-8px',
            display: 'flex', 
            flexDirection: 'column', 
            gap: '20px'
          }}>
          {/* Title */}
          <div className="animate-slide-up">
            <label style={{ 
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px', 
              fontWeight: '600',
              color: '#4a5568',
              fontSize: '14px'
            }}>
              💼 Job Title *
            </label>
            <input
              {...register('title', { required: 'Job title is required' })}
              className="hover-lift"
              style={{
                width: '100%',
                padding: '16px 20px',
                border: errors.title ? '2px solid #e53e3e' : '2px solid rgba(102, 126, 234, 0.2)',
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
                e.currentTarget.style.borderColor = errors.title ? '#e53e3e' : 'rgba(102, 126, 234, 0.2)';
                e.currentTarget.style.boxShadow = 'none';
              }}
              placeholder="e.g. Senior Frontend Developer"
            />
            {errors.title && (
              <p style={{ color: '#dc2626', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                {errors.title.message}
              </p>
            )}
          </div>

          {/* Slug */}
          <div className="animate-slide-up">
            <label style={{ 
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px', 
              fontWeight: '600',
              color: '#4a5568',
              fontSize: '14px'
            }}>
              🔗 URL Slug *
            </label>
            <input
              {...register('slug', { 
                required: 'URL slug is required',
                pattern: {
                  value: /^[a-z0-9-]+$/,
                  message: 'Slug can only contain lowercase letters, numbers, and hyphens'
                }
              })}
              className="hover-lift"
              style={{
                width: '100%',
                padding: '16px 20px',
                border: errors.slug ? '2px solid #e53e3e' : '2px solid rgba(102, 126, 234, 0.2)',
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
                e.currentTarget.style.borderColor = errors.slug ? '#e53e3e' : 'rgba(102, 126, 234, 0.2)';
                e.currentTarget.style.boxShadow = 'none';
              }}
              placeholder="senior-frontend-developer"
            />
            {errors.slug && (
              <p style={{ color: '#dc2626', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                {errors.slug.message}
              </p>
            )}
          </div>

          {/* Status */}
          <div className="animate-slide-up">
            <label style={{ 
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px', 
              fontWeight: '600',
              color: '#4a5568',
              fontSize: '14px'
            }}>
              🎯 Status
            </label>
            <select
              {...register('status')}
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
              <option value="active">🟢 Active</option>
              <option value="archived">⏸️ Archived</option>
            </select>
          </div>

          {/* Tags */}
          <div className="animate-slide-up">
            <label style={{ 
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px', 
              fontWeight: '600',
              color: '#4a5568',
              fontSize: '14px'
            }}>
              🏷️ Tags
            </label>
            <input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              className="hover-lift"
              placeholder="Add tags (press Enter to add)"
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
            />
            {currentTags.length > 0 && (
              <div style={{ marginTop: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {currentTags.map((tag, index) => (
                  <span
                    key={tag}
                    className={`animate-fade-in animate-stagger-${Math.min(index + 1, 5)} hover-lift micro-bounce`}
                    style={{
                      background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1))',
                      border: '1px solid rgba(102, 126, 234, 0.3)',
                      color: '#667eea',
                      padding: '6px 12px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'linear-gradient(135deg, rgba(102, 126, 234, 0.2), rgba(118, 75, 162, 0.2))';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1))';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover-lift"
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: '#667eea',
                        fontSize: '14px',
                        fontWeight: 'bold',
                        width: '16px',
                        height: '16px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.3s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#ff6b6b';
                        e.currentTarget.style.color = 'white';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'none';
                        e.currentTarget.style.color = '#667eea';
                      }}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="animate-slide-up">
            <label style={{ 
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px', 
              fontWeight: '600',
              color: '#4a5568',
              fontSize: '14px'
            }}>
              📝 Description
            </label>
            <textarea
              {...register('description')}
              rows={4}
              className="hover-lift"
              style={{
                width: '100%',
                padding: '16px 20px',
                border: '2px solid rgba(102, 126, 234, 0.2)',
                borderRadius: '12px',
                fontSize: '16px',
                background: 'rgba(255, 255, 255, 0.9)',
                transition: 'all 0.3s ease',
                outline: 'none',
                resize: 'vertical',
                minHeight: '120px'
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#667eea';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'rgba(102, 126, 234, 0.2)';
                e.currentTarget.style.boxShadow = 'none';
              }}
              placeholder="Describe the job role and responsibilities..."
            />
          </div>

          {/* Requirements */}
          <div className="animate-slide-up">
            <label style={{ 
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px', 
              fontWeight: '600',
              color: '#4a5568',
              fontSize: '14px'
            }}>
              ✅ Requirements
            </label>
            <textarea
              {...register('requirements')}
              rows={4}
              className="hover-lift"
              style={{
                width: '100%',
                padding: '16px 20px',
                border: '2px solid rgba(102, 126, 234, 0.2)',
                borderRadius: '12px',
                fontSize: '16px',
                background: 'rgba(255, 255, 255, 0.9)',
                transition: 'all 0.3s ease',
                outline: 'none',
                resize: 'vertical',
                minHeight: '120px'
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#667eea';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'rgba(102, 126, 234, 0.2)';
                e.currentTarget.style.boxShadow = 'none';
              }}
              placeholder="List the job requirements and qualifications..."
            />
          </div>
          </div>

          {/* Actions */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'flex-end', 
            gap: '16px',
            paddingTop: '20px',
            marginTop: '16px',
            borderTop: '1px solid rgba(102, 126, 234, 0.1)',
            flexShrink: 0
          }}>
            <button
              type="button"
              onClick={handleClose}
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
              disabled={isLoading}
              className="hover-lift micro-bounce"
              style={{
                padding: '14px 28px',
                border: 'none',
                borderRadius: '12px',
                background: isLoading 
                  ? 'linear-gradient(135deg, #a0aec0, #9ca3af)' 
                  : 'linear-gradient(135deg, #667eea, #764ba2)',
                color: 'white',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                fontSize: '16px',
                fontWeight: '600',
                transition: 'all 0.3s ease',
                boxShadow: isLoading 
                  ? 'none' 
                  : '0 4px 12px rgba(102, 126, 234, 0.3)'
              }}
              onMouseEnter={(e) => {
                if (!isLoading) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 8px 20px rgba(102, 126, 234, 0.4)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isLoading) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.3)';
                }
              }}
            >
              {isLoading ? '⏳ Saving...' : (initialData ? '✅ Update Job' : '✨ Create Job')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JobModal;
