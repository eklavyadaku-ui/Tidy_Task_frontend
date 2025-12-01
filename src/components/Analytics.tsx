import { motion } from 'motion/react';
import { TrendingUp, Award, Flame, Target } from 'lucide-react';

interface WeeklyStats {
  day: string;
  completed: number;
  target: number;
}

interface AnalyticsProps {
  totalTasks: number;
  completedTasks: number;
  streak: number;
  weeklyStats: WeeklyStats[];
  thisWeekTotal: number;
}

export function Analytics({ totalTasks, completedTasks, streak, weeklyStats, thisWeekTotal }: AnalyticsProps) {
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const maxDaily = Math.max(...weeklyStats.map(s => s.target), 1);

  return (
    <div className="space-y-6">
      {/* Key Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Completion Rate */}
        <motion.div
          className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg"
          whileHover={{ scale: 1.05, y: -4 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-semibold text-blue-100">Completion Rate</h4>
            <Target size={20} />
          </div>
          <div className="text-3xl font-bold">{completionRate}%</div>
          <p className="text-xs text-blue-100 mt-1">{completedTasks} of {totalTasks} tasks</p>
        </motion.div>

        {/* Current Streak */}
        <motion.div
          className="bg-gradient-to-br from-orange-500 to-red-600 rounded-xl p-6 text-white shadow-lg"
          whileHover={{ scale: 1.05, y: -4 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-semibold text-red-100">Streak</h4>
            <Flame size={20} />
          </div>
          <div className="text-3xl font-bold">{streak}</div>
          <p className="text-xs text-red-100 mt-1">Days in a row</p>
        </motion.div>

        {/* This Week */}
        <motion.div
          className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-6 text-white shadow-lg"
          whileHover={{ scale: 1.05, y: -4 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-semibold text-green-100">This Week</h4>
            <TrendingUp size={20} />
          </div>
          <div className="text-3xl font-bold">{thisWeekTotal}</div>
          <p className="text-xs text-green-100 mt-1">Tasks completed</p>
        </motion.div>

        {/* Achievements */}
        <motion.div
          className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl p-6 text-white shadow-lg"
          whileHover={{ scale: 1.05, y: -4 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-semibold text-pink-100">Level</h4>
            <Award size={20} />
          </div>
          <div className="text-3xl font-bold">{Math.floor(completedTasks / 10) + 1}</div>
          <p className="text-xs text-pink-100 mt-1">Productivity level</p>
        </motion.div>
      </div>

      {/* Weekly Activity Chart */}
      <motion.div
        className="bg-white rounded-2xl shadow-lg p-8 border border-blue-100"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <h3 className="text-lg font-bold text-gray-900 mb-6">Weekly Activity</h3>

        <div className="space-y-4">
          {weeklyStats.map((stat, i) => {
            const percentage = (stat.completed / maxDaily) * 100 || 0;
            return (
              <motion.div
                key={stat.day}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + i * 0.05 }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-700">{stat.day}</span>
                  <span className="text-sm text-gray-600">
                    {stat.completed}/{stat.target}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <motion.div
                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.8, delay: 0.7 + i * 0.05 }}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <p className="text-sm text-gray-700">
            <span className="font-semibold">Tip:</span> Keep your streak alive by completing at least one task daily!
          </p>
        </motion.div>
      </motion.div>

      {/* Simple Stats Grid */}
      <motion.div
        className="grid grid-cols-2 md:grid-cols-3 gap-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl p-4 border border-indigo-200">
          <p className="text-xs text-gray-600 font-medium">Avg. Per Day</p>
          <p className="text-2xl font-bold text-indigo-600 mt-2">
            {Math.round(thisWeekTotal / 7)}
          </p>
        </div>

        <div className="bg-gradient-to-br from-cyan-50 to-blue-50 rounded-xl p-4 border border-cyan-200">
          <p className="text-xs text-gray-600 font-medium">This Month</p>
          <p className="text-2xl font-bold text-cyan-600 mt-2">
            {Math.round((completedTasks / (totalTasks || 1)) * 100)}%
          </p>
        </div>

        <div className="bg-gradient-to-br from-violet-50 to-purple-50 rounded-xl p-4 border border-violet-200">
          <p className="text-xs text-gray-600 font-medium">Next Level</p>
          <p className="text-2xl font-bold text-violet-600 mt-2">
            {Math.max(0, (Math.floor(completedTasks / 10) + 1) * 10 - completedTasks)}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
