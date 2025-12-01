import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { LoginModal } from '../LoginModal';
import { AIBreakdownButton } from '../AIBreakdownButton';
import { SubtaskList } from '../SubtaskList';
import { SubtasksDisplay } from '../SubtasksDisplay';
import { AnalyticsView } from '../AnalyticsView';
import { AccessibilityPanel } from '../AccessibilityPanel';
import { GamificationProvider } from '../GamificationProvider';
import { useGamification } from '../../contexts/GamificationContext';
import { ChallengeWidget } from '../ChallengeWidget';
import { XPNotification } from '../XPNotification';

interface XPNotificationData {
  id: string;
  amount: number;
  reason: string;
}

interface Task {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
  due_date?: string;
  progress: number;
  created_at?: string;
  subtasks?: Subtask[];
}

interface Subtask {
  id?: number;
  title: string;
  completed?: boolean;
  estimated_duration?: number;
}

interface UserStats {
  tasksCompleted: number;
  totalTasks: number;
  streak: number;
}

export function DashboardPage() {
  return (
    <GamificationProvider>
      <DashboardPageInner />
    </GamificationProvider>
  );
}

function DashboardPageInner() {
  const { status } = useGamification();
  const [activeTab, setActiveTab] = useState('tasks');
  const [isAuthorized, setIsAuthorized] = useState(true);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({ tasksCompleted: 0, totalTasks: 0, streak: 0 });
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [xpNotifications, setXpNotifications] = useState<XPNotificationData[]>([]);
  const [showBreakdownModal, setShowBreakdownModal] = useState(false);
  const [generatedSubtasks, setGeneratedSubtasks] = useState<Subtask[]>([]);
  const [breakdownTaskId, setBreakdownTaskId] = useState<number | null>(null);

  // ✅ DELAYED LOGIN LOGIC: Show UI for 20-30 seconds, then show login modal if not authenticated
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      console.log('[Auth] Token found, allowing access');
      return;
    }

    const randomDelay = 20000 + Math.random() * 10000; // 20-30 seconds
    console.log(`[Auth] No token found. Showing login modal in ${(randomDelay / 1000).toFixed(1)}s`);
    
    const loginTimer = setTimeout(() => {
      console.log('[Auth] Time elapsed, showing login modal');
      setShowLoginModal(true);
    }, randomDelay);

    return () => clearTimeout(loginTimer);
  }, []);
  useEffect(() => {
    const verifyAndLoadTasks = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          console.log('[Auth] No token found, user not authorized');
          setIsAuthorized(false);
          setLoading(false);
          return;
        }

        console.log('[Auth] Verifying token and fetching data...');
        
        // ✅ OPTIMIZED: Batch parallel API requests instead of sequential
        try {
          const [_, tasksResponse, statsResponse] = await Promise.all([
            api.get('/api/user/profile'),
            api.get('/api/tasks'),
            api.get('/api/user/stats')
          ]);

          console.log('[Auth] Token verified successfully');

          // Transform backend task format to frontend format
          const formattedTasks = Array.isArray(tasksResponse) 
            ? tasksResponse.map((task: any) => ({
                id: task.id,
                title: task.title,
                description: task.description,
                completed: task.completed,
                priority: task.priority || 'medium',
                due_date: task.due_date,
                progress: task.progress || 0,
                created_at: task.created_at
              }))
            : [];

          setTasks(formattedTasks);

          // Calculate stats
          const completed = formattedTasks.filter((t: Task) => t.completed).length;
          setUserStats({
            tasksCompleted: completed,
            totalTasks: formattedTasks.length,
            streak: statsResponse.stats?.streak || 0
          });

          console.log('[Dashboard] Data loaded successfully');
          setIsAuthorized(true);
          setLoading(false);
        } catch (error) {
          throw error;
        }
      } catch (error: any) {
        console.error('[Auth] Error:', error.message);
        if (error.response?.status === 401) {
          console.log('[Auth] Token is invalid or expired');
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
        setIsAuthorized(false);
        setLoading(false);
      }
    };

    verifyAndLoadTasks();
  }, []);

  if (loading) {
    return (
      <div className="h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-cyan-50 flex items-center justify-center">
        <motion.div
          className="text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="w-16 h-16 border-4 border-purple-300 border-t-purple-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your tasks...</p>
        </motion.div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-cyan-50 flex items-center justify-center">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="text-2xl font-bold text-gray-800 mb-4">Access Denied</div>
          <p className="text-gray-600 mb-6">Your session is invalid. Please log in again.</p>
          <button
            onClick={() => {
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              window.location.href = '/loginpage/login.html';
            }}
            className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:opacity-90"
          >
            Go to Login
          </button>
        </motion.div>
      </div>
    );
  }

  const createTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) {
      setError('Task title is required');
      return;
    }

    try {
      console.log('[Dashboard] Creating new task:', newTaskTitle);
      const response = await api.post('/api/tasks', {
        title: newTaskTitle,
        priority: newTaskPriority,
        due_date: newTaskDueDate || null,
        description: ''
      });

      const newTask = response.task;
      setTasks([...tasks, {
        id: newTask.id,
        title: newTask.title,
        description: newTask.description,
        completed: newTask.completed,
        priority: newTask.priority,
        due_date: newTask.due_date,
        progress: newTask.progress,
        created_at: newTask.created_at
      }]);

      setNewTaskTitle('');
      setNewTaskPriority('medium');
      setNewTaskDueDate('');
      setShowCreateForm(false);
      setSuccess('Task created!');
      setTimeout(() => setSuccess(''), 2000);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to create task';
      setError(errorMsg);
      console.error('[Dashboard] Error creating task:', err);
      setTimeout(() => setError(''), 3000);
    }
  };

  const toggleTask = async (taskId: number) => {
    try {
      const task = tasks.find(t => t.id === taskId);
      if (!task) return;

      const updatedTask = { ...task, completed: !task.completed, progress: task.completed ? 0 : 100 };
      
      console.log('[Dashboard] Updating task:', taskId);
      await api.put(`/api/tasks/${taskId}`, {
        completed: updatedTask.completed,
        progress: updatedTask.progress
      });

      setTasks(tasks.map(t => t.id === taskId ? updatedTask : t));
      
      // Update stats
      const completed = tasks.filter(t => (t.id === taskId ? updatedTask.completed : t.completed)).length;
      setUserStats({
        tasksCompleted: completed,
        totalTasks: tasks.length,
        streak: userStats.streak
      });

      // Show XP notification when task is completed
      if (updatedTask.completed && !task.completed) {
        const xpAmount = task.priority === 'high' ? 50 : task.priority === 'medium' ? 30 : 10;
        const notification: XPNotificationData = {
          id: `xp-${taskId}-${Date.now()}`,
          amount: xpAmount,
          reason: `${task.priority} priority task`,
        };
        setXpNotifications(prev => [...prev, notification]);
        
        // Remove notification after 3 seconds
        setTimeout(() => {
          setXpNotifications(prev => prev.filter(n => n.id !== notification.id));
        }, 3000);
      }

      setSuccess('Task updated!');
      setTimeout(() => setSuccess(''), 2000);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to update task';
      setError(errorMsg);
      console.error('[Dashboard] Error updating task:', err);
      setTimeout(() => setError(''), 3000);
    }
  };

  const deleteTask = async (taskId: number) => {
    try {
      console.log('[Dashboard] Deleting task:', taskId);
      await api.delete(`/api/tasks/${taskId}`);
      setTasks(tasks.filter(t => t.id !== taskId));
      
      // Update stats
      const remaining = tasks.filter(t => t.id !== taskId);
      const completed = remaining.filter(t => t.completed).length;
      setUserStats({
        tasksCompleted: completed,
        totalTasks: remaining.length,
        streak: userStats.streak
      });

      setSuccess('Task deleted!');
      setTimeout(() => setSuccess(''), 2000);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to delete task';
      setError(errorMsg);
      console.error('[Dashboard] Error deleting task:', err);
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleAIBreakdown = (subtasks: Subtask[]) => {
    console.log('[Dashboard] AI generated subtasks:', subtasks);
    setGeneratedSubtasks(subtasks);
    setShowBreakdownModal(true);
  };

  const handleAddSubtasks = (subtasks: Subtask[]) => {
    if (!breakdownTaskId) return;

    try {
      console.log('[Dashboard] Adding subtasks to task:', breakdownTaskId);
      
      // Update the task with subtasks
      const updatedTasks = tasks.map(t => {
        if (t.id === breakdownTaskId) {
          return {
            ...t,
            subtasks: [...(t.subtasks || []), ...subtasks]
          };
        }
        return t;
      });

      setTasks(updatedTasks);
      setShowBreakdownModal(false);
      setGeneratedSubtasks([]);
      setBreakdownTaskId(null);
      
      setSuccess(`Added ${subtasks.length} subtask${subtasks.length !== 1 ? 's' : ''}!`);
      setTimeout(() => setSuccess(''), 2000);
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to add subtasks';
      setError(errorMsg);
      console.error('[Dashboard] Error adding subtasks:', err);
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleDismissBreakdown = () => {
    setShowBreakdownModal(false);
    setGeneratedSubtasks([]);
    setBreakdownTaskId(null);
  };

  const toggleSubtask = (taskId: number, subtaskIndex: number, completed: boolean) => {
    console.log('[Dashboard] Toggling subtask:', { taskId, subtaskIndex, completed });
    
    const updatedTasks = tasks.map(t => {
      if (t.id === taskId && t.subtasks) {
        const updatedSubtasks = [...t.subtasks];
        updatedSubtasks[subtaskIndex].completed = completed;
        return { ...t, subtasks: updatedSubtasks };
      }
      return t;
    });

    setTasks(updatedTasks);
  };

  const deleteSubtask = (taskId: number, subtaskIndex: number) => {
    console.log('[Dashboard] Deleting subtask:', { taskId, subtaskIndex });
    
    const updatedTasks = tasks.map(t => {
      if (t.id === taskId && t.subtasks) {
        return {
          ...t,
          subtasks: t.subtasks.filter((_, i) => i !== subtaskIndex)
        };
      }
      return t;
    });

    setTasks(updatedTasks);
    setSuccess('Subtask deleted!');
    setTimeout(() => setSuccess(''), 2000);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'from-red-400 to-red-600';
      case 'medium': return 'from-yellow-400 to-yellow-600';
      case 'low': return 'from-green-400 to-green-600';
      default: return 'from-gray-400 to-gray-600';
    }
  };

  const sidebarItems = [
    { id: 'tasks', icon: '📝', label: 'My Tasks', count: tasks.filter(t => !t.completed).length },
    { id: 'analytics', icon: '📊', label: 'Analytics', count: null },
    { id: 'completed', icon: '✅', label: 'Completed', count: tasks.filter(t => t.completed).length },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* XP Notifications Container */}
      <div className="fixed top-4 right-4 z-40 space-y-2 pointer-events-none">
        <AnimatePresence>
          {xpNotifications.map(notification => (
            <XPNotification
              key={notification.id}
              amount={notification.amount}
              reason={notification.reason}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Login Modal Overlay - Shows after 20-30 seconds if not authenticated */}
    <AnimatePresence>
      {showLoginModal && (
        <motion.div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl"
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
          >
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Login Required</h2>
            <p className="text-gray-600 mb-6">Please log in to continue accessing your tasks.</p>
            <button
              onClick={() => {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/loginpage/login.html';
              }}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-3 rounded-lg hover:opacity-90 transition"
            >
              Go to Login
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>

    {/* AI Breakdown Modal */}
    <AnimatePresence>
      {showBreakdownModal && generatedSubtasks.length > 0 && (
        <motion.div
          className="fixed inset-0 bg-black/50 z-40 flex items-center justify-center backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 shadow-2xl"
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
          >
            <SubtaskList
              subtasks={generatedSubtasks}
              onAdd={handleAddSubtasks}
              onDismiss={handleDismissBreakdown}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Modern SaaS Design - REFACTORED */}
        <motion.aside
          className="w-72 bg-white border-r border-gray-200 flex-shrink-0 flex flex-col h-screen sticky top-0 shadow-sm"
          initial={{ x: -300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex flex-col h-full overflow-hidden">
            {/* Logo Section - Top */}
            <motion.div
              className="p-6 border-b border-gray-200"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md">
                  T
                </div>
                <span className="font-bold text-lg text-gray-900">TidyTask</span>
              </div>
            </motion.div>

            {/* Primary Navigation - TOP (F-Pattern) */}
            <nav className="px-4 py-6 border-b border-gray-200">
              <div className="space-y-2">
                {sidebarItems.map((item, idx) => (
                  <motion.button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition font-medium text-sm ${
                      activeTab === item.id
                        ? 'bg-blue-50 text-blue-600 border border-blue-200'
                        : 'text-gray-700 hover:bg-gray-50 border border-transparent'
                    }`}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 + idx * 0.05 }}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span className="flex-1 text-left">{item.label}</span>
                    {item.count !== null && (
                      <motion.span 
                        className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          activeTab === item.id 
                            ? 'bg-blue-100 text-blue-700' 
                            : 'bg-gray-100 text-gray-600'
                        }`}
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                      >
                        {item.count}
                      </motion.span>
                    )}
                  </motion.button>
                ))}
              </div>
            </nav>

            {/* Spacer */}
            <div className="flex-1 overflow-y-auto" />

            {/* Gamification Widget - BOTTOM (Stacked, No Overlap) */}
            <div className="border-t border-gray-200 p-6 space-y-6">
              {/* Progress Widget */}
              <motion.div
                className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl p-5 shadow-md text-white"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <p className="text-xs font-semibold text-blue-100 mb-3">YOUR PROGRESS</p>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl font-bold">{userStats.tasksCompleted}</span>
                  <span className="text-sm text-blue-100">of {userStats.totalTasks}</span>
                </div>
                <div className="bg-white/20 rounded-full h-1.5 overflow-hidden backdrop-blur-sm mb-2">
                  <motion.div
                    className="bg-white h-full rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${(userStats.tasksCompleted / (userStats.totalTasks || 1)) * 100}%` }}
                    transition={{ duration: 0.8, delay: 0.5 }}
                  />
                </div>
                <p className="text-xs text-blue-100 font-semibold">
                  {Math.round((userStats.tasksCompleted / (userStats.totalTasks || 1)) * 100)}% Complete
                </p>
              </motion.div>

              {/* Stats - Clean Vertical Stack */}
              <motion.div
                className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.45 }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 font-medium">⭐ Level</span>
                  <span className="text-lg font-bold text-gray-900">12</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 font-medium">✨ XP</span>
                  <span className="text-lg font-bold text-gray-900">4,850</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 font-medium">🔥 Streak</span>
                  <span className="text-lg font-bold text-gray-900">{userStats.streak}</span>
                </div>
              </motion.div>

              {/* Recent Badges - Compact */}
              {status?.recent_badges && status.recent_badges.length > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  <p className="text-xs font-semibold text-gray-600 mb-2">RECENT BADGES</p>
                  <div className="flex flex-wrap gap-2">
                    {status.recent_badges.slice(0, 4).map((badge: any, idx: number) => (
                      <motion.div
                        key={badge.id || idx}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.5 + idx * 0.05 }}
                        whileHover={{ scale: 1.15 }}
                        className="w-10 h-10 rounded-full flex items-center justify-center cursor-pointer text-lg shadow-sm border border-gray-200 bg-white hover:bg-gray-50 transition"
                        title={badge.name}
                      >
                        {badge.icon || '🏆'}
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Logout Button */}
              <motion.button
                onClick={() => {
                  localStorage.removeItem('token');
                  localStorage.removeItem('user');
                  window.location.href = '/';
                }}
                className="w-full bg-red-50 text-red-600 font-semibold py-2.5 px-4 rounded-lg hover:bg-red-100 transition border border-red-200 mt-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Logout
              </motion.button>
            </div>
          </div>
        </motion.aside>

      {/* Main Content Area - Modern SaaS Design */}
      <main className="flex-1 overflow-auto bg-gray-50">
        {/* Header Bar - Clean & Minimal with App-Specific Navigation */}
        <div className="bg-white border-b border-gray-200 px-8 py-6 sticky top-0 z-10 shadow-sm">
          <div className="flex justify-between items-center gap-4">
            {/* Left: Title & Subtitle */}
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">My Tasks</h1>
              <p className="text-gray-600 mt-1 text-sm font-medium">Organize and track your daily tasks efficiently</p>
            </div>

            {/* Right: Search + Add Task + Notifications + Profile */}
            <div className="flex items-center gap-4 ml-4">
              {/* Search Bar */}
              <div className="hidden lg:flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 hover:border-gray-300 transition">
                <span className="text-gray-400">🔍</span>
                <input
                  type="text"
                  placeholder="Search tasks..."
                  className="bg-transparent outline-none text-sm text-gray-700 placeholder-gray-400 w-32"
                />
              </div>

              {/* Notification Bell */}
              <motion.button
                className="relative p-2 text-gray-600 hover:text-gray-900 transition rounded-lg hover:bg-gray-100"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                title="Notifications"
              >
                🔔
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </motion.button>

              {/* Add Task Button - Primary CTA */}
              <motion.button
                onClick={() => setShowCreateForm(!showCreateForm)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-semibold transition shadow-sm hover:shadow-md whitespace-nowrap text-sm"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                + Add Task
              </motion.button>

              {/* User Profile Avatar */}
              <motion.button
                className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm hover:shadow-md transition border border-gray-200"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                title="User profile"
              >
                👤
              </motion.button>
            </div>
          </div>
        </div>

        {/* Scrollable Content Area - 2-Column Grid Layout with Enhanced Animations */}
        <motion.div
          className="p-8 w-full"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          <div className="max-w-7xl mx-auto">
            {/* Messages with Better Animation */}
            <AnimatePresence>
              {error && (
                <motion.div
                  className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 shadow-sm"
                  initial={{ opacity: 0, y: -20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15 }}
                >
                  {error}
                </motion.div>
              )}
              {success && (
                <motion.div
                  className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl mb-4 shadow-sm"
                  initial={{ opacity: 0, y: -20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15 }}
                >
                  {success}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Main Grid: 2 columns (Tasks on left take 2 parts, Widgets on right take 1 part) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* LEFT COLUMN: Task List (Takes 2/3 width) - HERO SECTION */}
              <motion.div 
                className="lg:col-span-2 space-y-6"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
              >
                {/* Create Task Form - Modern Card with Enhanced Animation */}
                <AnimatePresence>
                  {showCreateForm && (
                    <motion.form
                      onSubmit={createTask}
                      className="bg-white rounded-xl shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow duration-300"
                      initial={{ opacity: 0, y: -30, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -30, scale: 0.98 }}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    >
                      <motion.h3 
                        className="text-lg font-bold mb-4 text-gray-900"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.1 }}
                      >
                        ✨ Create New Task
                      </motion.h3>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-4">
                        <motion.input
                          type="text"
                          placeholder="Task title..."
                          value={newTaskTitle}
                          onChange={(e: any) => setNewTaskTitle(e.target.value)}
                          className="sm:col-span-2 px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none placeholder-gray-400 bg-white hover:border-gray-400 transition text-sm shadow-sm"
                          whileFocus={{ scale: 1.01 }}
                        />
                        <motion.select
                          value={newTaskPriority}
                          onChange={(e: any) => setNewTaskPriority(e.target.value as 'low' | 'medium' | 'high')}
                          className="px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white hover:border-gray-400 transition text-sm shadow-sm"
                          whileFocus={{ scale: 1.01 }}
                        >
                          <option value="low">Low Priority</option>
                          <option value="medium">Medium Priority</option>
                          <option value="high">High Priority</option>
                        </motion.select>
                        <motion.input
                          type="date"
                          value={newTaskDueDate}
                          onChange={(e: any) => setNewTaskDueDate(e.target.value)}
                          className="px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white hover:border-gray-400 transition text-sm shadow-sm"
                          whileFocus={{ scale: 1.01 }}
                        />
                      </div>
                      <div className="flex gap-2">
                        <motion.button
                          type="submit"
                          className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 py-2.5 rounded-lg font-semibold transition shadow-md hover:shadow-lg text-sm"
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          + Create Task
                        </motion.button>
                        <motion.button
                          type="button"
                          onClick={() => setShowCreateForm(false)}
                          className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2.5 rounded-lg font-semibold transition text-sm border border-gray-300"
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          Cancel
                        </motion.button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>

                {/* Tasks List - HERO SECTION with Stagger Animation */}
                <div className="space-y-3">
                  {activeTab === 'tasks' && (
                    <>
                      {tasks.length === 0 ? (
                        <motion.div
                          className="text-center py-16 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-dashed border-gray-300"
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.5 }}
                        >
                          <motion.div
                            className="text-4xl mb-2"
                            animate={{ y: [0, -10, 0] }}
                            transition={{ duration: 2, repeat: Infinity }}
                          >
                            📝
                          </motion.div>
                          <p className="text-gray-600 text-base font-medium">No tasks yet. Create one to get started!</p>
                          <p className="text-gray-500 text-sm mt-1">Click the "+ Add Task" button to begin</p>
                        </motion.div>
                      ) : (
                        <motion.div
                          initial="hidden"
                          animate="visible"
                          variants={{
                            hidden: { opacity: 0 },
                            visible: {
                              opacity: 1,
                              transition: {
                                staggerChildren: 0.06,
                              },
                            },
                          }}
                          className="space-y-3"
                        >
                          {tasks
                            .filter(t => !t.completed)
                            .map((task) => (
                              <motion.div
                                key={task.id}
                                className="bg-white rounded-xl shadow-sm border border-gray-200 hover:border-blue-200 hover:shadow-md transition-all duration-300 p-4 group cursor-pointer"
                                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                whileHover={{ y: -4, boxShadow: "0 10px 25px rgba(59, 130, 246, 0.1)" }}
                                whileTap={{ scale: 0.98 }}
                                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                              >
                                <div className="flex items-start gap-3">
                                  <motion.input
                                    type="checkbox"
                                    checked={task.completed}
                                    onChange={() => toggleTask(task.id)}
                                    className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-2 focus:ring-blue-500 cursor-pointer mt-0.5 flex-shrink-0 accent-blue-600"
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.95 }}
                                  />
                                  <div className="flex-1 min-w-0">
                                    <motion.h4 
                                      className={`font-semibold text-sm ${task.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}
                                      initial={{ opacity: 0 }}
                                      animate={{ opacity: 1 }}
                                    >
                                      {task.title}
                                    </motion.h4>
                                    {task.description && (
                                      <motion.p 
                                        className="text-gray-600 text-xs mt-1 line-clamp-2"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.05 }}
                                      >
                                        {task.description}
                                      </motion.p>
                                    )}
                                    {task.due_date && (
                                      <motion.p 
                                        className="text-gray-500 text-xs mt-1.5 font-medium"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.1 }}
                                      >
                                        📅 {new Date(task.due_date).toLocaleDateString('en-US', { 
                                          month: 'short', 
                                          day: 'numeric' 
                                        })}
                                      </motion.p>
                                    )}
                                  </div>
                                  <motion.div 
                                    className={`bg-gradient-to-r ${getPriorityColor(task.priority)} text-white px-3 py-1 rounded-full text-xs font-semibold flex-shrink-0 whitespace-nowrap shadow-sm`}
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: 0.1 }}
                                    whileHover={{ scale: 1.05 }}
                                  >
                                    {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                                  </motion.div>
                                  <motion.button
                                    onClick={() => deleteTask(task.id)}
                                    className="text-gray-400 hover:text-red-500 transition opacity-0 group-hover:opacity-100 flex-shrink-0 text-lg"
                                    title="Delete task"
                                    whileHover={{ scale: 1.2 }}
                                    whileTap={{ scale: 0.9 }}
                                  >
                                    🗑️
                                  </motion.button>
                                </div>

                                {/* Progress Bar with Animation */}
                                {task.progress > 0 && (
                                  <motion.div 
                                    className="mt-3 bg-gray-100 rounded-full h-1.5 overflow-hidden"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.15 }}
                                  >
                                    <motion.div
                                      className="bg-gradient-to-r from-blue-400 to-purple-500 h-full rounded-full"
                                      initial={{ width: 0 }}
                                      animate={{ width: `${task.progress}%` }}
                                      transition={{ duration: 0.6, ease: "easeOut" }}
                                    />
                                  </motion.div>
                                )}

                                {/* AI Breakdown Button - Secondary Style */}
                                {(!task.subtasks || task.subtasks.length === 0) && (
                                  <motion.div 
                                    className="mt-3 flex gap-2 items-center flex-wrap"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.2 }}
                                  >
                                    <AIBreakdownButton
                                      taskId={task.id}
                                      taskTitle={task.title}
                                      taskDescription={task.description}
                                      onSubtasksGenerated={(subtasks) => {
                                        setBreakdownTaskId(task.id);
                                        handleAIBreakdown(subtasks);
                                      }}
                                      onLoading={() => {}}
                                    />
                                  </motion.div>
                                )}

                                {task.subtasks && task.subtasks.length > 0 && (
                                  <motion.div 
                                    className="mt-3 flex gap-2 items-center flex-wrap"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.2 }}
                                  >
                                    <motion.button
                                      onClick={() => {
                                        setBreakdownTaskId(task.id);
                                        handleAIBreakdown(task.subtasks || []);
                                      }}
                                      className="text-xs bg-blue-100 text-blue-700 px-2.5 py-1.5 rounded-full font-medium hover:bg-blue-200 transition border border-blue-200 hover:border-blue-300"
                                      whileHover={{ scale: 1.08, y: -1 }}
                                      whileTap={{ scale: 0.95 }}
                                    >
                                      ✨ Regenerate
                                    </motion.button>
                                    <motion.span 
                                      className="text-xs bg-emerald-100 text-emerald-700 px-2.5 py-1.5 rounded-full font-semibold"
                                      initial={{ scale: 0.8 }}
                                      animate={{ scale: 1 }}
                                      transition={{ delay: 0.25 }}
                                    >
                                      {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length} ✓
                                    </motion.span>
                                  </motion.div>
                                )}

                                {/* Display existing subtasks */}
                                {task.subtasks && task.subtasks.length > 0 && (
                                  <motion.div
                                    className="mt-3"
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    transition={{ delay: 0.3 }}
                                  >
                                    <SubtasksDisplay
                                      subtasks={task.subtasks}
                                      onToggle={(idx, completed) => toggleSubtask(task.id, idx, completed)}
                                      onDelete={(idx) => deleteSubtask(task.id, idx)}
                                    />
                                  </motion.div>
                                )}
                              </motion.div>
                            ))}
                        </motion.div>
                      )}
                    </>
                  )}

                  {activeTab === 'completed' && (
                    <>
                      {tasks.filter(t => t.completed).length === 0 ? (
                        <motion.div
                          className="text-center py-16 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-dashed border-gray-300"
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                        >
                          <motion.div
                            className="text-4xl mb-2"
                            animate={{ y: [0, -10, 0] }}
                            transition={{ duration: 2, repeat: Infinity }}
                          >
                            🎉
                          </motion.div>
                          <p className="text-gray-600 text-base font-medium">No completed tasks yet!</p>
                          <p className="text-gray-500 text-sm mt-1">Complete tasks to see them here</p>
                        </motion.div>
                      ) : (
                        <motion.div
                          initial="hidden"
                          animate="visible"
                          variants={{
                            hidden: { opacity: 0 },
                            visible: {
                              opacity: 1,
                              transition: {
                                staggerChildren: 0.04,
                              },
                            },
                          }}
                          className="space-y-3"
                        >
                          {tasks
                            .filter(t => t.completed)
                            .map((task) => (
                              <motion.div
                                key={task.id}
                                className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 group opacity-75 hover:opacity-100 transition-opacity"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                whileHover={{ y: -2, scale: 1.01 }}
                                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                              >
                                <div className="flex items-start gap-3">
                                  <input
                                    type="checkbox"
                                    checked={task.completed}
                                    onChange={() => toggleTask(task.id)}
                                    className="w-5 h-5 text-green-600 rounded border-gray-300 focus:ring-2 focus:ring-green-500 cursor-pointer mt-0.5 flex-shrink-0"
                                  />
                                  <div className="flex-1 min-w-0">
                                    <h4 className="font-semibold text-sm line-through text-gray-400">
                                      {task.title}
                                    </h4>
                                  </div>
                                  <motion.button
                                    onClick={() => deleteTask(task.id)}
                                    className="text-gray-400 hover:text-red-500 transition opacity-0 group-hover:opacity-100 flex-shrink-0 text-lg"
                                    whileHover={{ scale: 1.2 }}
                                    whileTap={{ scale: 0.9 }}
                                  >
                                    🗑️
                                  </motion.button>
                                </div>
                              </motion.div>
                            ))}
                        </motion.div>
                      )}
                    </>
                  )}

                  {activeTab === 'analytics' && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                    >
                      <AnalyticsView tasks={tasks} />
                    </motion.div>
                  )}

                  {activeTab === 'progress' && (
                    <motion.div
                      className="bg-white rounded-xl shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                    >
                      <h3 className="text-lg font-bold mb-6 text-gray-900">📊 Progress Statistics</h3>
                      <motion.div 
                        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
                        variants={{
                          hidden: { opacity: 0 },
                          visible: {
                            opacity: 1,
                            transition: {
                              staggerChildren: 0.1,
                            },
                          },
                        }}
                        initial="hidden"
                        animate="visible"
                      >
                        <motion.div 
                          className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 text-center border border-blue-200 hover:border-blue-300 transition"
                          variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                          whileHover={{ scale: 1.05, y: -4 }}
                          transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        >
                          <motion.p 
                            className="text-4xl font-bold text-blue-600 mb-2"
                            initial={{ scale: 0.8 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.5 }}
                          >
                            {userStats.tasksCompleted}
                          </motion.p>
                          <p className="text-gray-700 font-semibold text-sm">Tasks Completed</p>
                        </motion.div>
                        <motion.div 
                          className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6 text-center border border-purple-200 hover:border-purple-300 transition"
                          variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                          whileHover={{ scale: 1.05, y: -4 }}
                          transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        >
                          <motion.p 
                            className="text-4xl font-bold text-purple-600 mb-2"
                            initial={{ scale: 0.8 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.6 }}
                          >
                            {userStats.totalTasks}
                          </motion.p>
                          <p className="text-gray-700 font-semibold text-sm">Total Tasks</p>
                        </motion.div>
                        <motion.div 
                          className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 text-center border border-green-200 hover:border-green-300 transition"
                          variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                          whileHover={{ scale: 1.05, y: -4 }}
                          transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        >
                          <motion.p 
                            className="text-4xl font-bold text-green-600 mb-2"
                            initial={{ scale: 0.8 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.7 }}
                          >
                            {Math.round((userStats.tasksCompleted / (userStats.totalTasks || 1)) * 100)}%
                          </motion.p>
                          <p className="text-gray-700 font-semibold text-sm">Completion Rate</p>
                        </motion.div>
                      </motion.div>
                    </motion.div>
                  )}
                </div>
              </motion.div>

              {/* RIGHT COLUMN: Widgets (Takes 1/3 width) - Secondary Focus */}
              <motion.div 
                className="lg:col-span-1 space-y-6"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5, duration: 0.6 }}
              >
                {/* Challenges Widget */}
                {activeTab === 'tasks' && (
                  <motion.div
                    className="bg-white rounded-xl shadow-md border border-gray-200 p-5 hover:shadow-lg transition-shadow duration-300"
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: 0.6, type: "spring", stiffness: 300, damping: 25 }}
                    whileHover={{ y: -4 }}
                  >
                    <h3 className="text-lg font-bold text-gray-900 mb-4">🎯 Today's Challenges</h3>
                    <ChallengeWidget />
                  </motion.div>
                )}
              </motion.div>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Login Modal - Shows after 20-30 seconds if not authenticated */}
      <LoginModal 
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLoginSuccess={() => {
          setShowLoginModal(false);
          setIsAuthorized(true);
          setLoading(true);
          // Reload page to fetch user data
          window.location.reload();
        }}
      />

      {/* Accessibility Panel */}
      <AccessibilityPanel />
      </div>
    </div>
  );
}

export default DashboardPage;
