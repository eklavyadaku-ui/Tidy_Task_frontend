// Mock gamification data for testing without backend API
// This provides sample data that matches the gamification schema

export const mockGamificationData = {
  status: {
    user_id: 1,
    level: 3,
    total_xp: 1250,
    current_xp: 250,
    xp_to_next_level: 500,
    percentage_to_level: 50,
    daily_streak: 7,
    best_streak: 14,
    recent_badges: [
      {
        id: 1,
        name: 'First Steps',
        description: 'Complete your first task',
        icon: '🚀',
        rarity: 'common',
        earned_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 2,
        name: 'Task Master',
        description: 'Complete 10 tasks',
        icon: '⭐',
        rarity: 'rare',
        earned_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    active_challenges: [
      {
        id: 1,
        title: 'Daily Grind',
        description: 'Complete 3 tasks today',
        type: 'daily',
        target: 3,
        current_progress: 2,
        xp_reward: 100,
        rarity: 'common',
        ends_at: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 2,
        title: 'High Priority Hero',
        description: 'Complete 2 high-priority tasks',
        type: 'daily',
        target: 2,
        current_progress: 1,
        xp_reward: 150,
        rarity: 'rare',
        ends_at: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
      },
    ],
    last_activity_date: new Date().toISOString(),
  },
  badges: [
    {
      id: 1,
      name: 'First Steps',
      description: 'Complete your first task',
      icon: '🚀',
      rarity: 'common',
      earned_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 2,
      name: 'Task Master',
      description: 'Complete 10 tasks',
      icon: '⭐',
      rarity: 'rare',
      earned_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 3,
      name: 'Speed Demon',
      description: 'Complete 5 tasks in one day',
      icon: '⚡',
      rarity: 'epic',
      earned_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 4,
      name: 'Consistent Creator',
      description: 'Maintain a 7-day streak',
      icon: '🔥',
      rarity: 'epic',
      earned_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 5,
      name: 'Legend',
      description: 'Complete 50 tasks',
      icon: '👑',
      rarity: 'legendary',
      earned_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ],
  challenges: [
    {
      id: 1,
      title: 'Daily Grind',
      description: 'Complete 3 tasks today',
      type: 'daily',
      target: 3,
      current_progress: 2,
      xp_reward: 100,
      rarity: 'common',
      ends_at: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 2,
      title: 'High Priority Hero',
      description: 'Complete 2 high-priority tasks',
      type: 'daily',
      target: 2,
      current_progress: 1,
      xp_reward: 150,
      rarity: 'rare',
      ends_at: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 3,
      title: 'Streak Keeper',
      description: 'Maintain your current streak',
      type: 'daily',
      target: 1,
      current_progress: 1,
      xp_reward: 200,
      rarity: 'epic',
      ends_at: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
    },
  ],
};

/**
 * Mock API interceptor - replaces failed gamification API calls with mock data
 * Remove this once real backend API is implemented
 */
export async function getMockGamificationStatus() {
  return Promise.resolve(mockGamificationData.status);
}

export async function getMockGamificationBadges() {
  return Promise.resolve(mockGamificationData.badges);
}

export async function getMockGamificationChallenges() {
  return Promise.resolve(mockGamificationData.challenges);
}

export async function awardMockXP(_xp_type: string, amount: number, _task_id?: number) {
  // Simulate XP award
  const newXP = mockGamificationData.status.total_xp + amount;
  mockGamificationData.status.total_xp = newXP;

  // Check if level up (every 500 XP)
  const newLevel = Math.floor(newXP / 500) + 1;
  if (newLevel > mockGamificationData.status.level) {
    mockGamificationData.status.level = newLevel;
  }

  return Promise.resolve({
    xp_earned: amount,
    total_xp: newXP,
    level_up: newLevel > mockGamificationData.status.level,
    new_level: newLevel,
  });
}

export async function completeMockChallenge(challenge_id: number) {
  const challenge = mockGamificationData.challenges.find(c => c.id === challenge_id);
  if (challenge) {
    // Award XP for completing challenge
    const newXP = mockGamificationData.status.total_xp + challenge.xp_reward;
    mockGamificationData.status.total_xp = newXP;
    
    return Promise.resolve({
      success: true,
      xp_earned: challenge.xp_reward,
      total_xp: newXP,
    });
  }
  return Promise.reject(new Error('Challenge not found'));
}
