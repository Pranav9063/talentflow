import React from 'react';
import { useBulkOperations } from '../contexts/BulkOperationsContext';

interface SelectableCandidateCardProps {
  candidateId: string;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export const SelectableCandidateCard: React.FC<SelectableCandidateCardProps> = ({ 
  candidateId, 
  children, 
  className,
  style 
}) => {
  const { selectedCandidates, isSelectionMode, toggleCandidate } = useBulkOperations();
  const isSelected = selectedCandidates.has(candidateId);

  const handleClick = (e: React.MouseEvent) => {
    if (isSelectionMode) {
      e.preventDefault();
      e.stopPropagation();
      toggleCandidate(candidateId);
    }
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    toggleCandidate(candidateId);
  };

  return (
    <div
      className={className}
      style={{
        ...style,
        position: 'relative',
        backgroundColor: isSelected ? '#eff6ff' : style?.backgroundColor || 'white',
        border: isSelected ? '2px solid #2563eb' : style?.border || '1px solid #e5e7eb',
        cursor: isSelectionMode ? 'pointer' : style?.cursor || 'default',
        transition: 'all 0.2s ease'
      }}
      onClick={handleClick}
    >
      {/* Selection Checkbox */}
      {isSelectionMode && (
        <div style={{
          position: 'absolute',
          top: '0.5rem',
          right: '0.5rem',
          zIndex: 10
        }}>
          <input
            type="checkbox"
            checked={isSelected}
            onChange={handleCheckboxChange}
            style={{
              width: '18px',
              height: '18px',
              cursor: 'pointer',
              accentColor: '#2563eb'
            }}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* Selection Overlay */}
      {isSelected && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(37, 99, 235, 0.1)',
          borderRadius: 'inherit',
          pointerEvents: 'none'
        }} />
      )}

      {children}
    </div>
  );
};
