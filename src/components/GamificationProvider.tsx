import { ReactNode } from 'react';
import { GamificationProvider as Provider } from '../contexts/GamificationContext';

interface GamificationProviderProps {
  children: ReactNode;
}

export function GamificationProvider({ children }: GamificationProviderProps) {
  return <Provider>{children}</Provider>;
}
