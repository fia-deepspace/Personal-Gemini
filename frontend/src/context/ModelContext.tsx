'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { chatApi } from '../utils/api';

export interface ModelConfig {
  id: string;
  name: string;
  family: 'reasoning' | 'realtime' | 'image-generation' | 'video-generation' | 'audio-generation' | 'embeddings' | 'specialized';
  alias?: string | null;
  description: string;
  is_default: boolean;
  modalities: {
    input: string[];
    output: string[];
  };
  capabilities: Record<string, boolean>;
  context_window: number;
}

interface ModelContextType {
  models: ModelConfig[];
  isLoading: boolean;
  error: Error | null;
}

const ModelContext = createContext<ModelContextType | undefined>(undefined);

export const ModelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [models, setModels] = useState<ModelConfig[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let isMounted = true;
    chatApi.models.list()
      .then(data => {
        if (isMounted) {
          setModels(data);
          setIsLoading(false);
        }
      })
      .catch(err => {
        if (isMounted) {
          console.error('Failed to retrieve system models:', err);
          setError(err);
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <ModelContext.Provider value={{ models, isLoading, error }}>
      {children}
    </ModelContext.Provider>
  );
};

export const useModels = () => {
  const context = useContext(ModelContext);
  if (context === undefined) {
    throw new Error('useModels must be used within a ModelProvider');
  }
  return context;
};
