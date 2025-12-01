import { motion } from 'motion/react';
import { useState } from 'react';
import { Check, X } from 'lucide-react';

interface Subtask {
  title: string;
  estimated_duration?: number;
}

interface SubtaskListProps {
  subtasks: Subtask[];
  onAdd: (subtasks: Subtask[]) => void;
  onDismiss: () => void;
  isLoading?: boolean;
}

export function SubtaskList({ 
  subtasks, 
  onAdd, 
  onDismiss,
  isLoading = false 
}: SubtaskListProps) {
  const [selectedSubtasks, setSelectedSubtasks] = useState(
    subtasks.map((_, i) => i)
  );

  const handleToggle = (index: number) => {
    setSelectedSubtasks(prev =>
      prev.includes(index)
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  const handleAddSelected = () => {
    const toAdd = selectedSubtasks.map(i => subtasks[i]);
    onAdd(toAdd);
  };

  return (
    <motion.div
      className="mt-4 p-8 bg-gradient-to-br from-white via-blue-50 to-purple-50 rounded-2xl shadow-2xl border border-blue-100"
      initial={{ opacity: 0, y: -10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      transition={{ duration: 0.3 }}
    >
      <div className="mb-6">
        <h4 className="font-bold text-2xl text-gray-900 flex items-center gap-3 mb-2">
          <span className="text-3xl">✨</span>
          AI Generated Subtasks
        </h4>
        <p className="text-sm text-gray-600 ml-9">
          {selectedSubtasks.length} of {subtasks.length} subtasks selected
        </p>
      </div>
      
      <div className="space-y-2 mb-8 max-h-72 overflow-y-auto pr-2">
        {subtasks.map((subtask, i) => (
          <motion.div
            key={i}
            className="flex items-start gap-3 p-4 bg-white hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 rounded-xl transition border border-gray-200 cursor-pointer group"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => handleToggle(i)}
            whileHover={{ x: 4 }}
          >
            <input
              type="checkbox"
              checked={selectedSubtasks.includes(i)}
              onChange={() => handleToggle(i)}
              className="w-5 h-5 text-blue-600 rounded cursor-pointer mt-0.5 flex-shrink-0 accent-blue-600"
            />
            <div className="flex-1 min-w-0">
              <p className="text-gray-800 font-semibold break-words group-hover:text-blue-700 transition">{subtask.title}</p>
              {subtask.estimated_duration && (
                <p className="text-xs text-gray-500 mt-1.5 font-medium">
                  ⏱️ Est. {subtask.estimated_duration}h
                </p>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="flex gap-3 mt-8 pt-6 border-t border-gray-200">
        <motion.button
          onClick={handleAddSelected}
          disabled={selectedSubtasks.length === 0 || isLoading}
          className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3.5 rounded-xl 
                     hover:from-blue-700 hover:to-purple-700 active:from-blue-800 active:to-purple-800 transition disabled:opacity-50 disabled:cursor-not-allowed
                     font-bold flex items-center justify-center gap-2 shadow-lg hover:shadow-2xl hover:scale-105"
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.98 }}
        >
          <Check size={20} />
          Add {selectedSubtasks.length} Subtask{selectedSubtasks.length !== 1 ? 's' : ''}
        </motion.button>
        <motion.button
          onClick={onDismiss}
          disabled={isLoading}
          className="px-8 py-3.5 rounded-xl text-gray-700 font-semibold transition
                     hover:bg-gray-100 active:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed
                     flex items-center justify-center gap-2 border border-gray-300"
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
        >
          <X size={20} />
          Dismiss
        </motion.button>
      </div>
    </motion.div>
  );
}
