import React from 'react';
import { motion } from 'motion/react';
import { useGamification } from '../contexts/GamificationContext';

export const ChallengeWidget: React.FC = () => {
  const { status, completeChallenge, loading } = useGamification();

  if (loading || !status?.active_challenges?.length) {
    return null;
  }

  const challenges = status.active_challenges.slice(0, 3);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {challenges.map((challenge: any, index: number) => (
        <motion.div
          key={challenge.id}
          layout
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900">{challenge.title}</h4>
              <p className="text-sm text-gray-600 mt-1">{challenge.description}</p>
              
              {/* Progress Info */}
              <div className="flex items-center justify-between mt-3">
                <p className="text-xs text-gray-500 font-medium">{challenge.current_progress}/{challenge.target} completed</p>
                <motion.div 
                  className="bg-yellow-100 px-2 py-0.5 rounded-full text-xs font-bold text-yellow-700"
                  whileHover={{ scale: 1.1 }}
                >
                  +{challenge.xp_reward} XP
                </motion.div>
              </div>
              
              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-1.5 mt-3 overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${(challenge.current_progress / challenge.target) * 100}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>
          </div>

          {/* Complete Button */}
          {challenge.current_progress >= challenge.target && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => completeChallenge(String(challenge.id))}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="mt-3 w-full py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg 
                         font-semibold hover:shadow-md transition-all"
            >
              🎉 Claim Reward
            </motion.button>
          )}
        </motion.div>
      ))}
    </motion.div>
  );
};
