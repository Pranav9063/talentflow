import React, { createContext, useContext, useState, ReactNode } from 'react';

interface BulkOperationsContextType {
  selectedCandidates: Set<string>;
  isSelectionMode: boolean;
  toggleCandidate: (candidateId: string) => void;
  selectAll: (candidateIds: string[]) => void;
  clearSelection: () => void;
  toggleSelectionMode: () => void;
}

const BulkOperationsContext = createContext<BulkOperationsContextType | undefined>(undefined);

export const useBulkOperations = () => {
  const context = useContext(BulkOperationsContext);
  if (!context) {
    throw new Error('useBulkOperations must be used within a BulkOperationsProvider');
  }
  return context;
};

interface BulkOperationsProviderProps {
  children: ReactNode;
}

export const BulkOperationsProvider: React.FC<BulkOperationsProviderProps> = ({ children }) => {
  const [selectedCandidates, setSelectedCandidates] = useState<Set<string>>(new Set());
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  const toggleCandidate = (candidateId: string) => {
    setSelectedCandidates(prev => {
      const newSet = new Set(prev);
      if (newSet.has(candidateId)) {
        newSet.delete(candidateId);
      } else {
        newSet.add(candidateId);
      }
      return newSet;
    });
  };

  const selectAll = (candidateIds: string[]) => {
    setSelectedCandidates(new Set(candidateIds));
  };

  const clearSelection = () => {
    setSelectedCandidates(new Set());
    setIsSelectionMode(false);
  };

  const toggleSelectionMode = () => {
    setIsSelectionMode(prev => !prev);
    if (isSelectionMode) {
      setSelectedCandidates(new Set());
    }
  };

  return (
    <BulkOperationsContext.Provider value={{
      selectedCandidates,
      isSelectionMode,
      toggleCandidate,
      selectAll,
      clearSelection,
      toggleSelectionMode,
    }}>
      {children}
    </BulkOperationsContext.Provider>
  );
};
