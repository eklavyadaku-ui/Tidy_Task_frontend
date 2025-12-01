import React from 'react';
import { motion } from 'motion/react';
import { useGamification } from '../contexts/GamificationContext';

export const LevelProgress: React.FC = () => {
  const { status, loading } = useGamification();

  if (loading || !status) {
    return (
      <div className="flex flex-col gap-3 p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg border border-purple-200 animate-pulse">
        <div className="h-12 bg-purple-200 rounded-full w-12"></div>
        <div className="h-4 bg-purple-200 rounded w-32"></div>
      </div>
    );
  }

  const getLevelColor = (level: number) => {
    if (level <= 10) return 'from-blue-500 to-purple-500';
    if (level <= 25) return 'from-purple-500 to-pink-500';
    if (level <= 50) return 'from-pink-500 to-orange-500';
    return 'from-orange-500 to-red-500';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-3 p-4 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
    >
      {/* Level Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <motion.div
            className={`w-12 h-12 rounded-full bg-gradient-to-br ${getLevelColor(status.level)} flex items-center justify-center text-white font-bold text-xl shadow-lg`}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            {status.level}
          </motion.div>
          <div>
            <h3 className="font-bold text-gray-900">Level {status.level}</h3>
            <p className="text-sm text-gray-600">{status.total_xp.toLocaleString()} Total XP</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600">Next Level</p>
          <p className="font-bold text-gray-900">{status.xp_to_next_level} XP</p>
        </div>
      </div>

      {/* Progress Bar */}
      <motion.div
        className="w-full bg-gray-200 rounded-full h-3 overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <motion.div
          className={`h-full bg-gradient-to-r ${getLevelColor(status.level)}`}
          initial={{ width: 0 }}
          animate={{ width: `${status.percentage_to_level}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </motion.div>

      {/* Progress Text */}
      <p className="text-xs text-gray-600 text-center">
        {status.current_xp} / {status.xp_to_next_level} XP ({status.percentage_to_level}%)
      </p>

      {/* Streak Display */}
      {status.daily_streak > 0 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="bg-gradient-to-r from-orange-100 to-red-100 border border-orange-300 rounded-lg p-2 flex items-center gap-2"
        >
          <span className="text-2xl">🔥</span>
          <div>
            <p className="text-sm font-bold text-orange-900">{status.daily_streak} Day Streak</p>
            <p className="text-xs text-orange-700">Best: {status.best_streak} days</p>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};
