
import React, { createContext, useContext, ReactNode } from 'react';
import { useMockApi, MockApi } from '../hooks/useMockApi';

const ApiContext = createContext<MockApi | null>(null);

export const ApiProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const api = useMockApi();
  return <ApiContext.Provider value={api}>{children}</ApiContext.Provider>;
};

export const useApi = (): MockApi => {
  const context = useContext(ApiContext);
  if (!context) {
    throw new Error('useApi must be used within an ApiProvider');
  }
  return context;
};