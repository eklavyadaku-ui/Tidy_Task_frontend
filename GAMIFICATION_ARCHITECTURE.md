# Gamification Component Architecture

## Component Hierarchy

```
DashboardPage (Wrapped with GamificationProvider)
├── GamificationProvider (Context wrapper)
│   ├── GamificationContext (State management)
│   │   ├── status (user level, XP, streak, badges, challenges)
│   │   ├── loading (API call status)
│   │   ├── error (error state)
│   │   └── methods (refreshStatus, awardXP, completeChallenge)
│   │
│   └── DashboardPage Components
│       ├── Sidebar
│       │   ├── User Profile
│       │   ├── Stats Widget (existing)
│       │   └── ⭐ LevelProgress (NEW)
│       │       ├── Level badge (animated)
│       │       ├── XP progress bar
│       │       ├── Streak display
│       │       └── Loading skeleton
│       │
│       ├── Main Content
│       │   ├── Task List
│       │   ├── Create Task Form
│       │   ├── ⭐ XPNotification Container
│       │   │   └── Floating notifications (multiple)
│       │   │
│       │   └── Gamification Widgets
│       │       ├── ⭐ ChallengeWidget
│       │       │   ├── Challenge 1
│       │       │   │   ├── Title & description
│       │       │   │   ├── Progress bar
│       │       │   │   ├── XP badge
│       │       │   │   └── Claim button
│       │       │   ├── Challenge 2
│       │       │   └── Challenge 3
│       │       │
│       │       └── ⭐ BadgeShowcase
│       │           ├── Badge 1 (Legendary)
│       │           ├── Badge 2 (Epic)
│       │           ├── Badge 3 (Rare)
│       │           ├── Badge 4 (Uncommon)
│       │           ├── Badge 5 (Common)
│       │           └── +X more indicator
│       │
│       └── Accessibility Panel (existing)
```

⭐ = New Gamification Component

## Data Flow

### 1. Component Initialization
```
App Loads
  ↓
DashboardPage renders
  ↓
GamificationProvider wraps children
  ↓
GamificationContext initializes
  ↓
useGamification hook called in each component
  ↓
refreshStatus() fetches data
  ↓
Returns mock data if API fails
  ↓
Components render with data
```

### 2. When Task is Completed
```
User clicks task checkbox
  ↓
toggleTask() called in DashboardPage
  ↓
API call to update task
  ↓
If completion:
  - Calculate XP (50/30/10 based on priority)
  - Create XPNotificationData object
  - Add to xpNotifications state array
  ↓
XPNotification renders with animation
  ↓
Auto-removes after 3 seconds
  ↓
(Optional backend triggers):
  - Award XP to user profile
  - Update level/streaks
  - Check badge conditions
  - Update challenge progress
```

### 3. Auto-Refresh Cycle
```
Every 60 seconds:
  ↓
refreshStatus() called
  ↓
API call to /api/gamification/status
  ↓
If fails, use mockGamificationData
  ↓
Update context state
  ↓
All components using useGamification() re-render
  ↓
Display updated level/badges/challenges
```

## State Management

### GamificationContext Structure
```typescript
interface GamificationStatus {
  level: number                           // Current level (1-100+)
  total_xp: number                        // Cumulative XP earned
  current_xp: number                      // XP in current level
  xp_to_next_level: number                // XP needed to level up
  percentage_to_level: number             // % progress (0-100)
  daily_streak: number                    // Current streak days
  best_streak: number                     // Best streak ever
  recent_badges: Badge[]                  // Recently earned badges (5 max)
  active_challenges: Challenge[]          // Current active challenges
}

interface Badge {
  id: number
  name: string
  description: string
  icon: string
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
  earned_at: string (ISO date)
}

interface Challenge {
  id: number
  title: string
  description: string
  type: 'daily' | 'weekly' | 'achievement'
  target: number                          // Goal to reach
  current_progress: number                // Current progress
  xp_reward: number                       // XP for completing
  rarity: 'common' | 'uncommon' | 'rare' | 'epic'
  ends_at: string (ISO date)
}
```

## Component Props & Methods

### LevelProgress
```typescript
Props: None (uses context)
Context: useGamification() → status, loading
Renders:
  - Level badge (circular, animated)
  - XP progress bar
  - Streak display (if > 0)
  - Loading skeleton
```

### XPNotification
```typescript
Props: {
  amount: number              // XP earned (e.g., 50)
  reason: string             // Why XP awarded (e.g., "high priority task")
  onComplete?: () => void    // Optional callback on completion
}
Animation: Float up 80px over 2.5 seconds, then fade
Duration: 3 seconds total (visible 2.5s + fade 0.5s)
```

### ChallengeWidget
```typescript
Props: None (uses context)
Context: useGamification() → status, completeChallenge, loading
Renders:
  - Up to 3 active challenges
  - Each shows:
    - Title & description
    - Progress bar (0-100%)
    - XP reward badge
    - Claim button (if progress >= target)
  - Staggered entrance animations
```

### BadgeShowcase
```typescript
Props: None (uses context)
Context: useGamification() → status, loading
Renders:
  - Grid of recent badges (max 5)
  - Each badge:
    - Circular container
    - Icon/emoji
    - Rarity-based border color
    - Hover scale animation
    - Tooltip (title attribute)
  - "+X more badges" indicator if > 5
```

### GamificationContext (Hook)
```typescript
export const useGamification = () => {
  return {
    status: GamificationStatus | null
    loading: boolean
    error: string | null
    refreshStatus: () => Promise<void>
    awardXP: (xp_type: string, amount: number, task_id?: number) => Promise<any>
    completeChallenge: (challenge_id: string) => Promise<any>
  }
}
```

## API Endpoints Used

### Current (Mock Data)
```
GET /api/gamification/status → Returns mock GamificationStatus
```

### When Backend Implemented
```
GET    /api/gamification/status                    → Get user status
POST   /api/gamification/xp/award                  → Award XP
POST   /api/gamification/challenges/{id}/complete  → Claim challenge
GET    /api/gamification/badges                    → List badges
GET    /api/gamification/leaderboard               → Get leaderboard
```

See `API_ENDPOINTS_GAMIFICATION.md` for full API specification.

## Error Handling

### Network Error Scenarios
```
API Call Fails
  ↓
Context catches error
  ↓
Logs error to console (no alert)
  ↓
Falls back to mockGamificationData
  ↓
Components render with mock data
  ↓
User sees something (never blank)
```

### Component Error Scenarios
```
Loading State:
  - LevelProgress shows skeleton loader
  - ChallengeWidget returns null (hidden)
  - BadgeShowcase returns null (hidden)

No Data State:
  - LevelProgress falls back to default values
  - ChallengeWidget shows "No challenges"
  - BadgeShowcase shows "No badges earned"
```

## Performance Optimizations

1. **Context API** - Single source of truth, minimizes re-renders
2. **60-second throttling** - API calls limited to once per minute
3. **Component Memoization** - React.memo on some components (optional future)
4. **Lazy Loading** - ChallengeWidget/BadgeShowcase only render if data exists
5. **Animation Optimization** - Framer Motion uses GPU acceleration
6. **Mock Data Fallback** - No loading screen if API fails

## Browser Support

- ✅ Chrome/Edge (v90+)
- ✅ Firefox (v88+)
- ✅ Safari (v14+)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## Testing Suggestions

1. **Visual Testing**
   - Check animations on different browsers
   - Test responsive design (mobile/tablet/desktop)
   - Verify color accuracy on dark/light mode

2. **Functional Testing**
   - Complete a task → Check XP notification
   - Check level progress updates
   - Verify challenge progress tracking
   - Inspect badge display

3. **Error Testing**
   - Disconnect network → Should fall back to mock data
   - Check console for errors
   - Verify no crashes on edge cases

4. **Performance Testing**
   - Monitor network requests (60s interval)
   - Check CPU/memory usage
   - Verify smooth animations at 60fps

---

**Architecture Status:** ✅ Complete and Integrated
