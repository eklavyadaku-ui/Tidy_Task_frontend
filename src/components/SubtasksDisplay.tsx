import { motion } from 'motion/react';
import { Check, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface Subtask {
  id?: number;
  title: string;
  completed?: boolean;
  estimated_duration?: number;
}

interface SubtasksDisplayProps {
  subtasks: Subtask[];
  onToggle: (index: number, completed: boolean) => void;
  onDelete?: (index: number) => void;
  isLoading?: boolean;
}

export function SubtasksDisplay({ 
  subtasks, 
  onToggle,
  onDelete,
  isLoading = false 
}: SubtasksDisplayProps) {
  const completedCount = subtasks.filter(s => s.completed).length;
  const completionPercentage = subtasks.length > 0 ? Math.round((completedCount / subtasks.length) * 100) : 0;

  if (subtasks.length === 0) return null;

  return (
    <motion.div
      className="mt-4 ml-4 pl-4 p-3 bg-gray-50 border-l-4 border-l-emerald-500 rounded-lg"
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
    >
      <div className="flex items-center justify-between mb-2">
        <h5 className="font-semibold text-gray-900 text-sm flex items-center gap-2">
          <span>📋</span>
          Subtasks ({completedCount}/{subtasks.length})
        </h5>
        <div className="text-xs text-gray-600 font-medium">
          {completionPercentage}% complete
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-200 rounded-full h-1.5 mb-3 overflow-hidden">
        <motion.div
          className="bg-gradient-to-r from-emerald-400 to-emerald-600 h-full"
          initial={{ width: 0 }}
          animate={{ width: `${completionPercentage}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      <div className="space-y-1">
        {subtasks.map((subtask, i) => (
          <motion.div
            key={i}
            className={`flex items-center gap-2 p-2 rounded-md transition ${
              subtask.completed 
                ? 'bg-white bg-opacity-60' 
                : 'bg-white hover:bg-blue-50'
            }`}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <input
              type="checkbox"
              checked={subtask.completed || false}
              onChange={(e) => onToggle(i, e.target.checked)}
              disabled={isLoading}
              className="w-4 h-4 text-emerald-600 rounded cursor-pointer flex-shrink-0"
            />
            <span className={`text-sm flex-1 ${subtask.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>
              {subtask.title}
            </span>
            {subtask.estimated_duration && (
              <span className="text-xs text-gray-500 flex-shrink-0 font-medium">
                {subtask.estimated_duration}h
              </span>
            )}
            {onDelete && (
              <motion.button
                onClick={() => onDelete(i)}
                disabled={isLoading}
                className="text-gray-400 hover:text-red-500 disabled:opacity-50 p-1 transition"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <Trash2 size={14} />
              </motion.button>
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
