import React from 'react';
import { motion } from 'motion/react';
import { useGamification } from '../contexts/GamificationContext';

export const BadgeShowcase: React.FC = () => {
  const { status, loading } = useGamification();

  if (loading || !status?.recent_badges?.length) {
    return null;
  }

  const badges = status.recent_badges.slice(0, 5);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm"
    >
      <h3 className="font-bold text-gray-900 mb-3">Recent Badges</h3>
      
      <div className="flex flex-wrap gap-3">
        {badges.map((badge: any, index: number) => (
          <motion.div
            key={badge.id || index}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.15 }}
            className={`
              w-16 h-16 rounded-full flex items-center justify-center cursor-pointer
              text-3xl shadow-md border-2
              ${badge.rarity === 'legendary' ? 'border-yellow-400 bg-yellow-50' : ''}
              ${badge.rarity === 'epic' ? 'border-purple-400 bg-purple-50' : ''}
              ${badge.rarity === 'rare' ? 'border-blue-400 bg-blue-50' : ''}
              ${badge.rarity === 'uncommon' ? 'border-green-400 bg-green-50' : ''}
              ${badge.rarity === 'common' ? 'border-gray-400 bg-gray-50' : ''}
              ${!badge.rarity ? 'border-gray-400 bg-gray-50' : ''}
            `}
            title={badge.name}
          >
            {badge.icon || '🏆'}
          </motion.div>
        ))}
      </div>

      {status.recent_badges.length > 5 && (
        <p className="text-xs text-gray-600 mt-3 text-center">
          +{status.recent_badges.length - 5} more badges
        </p>
      )}
    </motion.div>
  );
};
