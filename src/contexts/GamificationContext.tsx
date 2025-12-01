import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { 
  mockGamificationData,
} from '../components/mockGamificationData';

interface GamificationStatus {
  level: number;
  total_xp: number;
  current_xp: number;
  xp_to_next_level: number;
  percentage_to_level: number;
  daily_streak: number;
  best_streak: number;
  recent_badges: any[];
  active_challenges: any[];
}

interface GamificationContextType {
  status: GamificationStatus | null;
  loading: boolean;
  error: string | null;
  refreshStatus: () => Promise<void>;
  awardXP: (xp_type: string, amount: number, task_id?: number) => Promise<any>;
  completeChallenge: (challenge_id: string) => Promise<any>;
}

const GamificationContext = createContext<GamificationContextType | undefined>(undefined);

export const GamificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, setStatus] = useState<GamificationStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshStatus = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/gamification/status');
      
      if (response.data?.data) {
        setStatus(response.data.data);
      } else if (response.gamification_status) {
        // Handle alternative response format
        setStatus(response.gamification_status);
      }
      setError(null);
    } catch (err: any) {
      // Use mock data as fallback if API not available
      console.log('Using mock gamification data (backend not available)');
      setStatus(mockGamificationData.status as GamificationStatus);
      setError(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStatus();
    // Refresh every 60 seconds
    const interval = setInterval(refreshStatus, 60000);
    return () => clearInterval(interval);
  }, [refreshStatus]);

  const awardXP = async (xp_type: string, amount: number, task_id?: number) => {
    try {
      const response = await api.post('/api/gamification/xp/award', {
        xp_type,
        amount,
        related_task_id: task_id
      });
      await refreshStatus();
      return response.data;
    } catch (err: any) {
      console.log('XP award not available:', err.message);
      return null;
    }
  };

  const completeChallenge = async (challenge_id: string) => {
    try {
      const response = await api.post(`/api/gamification/challenges/${challenge_id}/complete`, {});
      await refreshStatus();
      return response.data;
    } catch (err: any) {
      console.log('Challenge completion not available:', err.message);
      return null;
    }
  };

  return (
    <GamificationContext.Provider
      value={{
        status,
        loading,
        error,
        refreshStatus,
        awardXP,
        completeChallenge
      }}
    >
      {children}
    </GamificationContext.Provider>
  );
};

export const useGamification = () => {
  const context = useContext(GamificationContext);
  if (!context) {
    throw new Error('useGamification must be used within GamificationProvider');
  }
  return context;
};
