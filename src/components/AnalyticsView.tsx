import { motion } from 'motion/react';
import { TrendingUp, Calendar, Flame, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface Task {
  id: number;
  title: string;
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
  created_at?: string;
}

interface AnalyticsViewProps {
  tasks: Task[];
}

export function AnalyticsView({ tasks }: AnalyticsViewProps) {
  // Calculate streak
  const calculateStreak = () => {
    let streak = 0;
    const today = new Date();
    
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toDateString();
      
      const completedOnDate = tasks.filter(t => 
        t.completed && t.created_at && new Date(t.created_at).toDateString() === dateStr
      ).length;
      
      if (completedOnDate > 0) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  // Weekly summary
  const getWeeklySummary = () => {
    const weekData = Array(7).fill(0);
    const today = new Date();
    
    tasks.forEach(task => {
      if (task.completed && task.created_at) {
        const taskDate = new Date(task.created_at);
        const dayDiff = Math.floor((today.getTime() - taskDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (dayDiff < 7) {
          weekData[6 - dayDiff]++;
        }
      }
    });
    
    return weekData;
  };

  // Priority breakdown
  const getPriorityBreakdown = () => {
    return {
      high: tasks.filter(t => t.priority === 'high').length,
      medium: tasks.filter(t => t.priority === 'medium').length,
      low: tasks.filter(t => t.priority === 'low').length
    };
  };

  const streak = calculateStreak();
  const weeklySummary = getWeeklySummary();
  const priorityBreakdown = getPriorityBreakdown();
  const completionRate = tasks.length > 0 
    ? Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100)
    : 0;

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Completion Rate - Solid Purple Background */}
        <motion.div
          className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-6 text-white shadow-lg"
          whileHover={{ scale: 1.05, y: -4 }}
        >
          <div className="flex items-center justify-between mb-3">
            <Activity size={24} className="opacity-90" />
            <span className="text-xs bg-white/20 px-2 py-1 rounded-full font-semibold text-white">Overall</span>
          </div>
          <p className="text-4xl font-bold mb-1">{completionRate}%</p>
          <p className="text-blue-100 text-sm font-medium">Completion Rate</p>
        </motion.div>

        {/* Current Streak - White Background with Dark Text (Fixed contrast) */}
        <motion.div
          className="bg-white border-2 border-orange-400 rounded-2xl p-6 shadow-lg"
          whileHover={{ scale: 1.05, y: -4 }}
        >
          <div className="flex items-center justify-between mb-3">
            <Flame size={24} className="text-orange-500" />
            <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full font-semibold">Active</span>
          </div>
          <p className="text-4xl font-bold mb-1 text-orange-600">{streak}</p>
          <p className="text-gray-700 text-sm font-medium">Day Streak</p>
        </motion.div>

        {/* Total Tasks - Solid Purple Background */}
        <motion.div
          className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-2xl p-6 text-white shadow-lg"
          whileHover={{ scale: 1.05, y: -4 }}
        >
          <div className="flex items-center justify-between mb-3">
            <Calendar size={24} className="opacity-90" />
            <span className="text-xs bg-white/20 px-2 py-1 rounded-full font-semibold text-white">Total</span>
          </div>
          <p className="text-4xl font-bold mb-1">{tasks.length}</p>
          <p className="text-purple-100 text-sm font-medium">Tasks Created</p>
        </motion.div>

        {/* Completed - White Background with Dark Text (Fixed contrast) */}
        <motion.div
          className="bg-white border-2 border-green-400 rounded-2xl p-6 shadow-lg"
          whileHover={{ scale: 1.05, y: -4 }}
        >
          <div className="flex items-center justify-between mb-3">
            <TrendingUp size={24} className="text-green-600" />
            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-semibold">Done</span>
          </div>
          <p className="text-4xl font-bold mb-1 text-green-600">{tasks.filter(t => t.completed).length}</p>
          <p className="text-gray-700 text-sm font-medium">Completed</p>
        </motion.div>
      </div>

      {/* Weekly Progress Chart - Using Recharts Bar Chart */}
      <motion.div
        className="bg-white rounded-2xl p-8 shadow-lg border border-blue-100"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h3 className="text-2xl font-bold text-gray-900 mb-6">Weekly Activity</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={[
            { day: 'Mon', tasks: weeklySummary[0] },
            { day: 'Tue', tasks: weeklySummary[1] },
            { day: 'Wed', tasks: weeklySummary[2] },
            { day: 'Thu', tasks: weeklySummary[3] },
            { day: 'Fri', tasks: weeklySummary[4] },
            { day: 'Sat', tasks: weeklySummary[5] },
            { day: 'Sun', tasks: weeklySummary[6] }
          ]}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="day" stroke="#6b7280" />
            <YAxis stroke="#6b7280" allowDecimals={false} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: '8px' }}
              labelStyle={{ color: '#111827' }}
              formatter={(value) => [`${value} tasks`, 'Completed']}
            />
            <Bar dataKey="tasks" fill="#a855f7" radius={[12, 12, 0, 0]} isAnimationActive={true} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Priority Breakdown - Donut Chart */}
      <motion.div
        className="bg-white rounded-2xl p-8 shadow-lg border border-blue-100"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h3 className="text-2xl font-bold text-gray-900 mb-6">Priority Breakdown</h3>
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="w-full lg:w-1/2">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'High Priority', value: priorityBreakdown.high || 0 },
                    { name: 'Medium Priority', value: priorityBreakdown.medium || 0 },
                    { name: 'Low Priority', value: priorityBreakdown.low || 0 }
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                  label={{ fill: '#6b7280', fontSize: 12, fontWeight: 600 }}
                >
                  <Cell fill="#ef4444" /> {/* Red for High */}
                  <Cell fill="#f97316" /> {/* Orange for Medium */}
                  <Cell fill="#10b981" /> {/* Green for Low */}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="w-full lg:w-1/2 flex flex-col gap-6">
            <div className="flex items-center gap-3 p-4 bg-red-50 rounded-lg border border-red-100">
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: '#ef4444' }}></div>
              <div className="flex-1">
                <p className="font-semibold text-gray-800">High Priority</p>
                <p className="text-sm text-gray-600">{priorityBreakdown.high} tasks</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-orange-50 rounded-lg border border-orange-100">
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: '#f97316' }}></div>
              <div className="flex-1">
                <p className="font-semibold text-gray-800">Medium Priority</p>
                <p className="text-sm text-gray-600">{priorityBreakdown.medium} tasks</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg border border-green-100">
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: '#10b981' }}></div>
              <div className="flex-1">
                <p className="font-semibold text-gray-800">Low Priority</p>
                <p className="text-sm text-gray-600">{priorityBreakdown.low} tasks</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl p-6 border border-indigo-200"
          whileHover={{ scale: 1.03, y: -2 }}
        >
          <p className="text-sm font-semibold text-indigo-700 mb-2">This Week</p>
          <p className="text-3xl font-bold text-indigo-900">{weeklySummary.reduce((a, b) => a + b, 0)}</p>
          <p className="text-xs text-indigo-600 mt-1">tasks completed</p>
        </motion.div>

        <motion.div
          className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-2xl p-6 border border-emerald-200"
          whileHover={{ scale: 1.03, y: -2 }}
        >
          <p className="text-sm font-semibold text-emerald-700 mb-2">Remaining</p>
          <p className="text-3xl font-bold text-emerald-900">{tasks.filter(t => !t.completed).length}</p>
          <p className="text-xs text-emerald-600 mt-1">tasks to do</p>
        </motion.div>

        <motion.div
          className="bg-gradient-to-br from-rose-50 to-pink-50 rounded-2xl p-6 border border-rose-200"
          whileHover={{ scale: 1.03, y: -2 }}
        >
          <p className="text-sm font-semibold text-rose-700 mb-2">Average</p>
          <p className="text-3xl font-bold text-rose-900">{Math.round(weeklySummary.reduce((a, b) => a + b, 0) / 7)}</p>
          <p className="text-xs text-rose-600 mt-1">tasks per day</p>
        </motion.div>
      </div>
    </motion.div>
  );
}
