# TidyTask Gamification API Endpoints
## Complete REST API Specification

**Base URL:** `/api/gamification`  
**Authentication:** JWT token required (all endpoints)  
**Response Format:** JSON  

---

## 📊 User Gamification Status

### GET `/api/gamification/status`
Get user's complete gamification profile

**Query Parameters:** None

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user_id": 42,
    "level": 8,
    "total_xp": 12450,
    "current_xp": 450,
    "xp_to_next_level": 150,
    "percentage_to_level": 75,
    "next_level": 9,
    
    "streaks": {
      "daily_streak": 8,
      "weekly_streak": 2,
      "commitment_streak": 5,
      "best_streak_ever": 42,
      "grace_days_used_this_week": 1,
      "grace_days_available": 1,
      "is_paused": false,
      "paused_until": null,
      "last_task_date": "2025-12-01"
    },
    
    "achievements": {
      "total_badges": 12,
      "recent_badges": [
        {
          "id": "week_warrior",
          "name": "Week Warrior",
          "icon": "🔥",
          "category": "consistency",
          "rarity": "uncommon",
          "earned_date": "2025-12-01T10:30:00Z"
        }
      ],
      "locked_badges": [
        {
          "id": "month_master",
          "name": "Month Master",
          "icon": "👑",
          "requirement": "Maintain a 30-day streak",
          "progress": "8/30 days"
        }
      ]
    },
    
    "active_challenges": [
      {
        "id": "daily_morning",
        "name": "Morning Victory",
        "type": "daily",
        "description": "Complete a task before noon",
        "progress": 1,
        "target": 1,
        "status": "completed",
        "reward": 10,
        "expires_at": "2025-12-02T00:00:00Z"
      }
    ],
    
    "cosmetics": {
      "active_theme": "purple",
      "active_profile_frame": "gold_border",
      "active_title": "Master Task Master",
      "unlocked_cosmetics": [
        {
          "id": "theme_purple",
          "type": "theme_color",
          "name": "Purple Theme",
          "unlock_level": 10
        }
      ]
    },
    
    "recent_xp": [
      {
        "amount": 100,
        "type": "task_complete_high",
        "reason": "Completed high-priority task",
        "multiplier": 1.1,
        "earned_at": "2025-12-01T14:30:00Z"
      }
    ],
    
    "last_updated": "2025-12-01T14:30:00Z"
  }
}
```

**Error Response (401 Unauthorized):**
```json
{
  "success": false,
  "error": "Authentication required",
  "code": "UNAUTHORIZED"
}
```

---

## 🎯 XP & Leveling

### POST `/api/gamification/xp/award`
Award XP to user (called after task completion or action)

**Request Body:**
```json
{
  "xp_type": "task_complete_high",
  "amount": 150,
  "related_task_id": 456,
  "reason": "Completed high-priority task with all subtasks",
  "multiplier": 1.1
}
```

**Validation:**
- `xp_type` must be one of: `task_complete_simple`, `task_complete_medium`, `task_complete_high`, `subtask_complete`, `speed_bonus_ontime`, `speed_bonus_early`, `daily_login`, `ai_breakdown`, `accessibility_use`, `comeback_bonus`, etc.
- `amount` must be positive integer
- `multiplier` must be between 0.5 and 3.0

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "xp_awarded": 165,
    "new_total_xp": 12615,
    "new_level": 8,
    "level_up": false,
    "streak_multiplier_applied": 1.1,
    "transaction_id": 9876,
    "new_xp_to_next_level": -15,
    "level_progress": {
      "current_level": 8,
      "current_xp": 615,
      "xp_needed_for_next": 150,
      "percentage": 410
    }
  }
}
```

**Note:** If `new_xp_to_next_level` is negative, trigger level-up endpoint

---

### POST `/api/gamification/level/up`
Trigger level up (called automatically when XP exceeds requirement)

**Request Body:**
```json
{
  "current_xp": 615
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "old_level": 8,
    "new_level": 9,
    "xp_overflow": 465,
    "xp_gained_this_level": 200,
    "xp_for_next_level": 250,
    "level_up_bonus_xp": 50,
    "new_features_unlocked": [
      "Custom profile frame",
      "Advanced task filtering"
    ],
    "new_cosmetics_available": [
      {
        "id": "theme_custom",
        "name": "Custom Color Theme",
        "type": "theme_color"
      }
    ],
    "celebration": {
      "show_fireworks": true,
      "message": "You've reached Level 9! 🎉",
      "share_enabled": true
    }
  }
}
```

---

### GET `/api/gamification/xp/history`
Get user's XP transaction history

**Query Parameters:**
- `limit` (optional, default: 50, max: 500)
- `offset` (optional, default: 0)
- `xp_type` (optional, filter by type)
- `days` (optional, show last N days)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "transactions": [
      {
        "id": 9876,
        "xp_type": "task_complete_high",
        "amount": 165,
        "final_amount": 165,
        "reason": "Completed high-priority task",
        "multiplier": 1.1,
        "streak_bonus": true,
        "related_task_id": 456,
        "earned_at": "2025-12-01T14:30:00Z"
      },
      {
        "id": 9875,
        "xp_type": "ai_breakdown",
        "amount": 15,
        "final_amount": 16,
        "reason": "Used AI breakdown feature",
        "multiplier": 1.07,
        "streak_bonus": true,
        "earned_at": "2025-12-01T13:45:00Z"
      }
    ],
    "pagination": {
      "total": 347,
      "limit": 50,
      "offset": 0,
      "pages": 7
    },
    "summary": {
      "total_xp_this_month": 4800,
      "total_xp_this_week": 1200,
      "average_xp_per_day": 54
    }
  }
}
```

---

## 🔥 Streaks

### GET `/api/gamification/streak/status`
Get detailed streak information

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "daily_streak": 8,
    "weekly_streak": 2,
    "commitment_streak": 5,
    "best_ever": 42,
    "last_task_completed": "2025-12-01T14:30:00Z",
    "streak_maintained": true,
    "days_until_reset": 1,
    "grace_days": {
      "used_this_week": 1,
      "available_this_week": 1,
      "reset_date": "2025-12-02T00:00:00Z"
    },
    "is_paused": false,
    "pause_details": null,
    "multiplier": 1.1,
    "multiplier_info": "8-day streak = 1.1x XP multiplier",
    "next_milestone": {
      "streak_length": 14,
      "days_remaining": 6,
      "reward": "100 XP + 'Fortnight Focused' badge"
    },
    "history": [
      {
        "date": "2025-12-01",
        "tasks_completed": 3,
        "streak_maintained": true
      },
      {
        "date": "2025-11-30",
        "tasks_completed": 1,
        "streak_maintained": true
      }
    ]
  }
}
```

---

### POST `/api/gamification/streak/use-grace-day`
Use grace day to prevent streak break

**Request Body:**
```json
{
  "reason": "Sick day"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "grace_day_used": true,
    "grace_days_available": 0,
    "grace_days_available_next_reset": "2025-12-02T00:00:00Z",
    "streak_preserved": true,
    "current_streak": 8,
    "message": "Your 8-day streak is safe! Grace day used."
  }
}
```

---

### POST `/api/gamification/streak/pause`
Pause streak temporarily (for mental health)

**Request Body:**
```json
{
  "reason": "Mental health break",
  "pause_days": 3
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "streak_paused": true,
    "pause_until": "2025-12-04T00:00:00Z",
    "current_streak_preserved": 8,
    "resume_date": "2025-12-04T00:00:00Z",
    "message": "Your streak is paused. Take care of yourself! 💙"
  }
}
```

---

### POST `/api/gamification/streak/resume`
Resume paused streak

**Request Body:** (empty)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "streak_resumed": true,
    "current_streak": 8,
    "comeback_bonus_available": 50,
    "message": "Welcome back! Here's a +50 XP bonus 🎉"
  }
}
```

---

## 🏆 Badges & Achievements

### GET `/api/gamification/badges`
Get all badges (earned, locked, available)

**Query Parameters:**
- `filter` (optional): `earned`, `locked`, `all` (default: `all`)
- `rarity` (optional): `common`, `uncommon`, `rare`, `epic`, `legendary`
- `category` (optional): `consistency`, `achievement`, `complexity`, `special`, `community`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "earned_badges": [
      {
        "id": "week_warrior",
        "name": "Week Warrior",
        "icon": "🔥",
        "category": "consistency",
        "rarity": "uncommon",
        "description": "Maintain a 7-day streak",
        "xp_reward": 50,
        "earned_date": "2025-12-01T10:30:00Z",
        "display": true
      }
    ],
    "locked_badges": [
      {
        "id": "month_master",
        "name": "Month Master",
        "icon": "👑",
        "category": "consistency",
        "rarity": "rare",
        "description": "Maintain a 30-day streak",
        "requirement": "30-day streak",
        "progress": "8/30 days",
        "percentage_complete": 27,
        "eligible_to_unlock": false,
        "time_to_completion": "~22 days (if 1 task/day)"
      }
    ],
    "summary": {
      "total_earned": 12,
      "common_earned": 8,
      "uncommon_earned": 3,
      "rare_earned": 1,
      "epic_earned": 0,
      "legendary_earned": 0,
      "completion_percentage": 30
    }
  }
}
```

---

### GET `/api/gamification/badges/:badge_id`
Get detailed badge information

**Path Parameters:**
- `badge_id` (required): Badge ID

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "week_warrior",
    "name": "Week Warrior",
    "icon": "🔥",
    "category": "consistency",
    "rarity": "uncommon",
    "description": "Maintain a 7-day streak",
    "long_description": "You've maintained a 7-day consecutive task completion streak. This shows you're building a strong habit!",
    "xp_reward": 50,
    "unlock_method": "streak",
    "unlock_requirement": "7-day daily streak",
    "earned": true,
    "earned_date": "2025-12-01T10:30:00Z",
    "share_url": "https://tidytask.app/badge/share/abc123def456",
    "related_badges": [
      {
        "id": "month_master",
        "name": "Month Master",
        "icon": "👑",
        "next_step": true
      }
    ]
  }
}
```

---

### POST `/api/gamification/badges/:badge_id/toggle-display`
Toggle badge public visibility

**Request Body:**
```json
{
  "display": false
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "badge_id": "week_warrior",
    "display": false,
    "message": "Badge visibility updated"
  }
}
```

---

## 🎯 Challenges

### GET `/api/gamification/challenges`
Get all challenges (active, completed, available)

**Query Parameters:**
- `filter` (optional): `active`, `completed`, `skipped`, `all` (default: `active`)
- `type` (optional): `daily`, `weekly`, `monthly`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "active_challenges": [
      {
        "id": "daily_morning",
        "name": "Morning Victory",
        "type": "daily",
        "description": "Complete a task before noon",
        "icon": "🌅",
        "progress": 1,
        "target": 1,
        "status": "completed",
        "percentage": 100,
        "reward_xp": 10,
        "reward_badge": null,
        "expires_at": "2025-12-02T00:00:00Z",
        "time_remaining": "9 hours 30 minutes",
        "difficulty": "easy"
      },
      {
        "id": "daily_priority",
        "name": "Priority Focus",
        "type": "daily",
        "description": "Complete 1 high-priority task",
        "icon": "🎯",
        "progress": 0,
        "target": 1,
        "status": "active",
        "percentage": 0,
        "reward_xp": 20,
        "expires_at": "2025-12-02T00:00:00Z",
        "time_remaining": "9 hours 30 minutes",
        "difficulty": "medium"
      }
    ],
    "completed_challenges": [
      {
        "id": "weekly_momentum",
        "name": "Momentum Builder",
        "type": "weekly",
        "completed_date": "2025-12-01T10:30:00Z",
        "reward_xp": 150,
        "reward_badge": "momentum"
      }
    ],
    "upcoming_challenges": [
      {
        "id": "daily_quick_strike",
        "name": "Quick Strike",
        "type": "daily",
        "available_at": "2025-12-02T00:00:00Z"
      }
    ],
    "summary": {
      "active_daily": 2,
      "completed_today": 1,
      "total_xp_available": 30,
      "daily_skips_available": 1
    }
  }
}
```

---

### POST `/api/gamification/challenges/:challenge_id/complete`
Mark challenge as completed

**Request Body:**
```json
{
  "verified": true
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "challenge_id": "daily_morning",
    "completed_at": "2025-12-01T14:30:00Z",
    "xp_reward": 10,
    "badge_reward": null,
    "new_total_xp": 12625,
    "message": "🎉 Challenge Complete! +10 XP"
  }
}
```

---

### POST `/api/gamification/challenges/:challenge_id/skip`
Skip a daily/weekly challenge

**Request Body:**
```json
{
  "reason": "Too busy today"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "challenge_id": "daily_priority",
    "skipped": true,
    "skips_available": 0,
    "next_skip_available": "2025-12-02T00:00:00Z",
    "can_undo_skip": true,
    "message": "Challenge skipped. No pressure! Come back next time. 💙"
  }
}
```

---

### POST `/api/gamification/challenges/:challenge_id/undo-skip`
Undo a skipped challenge

**Request Body:** (empty)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "challenge_id": "daily_priority",
    "skip_undone": true,
    "skips_available": 1,
    "status": "active",
    "message": "Challenge restored!"
  }
}
```

---

## 🎨 Cosmetics

### GET `/api/gamification/cosmetics`
Get all cosmetics (unlocked, available, locked)

**Query Parameters:**
- `type` (optional): `theme_color`, `profile_frame`, `profile_title`, etc.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "unlocked_cosmetics": [
      {
        "id": "theme_blue",
        "type": "theme_color",
        "name": "Blue Theme",
        "color": "#3B82F6",
        "unlock_level": 5,
        "is_active": false
      },
      {
        "id": "theme_purple",
        "type": "theme_color",
        "name": "Purple Theme",
        "color": "#A855F7",
        "unlock_level": 10,
        "is_active": true
      }
    ],
    "locked_cosmetics": [
      {
        "id": "theme_green",
        "type": "theme_color",
        "name": "Green Theme",
        "color": "#22C55E",
        "unlock_level": 15,
        "current_level": 8,
        "levels_to_unlock": 7
      }
    ]
  }
}
```

---

### POST `/api/gamification/cosmetics/:cosmetic_id/set-active`
Activate a cosmetic

**Request Body:**
```json
{
  "type": "theme_color"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "cosmetic_id": "theme_purple",
    "is_active": true,
    "message": "Purple theme activated! 💜"
  }
}
```

---

## 📊 Analytics & Stats

### GET `/api/gamification/analytics`
Get comprehensive gamification analytics

**Query Parameters:**
- `days` (optional, default: 30): Number of days to analyze

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "lifetime": {
      "total_tasks_completed": 137,
      "total_xp_earned": 12625,
      "current_level": 8,
      "total_badges": 12,
      "best_streak": 42,
      "total_hours_invested": 234.5,
      "average_tasks_per_day": 2.3
    },
    "this_month": {
      "tasks_completed": 58,
      "xp_earned": 4800,
      "average_daily_tasks": 2.6,
      "days_active": 22,
      "streaks_maintained": 1
    },
    "this_week": {
      "tasks_completed": 14,
      "xp_earned": 1200,
      "average_daily_tasks": 2.0,
      "days_active": 7,
      "badges_earned": 1,
      "challenges_completed": 2
    },
    "trends": {
      "engagement": "increasing",
      "productivity": "stable",
      "consistency": "excellent",
      "burnout_risk": "low"
    },
    "activity_chart": [
      {
        "date": "2025-12-01",
        "tasks": 3,
        "xp": 300,
        "streak_active": true
      }
    ]
  }
}
```

---

### GET `/api/gamification/analytics/heatmap`
Get 52-week activity heatmap data

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "heatmap": [
      {
        "date": "2025-01-01",
        "day_of_week": "Wednesday",
        "week_number": 1,
        "tasks_completed": 2,
        "intensity": 0.5,
        "color_code": "light-blue"
      }
    ],
    "weeks": 52,
    "active_days": 267,
    "total_tasks": 612,
    "streaks_visible": [
      {
        "start": "2025-11-15",
        "length": 42,
        "end": "2025-12-01"
      }
    ]
  }
}
```

---

## 🏅 Leaderboard (Optional)

### GET `/api/gamification/leaderboard`
Get global/friend leaderboards

**Query Parameters:**
- `type` (optional): `global`, `friends` (default: `global`)
- `period` (optional): `weekly`, `monthly`, `alltime` (default: `weekly`)
- `limit` (optional, default: 100, max: 1000)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "leaderboard": [
      {
        "rank": 1,
        "user_id": 15,
        "username": "TaskMaster",
        "level": 42,
        "total_xp": 185000,
        "badges": 89,
        "current_streak": 127,
        "avatar_url": "https://..."
      },
      {
        "rank": 2,
        "user_id": 42,
        "username": "ProductivityKing",
        "level": 8,
        "total_xp": 12625,
        "badges": 12,
        "current_streak": 8,
        "avatar_url": "https://...",
        "is_current_user": true,
        "rank_change": "+5 from last week"
      }
    ],
    "period": "this_week",
    "total_users": 2547,
    "your_rank": 2,
    "your_rank_percentile": 99.9
  }
}
```

---

## 📱 Mobile/Notification Endpoints

### GET `/api/gamification/notifications`
Get gamification notifications

**Query Parameters:**
- `limit` (optional, default: 20)
- `read` (optional): filter by `read`, `unread`, `all`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": 1,
        "type": "level_up",
        "title": "Level Up!",
        "message": "You've reached Level 9",
        "icon": "🎉",
        "timestamp": "2025-12-01T14:30:00Z",
        "read": false,
        "action_url": "/profile"
      },
      {
        "id": 2,
        "type": "badge_earned",
        "title": "Badge Earned",
        "message": "You earned 'Week Warrior' badge",
        "icon": "🔥",
        "timestamp": "2025-12-01T10:30:00Z",
        "read": true,
        "action_url": "/badges"
      }
    ]
  }
}
```

---

## ⚙️ Settings & Preferences

### GET `/api/gamification/settings`
Get user's gamification settings

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "notifications": {
      "xp_earned": false,
      "level_up": true,
      "badge_earned": true,
      "streak_warning": true,
      "challenges": false
    },
    "features": {
      "leaderboard_visible": false,
      "enable_streak_pauses": true,
      "enable_grace_days": true,
      "badges_public": false
    },
    "display": {
      "xp_notifications": true,
      "progress_bars": true,
      "streak_calendar": true
    },
    "gameplay": {
      "difficulty_level": "normal",
      "challenge_frequency": "normal"
    },
    "accessibility": {
      "sound_enabled": false,
      "reduced_animations": false,
      "high_contrast": false
    }
  }
}
```

---

### PUT `/api/gamification/settings`
Update user's gamification settings

**Request Body:**
```json
{
  "notifications": {
    "xp_earned": false,
    "streak_warning": true
  },
  "features": {
    "leaderboard_visible": false
  },
  "gameplay": {
    "difficulty_level": "hard"
  }
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "settings_updated": true,
    "timestamp": "2025-12-01T14:30:00Z"
  }
}
```

---

## 🔧 Admin Endpoints (Requires Admin Role)

### POST `/api/gamification/admin/award-xp`
Award XP to any user (admin only)

**Request Body:**
```json
{
  "user_id": 42,
  "xp_amount": 500,
  "reason": "Exceptional performance"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user_id": 42,
    "xp_awarded": 500,
    "new_total_xp": 13125,
    "transaction_id": 9877
  }
}
```

---

### POST `/api/gamification/admin/unlock-badge`
Manually unlock badge for user (admin only)

**Request Body:**
```json
{
  "user_id": 42,
  "badge_id": "month_master",
  "reason": "Event reward"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user_id": 42,
    "badge_id": "month_master",
    "unlocked": true,
    "timestamp": "2025-12-01T14:30:00Z"
  }
}
```

---

## 🔄 Batch Operations

### POST `/api/gamification/batch/complete-tasks`
Award XP for multiple completed tasks (bulk operation)

**Request Body:**
```json
{
  "tasks": [
    {
      "task_id": 456,
      "priority": "high",
      "completed_on_time": true,
      "all_subtasks_done": true
    },
    {
      "task_id": 457,
      "priority": "medium",
      "completed_on_time": false,
      "all_subtasks_done": true
    }
  ]
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "processed": 2,
    "total_xp_awarded": 250,
    "new_total_xp": 12875,
    "level_up": false,
    "badges_earned": [],
    "challenges_progressed": [
      {
        "challenge_id": "daily_priority",
        "progress": 2,
        "target": 2,
        "completed": true
      }
    ]
  }
}
```

---

## 🚨 Error Responses

### Common Error Codes

**400 Bad Request:**
```json
{
  "success": false,
  "error": "Invalid request body",
  "code": "BAD_REQUEST",
  "details": {
    "field": "xp_type",
    "message": "Must be one of: task_complete_simple, task_complete_medium, ..."
  }
}
```

**401 Unauthorized:**
```json
{
  "success": false,
  "error": "Authentication required",
  "code": "UNAUTHORIZED"
}
```

**403 Forbidden:**
```json
{
  "success": false,
  "error": "Insufficient permissions",
  "code": "FORBIDDEN",
  "required_role": "admin"
}
```

**404 Not Found:**
```json
{
  "success": false,
  "error": "Badge not found",
  "code": "NOT_FOUND",
  "resource_type": "badge",
  "resource_id": "invalid_badge_id"
}
```

**429 Too Many Requests:**
```json
{
  "success": false,
  "error": "Rate limit exceeded",
  "code": "RATE_LIMITED",
  "retry_after": 60
}
```

**500 Internal Server Error:**
```json
{
  "success": false,
  "error": "Internal server error",
  "code": "INTERNAL_ERROR",
  "request_id": "req_abc123def456"
}
```

---

## 📋 Implementation Checklist

### Phase 1: Core Endpoints (Week 1-2)
- [ ] GET `/api/gamification/status` - User status
- [ ] POST `/api/gamification/xp/award` - Award XP
- [ ] GET `/api/gamification/streak/status` - Streak info
- [ ] GET `/api/gamification/badges` - Badge list
- [ ] GET `/api/gamification/challenges` - Challenge list

### Phase 2: Advanced Features (Week 3-4)
- [ ] POST `/api/gamification/level/up` - Level up logic
- [ ] POST `/api/gamification/streak/use-grace-day` - Grace days
- [ ] POST `/api/gamification/challenges/:id/complete` - Challenge completion
- [ ] GET `/api/gamification/cosmetics` - Cosmetics
- [ ] POST `/api/gamification/cosmetics/:id/set-active` - Activate cosmetics

### Phase 3: Analytics & Polish (Week 5-6)
- [ ] GET `/api/gamification/analytics` - Analytics dashboard
- [ ] GET `/api/gamification/analytics/heatmap` - Activity heatmap
- [ ] GET `/api/gamification/leaderboard` - Leaderboards
- [ ] GET `/api/gamification/settings` - User settings
- [ ] PUT `/api/gamification/settings` - Update settings

### Phase 4: Admin & Batch (Week 7-8)
- [ ] POST `/api/gamification/admin/*` - Admin endpoints
- [ ] POST `/api/gamification/batch/*` - Batch operations

---

## 🧪 Testing Checklist

### Unit Tests
- [ ] XP calculation with multipliers
- [ ] Level progression math
- [ ] Streak counter logic
- [ ] Badge eligibility checking
- [ ] Challenge progress tracking

### Integration Tests
- [ ] Task completion → XP award → Level up
- [ ] Multiple XP awards → Multiplier application
- [ ] Streak break → Comeback bonus
- [ ] Badge unlock → Notification
- [ ] Challenge completion → Reward

### End-to-End Tests
- [ ] Complete new user onboarding
- [ ] Simulate 30-day user journey
- [ ] Leaderboard ranking accuracy
- [ ] Analytics report generation

---

## 📚 References

**API Versioning:** v1  
**Documentation Version:** 1.0  
**Last Updated:** December 1, 2025  
**Maintainer:** AI Assistant

---

**Status:** Ready for Backend Implementation
