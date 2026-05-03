import { createContext, ReactNode, useContext } from 'react';
import { useStorage } from '@/hooks/useStorage';

type AppDataContextValue = ReturnType<typeof useStorage>;

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const storage = useStorage();
  return <AppDataContext.Provider value={storage}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error('useAppData must be used inside AppDataProvider');
  }
  return context;
}
