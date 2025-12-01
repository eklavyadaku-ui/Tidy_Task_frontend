import { motion } from 'motion/react';
import { useState } from 'react';
import { api } from '../services/api';

interface AIBreakdownButtonProps {
  taskId: number;
  taskTitle: string;
  taskDescription?: string;
  onSubtasksGenerated: (subtasks: any[]) => void;
  onLoading?: (loading: boolean) => void;
}

export function AIBreakdownButton({ 
  taskTitle,
  taskDescription = '',
  onSubtasksGenerated,
  onLoading 
}: AIBreakdownButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleBreakdown = async () => {
    setIsLoading(true);
    setError('');
    if (onLoading) onLoading(true);

    try {
      console.log('[AI] Sending breakdown request:', { title: taskTitle, description: taskDescription });
      const response = await api.post('/api/tasks/breakdown', {
        title: taskTitle,
        description: taskDescription
      });
      
      console.log('[AI] Received response:', response);
      
      if (response.subtasks && Array.isArray(response.subtasks)) {
        console.log('[AI] Generated subtasks:', response.subtasks);
        onSubtasksGenerated(response.subtasks);
      } else {
        console.error('[AI] Response missing subtasks field:', response);
        setError('Invalid response format from AI');
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.response?.data?.message || err.message || 'Failed to generate subtasks';
      setError(errorMsg);
      console.error('[AI] Breakdown error:', err);
    } finally {
      setIsLoading(false);
      if (onLoading) onLoading(false);
    }
  };

  return (
    <div>
      <motion.button
        onClick={handleBreakdown}
        disabled={isLoading}
        className="px-3 py-1 text-xs font-medium text-blue-700 bg-white border-2 border-blue-200 
                   rounded-lg hover:bg-blue-50 hover:border-blue-300 disabled:opacity-50 
                   transition flex items-center gap-1.5"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        title="Generate AI subtasks for this task"
      >
        {isLoading ? (
          <>
            <span className="animate-spin">⏳</span>
            <span>Generating...</span>
          </>
        ) : (
          <>
            <span>✨</span>
            <span>AI Breakdown</span>
          </>
        )}
      </motion.button>
      {error && (
        <motion.div
          className="mt-2 p-2 bg-red-100 border border-red-400 text-red-700 text-xs rounded"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {error}
        </motion.div>
      )}
    </div>
  );
}
