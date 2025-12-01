import { motion, AnimatePresence } from 'motion/react';
import React, { useState, useEffect } from 'react';
import type { Task, UserStats } from '@/types';
import '@/styles/globals.css';

interface Task {
  id: number;
  title: string;
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
  dueDate: string;
  progress: number;
}

interface UserStats {
  xp: number;
  level: number;
  tasksCompleted: number;
  streak: number;
  achievements: string[];
}

export function DashboardPage() {
  const [activeTab, setActiveTab] = useState('tasks');
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Math homework', completed: false, priority: 'high', dueDate: '2025-01-30', progress: 60 },
    { id: 2, title: 'Read Chapter 5 ', completed: true, priority: 'medium', dueDate: '2025-01-28', progress: 100 },
    { id: 3, title: 'Prepare Term 2', completed: false, priority: 'high', dueDate: '2025-01-31', progress: 25 },
    { id: 4, title: 'Playing games', completed: false, priority: 'low', dueDate: '2025-02-05', progress: 15 }
  ]);

  const [userStats] = useState({
    xp: 1250,
    level: 5,
    tasksCompleted: 47,
    streak: 12,
    achievements: ['Early Bird', 'Streak Master', 'Task Crusher']
  });

  const [time, setTime] = useState(new Date());
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Real-time clock
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Toggle dark mode
  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  const toggleTask = (id: number) => {
    setTasks(tasks.map((task: Task) => 
      task.id === id ? { ...task, completed: !task.completed, progress: task.completed ? 50 : 100 } : task
    ));
  };

  const sidebarItems = [
    { id: 'tasks', icon: '📝', label: 'My Tasks', count: tasks.filter((t: Task) => !t.completed).length },
    { id: 'calendar', icon: '📅', label: 'Calendar', count: null },
    { id: 'progress', icon: '📊', label: 'Progress', count: null },
    { id: 'achievements', icon: '🏆', label: 'Achievements', count: userStats.achievements.length },
    { id: 'settings', icon: '⚙️', label: 'Settings', count: null }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'tasks':
        return <TasksView tasks={tasks} toggleTask={toggleTask} isDarkMode={isDarkMode} />;
      case 'progress':
        return <ProgressView userStats={userStats} isDarkMode={isDarkMode} />;
      case 'achievements':
        return <AchievementsView userStats={userStats} isDarkMode={isDarkMode} />;
      default:
        return <TasksView tasks={tasks} toggleTask={toggleTask} isDarkMode={isDarkMode} />;
    }
  };

  return (
    <div className={`h-screen flex flex-col transition-colors duration-300 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' 
        : 'bg-gradient-to-br from-blue-50 via-purple-50 to-cyan-50'
    }`}>
      {/* Modern Dashboard Navbar */}
      <motion.nav
        className={`sticky top-0 z-40 border-b shadow-sm transition-colors duration-300 ${
          isDarkMode 
            ? 'bg-gray-800 border-gray-700' 
            : 'bg-white border-gray-200'
        }`}
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="px-6 py-4 flex items-center justify-between">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-xl">T</span>
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                TidyTask
              </h1>
              <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Dashboard</p>
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4 ml-auto">
            {/* Theme Toggle */}
            <button 
              onClick={toggleDarkMode}
              className={`p-3 rounded-full transition-colors ${
                isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
              }`}
            >
              <span className="text-2xl">{isDarkMode ? '☀️' : '🌙'}</span>
            </button>

            {/* User Profile */}
            <div className={`flex items-center space-x-3 pl-4 border-l ${
              isDarkMode ? 'border-gray-700' : 'border-gray-200'
            }`}>
              <div className="text-right">
                <p className={`text-sm font-semibold ${isDarkMode ? 'text-gray-200' : 'text-gray-800'}`}>Demo User</p>
                <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Level {userStats.level}</p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center text-white font-bold shadow-lg cursor-pointer hover:scale-105 transition-transform">
                DU
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats Bar */}
        <div className="px-6 pb-3 flex items-center space-x-6 text-sm">
          <div className="flex items-center space-x-2">
            <span className="text-blue-500">⚡</span>
            <span className={`font-semibold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{userStats.xp} XP</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-orange-500">🔥</span>
            <span className={`font-semibold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{userStats.streak} day streak</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-green-500">✓</span>
            <span className={`font-semibold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{userStats.tasksCompleted} completed</span>
          </div>
          <div className="ml-auto">
            <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Today: {time.toLocaleDateString()}</span>
          </div>
        </div>
      </motion.nav>

      {/* Main Content Container */}
      <div className="flex flex-1">
        {/* Sidebar */}
        <motion.aside
          className={`w-72 shadow-xl z-10 transition-colors duration-300 ${
            isDarkMode ? 'bg-gray-800' : 'bg-white'
          }`}
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
        <div className="p-6 h-full flex flex-col">
          {/* User Profile */}
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className={`text-xs mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              {time.toLocaleTimeString()}
            </div>

            <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full mx-auto mb-4 flex items-center justify-center text-3xl hover:scale-105 transition-transform">
              👨‍🎓
            </div>

            <h3 className={`font-bold text-lg ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>Raju</h3>
            <div className="flex items-center justify-center mt-2">
              <span className="text-purple-600 font-semibold mr-2">
                Level {userStats.level}
              </span>
              <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                {userStats.xp} XP
              </div>
            </div>

            {/* XP Progress Bar */}
            <div className={`mt-3 w-full rounded-full h-2 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
              <div className="bg-gradient-to-r from-blue-400 to-purple-500 h-2 rounded-full" style={{ width: '75%' }}></div>
            </div>
            <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>250 XP to next level</p>
          </motion.div>

          {/* Navigation */}
          <nav className="space-y-2 flex-1">
            {sidebarItems.map((item, index) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                  activeTab === item.id
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                    : isDarkMode
                      ? 'text-gray-300 hover:bg-gray-700'
                      : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center">
                  <span className="text-xl mr-3">{item.icon}</span>
                  <span className="font-medium">{item.label}</span>
                </div>
                
                {item.count !== null && (
                  <div className={`px-2 py-1 rounded-full text-xs font-bold ${
                    activeTab === item.id
                      ? 'bg-white/20 text-white'
                      : 'bg-purple-100 text-purple-600'
                  }`}>
                    {item.count}
                  </div>
                )}
              </button>
            ))}
          </nav>

          {/* Quick Stats */}
          <div className={`mt-6 rounded-xl p-4 transition-colors duration-300 ${
            isDarkMode 
              ? 'bg-gradient-to-br from-purple-900/30 to-pink-900/30' 
              : 'bg-gradient-to-br from-purple-100 to-pink-100'
          }`}>
            <h4 className={`font-semibold mb-3 flex items-center ${
              isDarkMode ? 'text-gray-200' : 'text-gray-900'
            }`}>
              <span className="mr-2 text-xl">📈</span>
              Today's Progress
            </h4>
            
            <div className="space-y-3">
              <div className={`flex justify-between text-sm ${
                isDarkMode ? 'text-gray-300' : 'text-gray-900'
              }`}>
                <span>Tasks Done</span>
                <span className="font-bold">3/5</span>
              </div>
              
              <div className={`w-full rounded-full h-2 ${
                isDarkMode ? 'bg-gray-700' : 'bg-gray-200'
              }`}>
                <motion.div
                  className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: '60%' }}
                  transition={{ duration: 2, delay: 1 }}
                />
              </div>
              
              <div className={`flex justify-between text-sm ${
                isDarkMode ? 'text-gray-300' : 'text-gray-900'
              }`}>
                <span className="flex items-center">
                  <span className="mr-1">🔥</span>
                  <span>Streak</span>
                </span>
                <span className="font-bold">{userStats.streak} days</span>
              </div>
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden z-0">
        <div className="h-full overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      </div>
    </div>
  );
}

// Optimized Tasks View Component
function TasksView({ tasks, toggleTask, isDarkMode }: { tasks: Task[]; toggleTask: (id: number) => void; isDarkMode: boolean }) {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            My Tasks
          </h1>
          <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>
            {tasks.filter(t => !t.completed).length} tasks remaining
          </p>
        </div>
        
        <button className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-xl transition-all">
          + Add Task
        </button>
      </div>

      {/* Task List */}
      <div className="grid gap-4">
        {tasks.map((task, index) => (
          <div
            key={task.id}
            className={`rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all ${
              isDarkMode ? 'bg-gray-800' : 'bg-white'
            } ${
              task.completed ? 'opacity-75' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4 flex-1">
                <button
                  onClick={() => toggleTask(task.id)}
                  className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all hover:scale-105 ${
                    task.completed
                      ? 'bg-green-500 border-green-500 text-white'
                      : 'border-purple-300 hover:border-purple-500'
                  }`}
                >
                  {task.completed && <span className="text-lg">✓</span>}
                </button>
                
                <div className="flex-1">
                  <h3 className={`text-lg font-semibold ${
                    task.completed 
                      ? isDarkMode ? 'line-through text-gray-500' : 'line-through text-gray-500'
                      : isDarkMode ? 'text-gray-100' : 'text-gray-900'
                  }`}>
                    {task.title}
                  </h3>
                  <p className={isDarkMode ? 'text-sm text-gray-400' : 'text-sm text-gray-500'}>Due: {task.dueDate}</p>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  task.priority === 'high' ? 'bg-red-100 text-red-800' :
                  task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {task.priority}
                </div>
                
                <div className="w-32">
                  <div className={`flex justify-between text-xs mb-1 ${
                    isDarkMode ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    <span>Progress</span>
                    <span>{task.progress}%</span>
                  </div>
                  <div className={`w-full rounded-full h-2 ${
                    isDarkMode ? 'bg-gray-700' : 'bg-gray-200'
                  }`}>
                    <div
                      className="bg-gradient-to-r from-blue-400 to-purple-500 h-2 rounded-full transition-all"
                      style={{ width: `${task.progress}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Simplified Progress View Component
function ProgressView({ userStats, isDarkMode }: { userStats: UserStats; isDarkMode: boolean }) {
  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
        Your Progress
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: '🎯', value: userStats.tasksCompleted, label: 'Tasks Completed' },
          { icon: '⚡', value: userStats.xp, label: 'Experience Points' },
          { icon: '🔥', value: userStats.streak, label: 'Day Streak' }
        ].map((stat, index) => (
          <div
            key={stat.label}
            className={`rounded-2xl p-8 shadow-lg text-center hover:scale-105 hover:shadow-xl transition-all ${
              isDarkMode ? 'bg-gray-800' : 'bg-white'
            }`}
          >
            <div className="text-6xl mb-4">{stat.icon}</div>
            <h3 className={`text-3xl font-bold mb-2 ${
              isDarkMode ? 'text-gray-100' : 'text-gray-900'
            }`}>{stat.value}</h3>
            <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>{stat.label}</p>
          </div>
        ))}
      </div>

      <div className={`rounded-2xl p-8 shadow-lg ${
        isDarkMode ? 'bg-gray-800' : 'bg-white'
      }`}>
        <h2 className={`text-2xl font-bold mb-6 ${
          isDarkMode ? 'text-gray-100' : 'text-gray-900'
        }`}>Level Progress</h2>
        <div className="flex items-center space-x-4 mb-4">
          <span className={`text-lg font-semibold ${
            isDarkMode ? 'text-gray-300' : 'text-gray-900'
          }`}>Level {userStats.level}</span>
          <div className={`flex-1 rounded-full h-4 ${
            isDarkMode ? 'bg-gray-700' : 'bg-gray-200'
          }`}>
            <div
              className="bg-gradient-to-r from-blue-400 to-purple-500 h-4 rounded-full transition-all"
              style={{ width: '75%' }}
            ></div>
          </div>
          <span className={`text-lg font-semibold ${
            isDarkMode ? 'text-gray-300' : 'text-gray-900'
          }`}>Level {userStats.level + 1}</span>
        </div>
        <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>250 XP to next level</p>
      </div>
    </div>
  );
}

// Simplified Achievements View Component
function AchievementsView({ userStats, isDarkMode }: { userStats: UserStats; isDarkMode: boolean }) {
  const allAchievements = [
    { name: 'Early Bird', icon: '🌅', description: 'Complete a task before 8 AM', unlocked: true },
    { name: 'Streak Master', icon: '🔥', description: 'Maintain a 7-day streak', unlocked: true },
    { name: 'Task Crusher', icon: '💪', description: 'Complete 50 tasks', unlocked: true },
    { name: 'Night Owl', icon: '🦉', description: 'Complete a task after 10 PM', unlocked: false },
    { name: 'Speed Demon', icon: '⚡', description: 'Complete 10 tasks in one day', unlocked: false },
    { name: 'Perfectionist', icon: '✨', description: 'Complete a week with 100% task completion', unlocked: false }
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
        Achievements
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {allAchievements.map((achievement, index) => (
          <div
            key={achievement.name}
            className={`rounded-2xl p-6 shadow-lg text-center transition-all ${
              isDarkMode ? 'bg-gray-800' : 'bg-white'
            } ${
              achievement.unlocked ? 'hover:shadow-xl hover:scale-105' : 'opacity-60'
            }`}
          >
            <div className="text-6xl mb-4">{achievement.icon}</div>
            <h3 className={`text-lg font-bold mb-2 ${
              achievement.unlocked 
                ? isDarkMode ? 'text-gray-100' : 'text-gray-900'
                : isDarkMode ? 'text-gray-500' : 'text-gray-500'
            }`}>
              {achievement.name}
            </h3>
            <p className={`text-sm mb-4 ${
              isDarkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>{achievement.description}</p>
            
            {achievement.unlocked ? (
              <div className="bg-gradient-to-r from-green-400 to-blue-500 text-white px-4 py-2 rounded-full text-sm font-semibold">
                UNLOCKED
              </div>
            ) : (
              <div className="bg-gray-300 text-gray-600 px-4 py-2 rounded-full text-sm font-semibold">
                LOCKED
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
