import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { ApplicationStage } from '../types';

interface DroppableStageProps {
  id: ApplicationStage;
  children: React.ReactNode;
}

export const DroppableStage: React.FC<DroppableStageProps> = ({ id, children }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        minHeight: '400px',
        backgroundColor: isOver ? '#f0f9ff' : 'transparent',
        borderRadius: '0.5rem',
        border: isOver ? '2px dashed #0ea5e9' : '2px dashed transparent',
        transition: 'all 0.2s ease'
      }}
    >
      {children}
    </div>
  );
};
