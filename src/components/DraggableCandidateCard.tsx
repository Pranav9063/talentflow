import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { useNavigate } from 'react-router-dom';

interface DraggableCandidateProps {
  id: string;
  candidate: any;
  application: any;
  job: any;
}

export const DraggableCandidateCard: React.FC<DraggableCandidateProps> = ({ 
  id, 
  candidate, 
  application, 
  job 
}) => {
  const navigate = useNavigate();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: id,
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        backgroundColor: 'white',
        borderRadius: '0.5rem',
        boxShadow: isDragging ? '0 10px 15px -3px rgb(0 0 0 / 0.1)' : '0 1px 3px 0 rgb(0 0 0 / 0.1)',
        padding: '1rem',
        marginBottom: '0.75rem',
        cursor: isDragging ? 'grabbing' : 'grab',
        opacity: isDragging ? 0.1 : 1,
        border: '1px solid #e5e7eb',
        zIndex: isDragging ? 1000 : 1
      }}
      {...listeners}
      {...attributes}
    >
      <div style={{ marginBottom: '0.5rem' }}>
        <h4 style={{ 
          fontSize: '0.875rem', 
          fontWeight: '600', 
          color: '#111827',
          margin: 0
        }}>
          {candidate.name}
        </h4>
        <p style={{ 
          fontSize: '0.75rem', 
          color: '#6b7280',
          margin: '0.25rem 0 0 0'
        }}>
          {candidate.email}
        </p>
      </div>
      
      <div style={{ marginBottom: '0.5rem' }}>
        <p style={{ 
          fontSize: '0.75rem', 
          fontWeight: '500',
          color: '#374151',
          margin: 0
        }}>
          {job?.title || 'Unknown Position'}
        </p>
      </div>
      
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '0.75rem',
        color: '#9ca3af'
      }}>
        <span>Applied {new Date(application.appliedAt).toLocaleDateString()}</span>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <span style={{
            padding: '0.125rem 0.375rem',
            backgroundColor: '#f3f4f6',
            borderRadius: '0.25rem',
            fontSize: '0.625rem'
          }}>
            {candidate.phone ? '📞' : '📧'}
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/candidates/${candidate.id}`);
            }}
            style={{
              padding: '0.125rem 0.375rem',
              backgroundColor: '#e0e7ff',
              border: 'none',
              borderRadius: '0.25rem',
              fontSize: '0.625rem',
              cursor: 'pointer',
              color: '#4338ca'
            }}
          >
            View
          </button>
        </div>
      </div>
    </div>
  );
};
