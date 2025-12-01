# TidyTask Gamification Implementation Guide
## Step-by-Step Backend & Frontend Integration

---

## 📚 Quick Start Overview

This guide provides code examples for implementing the gamification system. The system is designed to integrate seamlessly with your existing task management infrastructure.

**Architecture:**
- Database: PostgreSQL (new gamification tables)
- Backend: Flask/Python (new endpoints)
- Frontend: React/TypeScript (new components)
- State Management: React Context API

**Timeline:** 4-8 weeks in phases

---

## Phase 1: Database Setup (Week 1)

### Step 1: Run Database Migration

```bash
# In your PostgreSQL client or via Python script:
psql -U postgres -d tidytask < backend/gamification_schema.sql
```

### Step 2: Verify Tables Created

```sql
-- Run this query to verify
SELECT tablename FROM pg_tables WHERE schemaname='public';

-- Expected new tables:
-- - user_gamification
-- - user_badges
-- - user_challenges
-- - xp_transactions
-- - streak_history
-- - user_cosmetics
-- - daily_metrics
-- - gamification_settings
```

### Step 3: Seed Initial Data

```python
# backend/seeds/gamification_seed.py
import psycopg2
from datetime import datetime

def seed_gamification_data(conn):
    """Insert initial gamification reference data"""
    cursor = conn.cursor()
    
    # Verify level_definitions inserted
    cursor.execute("SELECT COUNT(*) FROM level_definitions")
    if cursor.fetchone()[0] == 0:
        print("ERROR: Level definitions not found. Check schema import.")
        return False
    
    # Verify badge_definitions inserted
    cursor.execute("SELECT COUNT(*) FROM badge_definitions")
    if cursor.fetchone()[0] == 0:
        print("ERROR: Badge definitions not found. Check schema import.")
        return False
    
    print("✅ All gamification data seeded successfully")
    conn.commit()
    return True

if __name__ == "__main__":
    conn = psycopg2.connect(
        dbname="tidytask",
        user="postgres",
        password="your_password",
        host="localhost"
    )
    seed_gamification_data(conn)
    conn.close()
```

---

## Phase 2: Backend Implementation (Week 2-3)

### Step 1: Create Gamification Service Module

```python
# backend/services/gamification_service.py
from datetime import datetime, timedelta
import json
import psycopg2
from psycopg2.extras import RealDictCursor
from decimal import Decimal

class GamificationService:
    """Handles all gamification logic"""
    
    def __init__(self, db_connection):
        self.db = db_connection
    
    # ============ XP SYSTEM ============
    
    def calculate_xp_for_task(self, priority, completed_on_time=False, 
                              all_subtasks_done=False, bonus_type=None):
        """
        Calculate XP for task completion
        
        Args:
            priority: 'high', 'medium', or 'low'
            completed_on_time: Boolean, task completed by due date
            all_subtasks_done: Boolean, all subtasks completed
            bonus_type: Optional bonus ('speed', 'comeback', etc)
        
        Returns:
            XP amount (integer)
        """
        base_xp = {
            'high': 150,
            'medium': 100,
            'low': 50
        }
        
        xp = base_xp.get(priority, 50)
        
        # Add bonuses
        if completed_on_time:
            xp += 20
        if all_subtasks_done:
            xp += 50
        
        return xp
    
    def award_xp(self, user_id, xp_amount, xp_type, task_id=None, 
                 multiplier=1.0, reason=""):
        """
        Award XP to user and handle level ups
        
        Args:
            user_id: User ID
            xp_amount: Base XP amount
            xp_type: Type of XP (task_complete_high, badge_earn, etc)
            task_id: Related task ID (optional)
            multiplier: XP multiplier (streak bonus)
            reason: Description of why XP awarded
        
        Returns:
            {
                'xp_awarded': final_amount,
                'new_total_xp': total,
                'level_up': boolean,
                'new_level': level if level_up
            }
        """
        # Apply multiplier
        final_xp = int(xp_amount * multiplier)
        
        cursor = self.db.cursor(cursor_factory=RealDictCursor)
        
        try:
            # Log transaction
            cursor.execute("""
                INSERT INTO xp_transactions 
                (user_id, xp_amount, xp_type, related_task_id, 
                 multiplier_applied, reason, created_at)
                VALUES (%s, %s, %s, %s, %s, %s, NOW())
                RETURNING id;
            """, (user_id, final_xp, xp_type, task_id, multiplier, reason))
            
            transaction_id = cursor.fetchone()['id']
            
            # Update user total XP
            cursor.execute("""
                UPDATE user_gamification
                SET total_xp = total_xp + %s,
                    current_xp = current_xp + %s,
                    updated_at = NOW()
                WHERE user_id = %s
                RETURNING total_xp, current_xp, level;
            """, (final_xp, final_xp, user_id))
            
            result = cursor.fetchone()
            new_total_xp = result['total_xp']
            new_current_xp = result['current_xp']
            current_level = result['level']
            
            # Check for level up
            level_up_result = self.check_and_apply_levelup(user_id, new_current_xp, current_level)
            
            self.db.commit()
            
            return {
                'xp_awarded': final_xp,
                'new_total_xp': new_total_xp,
                'level_up': level_up_result['level_up'],
                'new_level': level_up_result['new_level'],
                'transaction_id': transaction_id
            }
        
        except Exception as e:
            self.db.rollback()
            raise Exception(f"Error awarding XP: {str(e)}")
        
        finally:
            cursor.close()
    
    def check_and_apply_levelup(self, user_id, current_xp, current_level):
        """
        Check if user reached next level and apply levelup
        Returns: {'level_up': bool, 'new_level': int}
        """
        cursor = self.db.cursor(cursor_factory=RealDictCursor)
        
        try:
            # Get next level requirement
            cursor.execute("""
                SELECT xp_for_this_level FROM level_definitions
                WHERE level = %s;
            """, (current_level + 1,))
            
            next_level_req = cursor.fetchone()
            if not next_level_req:
                return {'level_up': False, 'new_level': current_level}
            
            xp_needed = next_level_req['xp_for_this_level']
            
            if current_xp >= xp_needed:
                # Level up!
                new_level = current_level + 1
                overflow_xp = current_xp - xp_needed
                
                cursor.execute("""
                    UPDATE user_gamification
                    SET level = %s, current_xp = %s, updated_at = NOW()
                    WHERE user_id = %s;
                """, (new_level, overflow_xp, user_id))
                
                # Award level-up bonus XP
                self.award_xp(user_id, 50, 'level_up_bonus', 
                            reason=f"Reached level {new_level}")
                
                self.db.commit()
                return {'level_up': True, 'new_level': new_level}
            
            return {'level_up': False, 'new_level': current_level}
        
        finally:
            cursor.close()
    
    # ============ STREAK SYSTEM ============
    
    def update_streak(self, user_id, task_completed_today=True):
        """
        Update user's daily streak
        
        Returns: {
            'daily_streak': current,
            'streak_multiplier': multiplier,
            'broke_streak': boolean
        }
        """
        cursor = self.db.cursor(cursor_factory=RealDictCursor)
        
        try:
            # Get current streak info
            cursor.execute("""
                SELECT daily_streak, last_task_date, 
                       grace_days_used_this_week, streak_paused_until
                FROM user_gamification
                WHERE user_id = %s;
            """, (user_id,))
            
            streak_info = cursor.fetchone()
            if not streak_info:
                return {'error': 'User not found'}
            
            current_streak = streak_info['daily_streak']
            last_task_date = streak_info['last_task_date']
            grace_used = streak_info['grace_days_used_this_week']
            paused_until = streak_info['streak_paused_until']
            
            today = datetime.now().date()
            
            # Check if paused
            if paused_until and today <= paused_until:
                return {
                    'daily_streak': current_streak,
                    'streak_paused': True,
                    'paused_until': str(paused_until)
                }
            
            if task_completed_today:
                # Check if streak should continue
                if last_task_date is None:
                    # First task
                    new_streak = 1
                elif last_task_date == today:
                    # Already counted today
                    new_streak = current_streak
                elif last_task_date == today - timedelta(days=1):
                    # Streak continues
                    new_streak = current_streak + 1
                elif (today - last_task_date).days <= 2 and grace_used > 0:
                    # Use grace day
                    new_streak = current_streak + 1
                    grace_used -= 1
                else:
                    # Streak broken
                    new_streak = 1
                
                # Update database
                cursor.execute("""
                    UPDATE user_gamification
                    SET daily_streak = %s,
                        last_task_date = %s,
                        grace_days_used_this_week = %s,
                        updated_at = NOW()
                    WHERE user_id = %s;
                """, (new_streak, today, grace_used, user_id))
                
                # Update best streak
                if new_streak > streak_info.get('best_streak_ever', 0):
                    cursor.execute("""
                        UPDATE user_gamification
                        SET best_streak_ever = %s
                        WHERE user_id = %s;
                    """, (new_streak, user_id))
                
                # Calculate multiplier (1.0 base, +0.1 per 7 days, max 2.0)
                multiplier = min(1.0 + (new_streak // 7) * 0.1, 2.0)
                
                self.db.commit()
                
                return {
                    'daily_streak': new_streak,
                    'streak_multiplier': multiplier,
                    'broke_streak': False,
                    'milestone': self._get_next_milestone(new_streak)
                }
            
            return {
                'daily_streak': current_streak,
                'streak_multiplier': 1.0 + (current_streak // 7) * 0.1,
                'broke_streak': False
            }
        
        finally:
            cursor.close()
    
    def _get_next_milestone(self, current_streak):
        """Get next streak milestone"""
        milestones = [3, 7, 14, 30, 90, 365]
        for milestone in milestones:
            if current_streak < milestone:
                return {
                    'milestone': milestone,
                    'days_remaining': milestone - current_streak,
                    'reward': self._get_streak_reward(milestone)
                }
        return None
    
    def _get_streak_reward(self, days):
        """Get reward for streak milestone"""
        rewards = {
            3: {'xp': 25, 'name': 'Week Warrior'},
            7: {'xp': 50, 'badge': 'week_warrior'},
            14: {'xp': 100, 'badge': 'fortnight_focused'},
            30: {'xp': 250, 'badge': 'month_master'},
            90: {'xp': 500, 'badge': 'season_star'},
            365: {'xp': 1000, 'badge': 'year_champion'}
        }
        return rewards.get(days, {})
    
    # ============ BADGE SYSTEM ============
    
    def check_and_award_badges(self, user_id):
        """
        Check all badge eligibility and award earned badges
        Returns list of newly earned badges
        """
        cursor = self.db.cursor(cursor_factory=RealDictCursor)
        awarded_badges = []
        
        try:
            # Get all badge definitions
            cursor.execute("SELECT badge_id FROM badge_definitions;")
            badges = cursor.fetchall()
            
            for badge_row in badges:
                badge_id = badge_row['badge_id']
                
                # Check if already earned
                cursor.execute("""
                    SELECT id FROM user_badges
                    WHERE user_id = %s AND badge_id = %s;
                """, (user_id, badge_id))
                
                if cursor.fetchone():
                    continue  # Already earned
                
                # Check eligibility
                if self._check_badge_eligibility(user_id, badge_id):
                    self.award_badge(user_id, badge_id)
                    awarded_badges.append(badge_id)
            
            return awarded_badges
        
        finally:
            cursor.close()
    
    def _check_badge_eligibility(self, user_id, badge_id):
        """Check if user is eligible for badge"""
        cursor = self.db.cursor(cursor_factory=RealDictCursor)
        
        try:
            # Get badge definition
            cursor.execute("""
                SELECT unlock_method, unlock_requirement FROM badge_definitions
                WHERE badge_id = %s;
            """, (badge_id,))
            
            badge = cursor.fetchone()
            if not badge:
                return False
            
            requirement = json.loads(badge['unlock_requirement'])
            method = badge['unlock_method']
            
            # Check based on method
            if method == 'task_count':
                cursor.execute("""
                    SELECT COUNT(*) as count FROM tasks
                    WHERE user_id = %s AND completed = true;
                """, (user_id,))
                count = cursor.fetchone()['count']
                return count >= requirement.get('tasks_completed', 0)
            
            elif method == 'streak':
                cursor.execute("""
                    SELECT daily_streak FROM user_gamification
                    WHERE user_id = %s;
                """, (user_id,))
                streak = cursor.fetchone()['daily_streak']
                return streak >= requirement.get('daily_streak', 0)
            
            elif method == 'level':
                cursor.execute("""
                    SELECT level FROM user_gamification
                    WHERE user_id = %s;
                """, (user_id,))
                level = cursor.fetchone()['level']
                return level >= requirement.get('level', 0)
            
            return False
        
        finally:
            cursor.close()
    
    def award_badge(self, user_id, badge_id):
        """Award badge to user"""
        cursor = self.db.cursor(cursor_factory=RealDictCursor)
        
        try:
            # Get badge info
            cursor.execute("""
                SELECT badge_name, badge_icon, xp_reward FROM badge_definitions
                WHERE badge_id = %s;
            """, (badge_id,))
            
            badge_info = cursor.fetchone()
            
            # Insert badge
            cursor.execute("""
                INSERT INTO user_badges
                (user_id, badge_id, badge_name, badge_category, rarity, earned_date)
                SELECT %s, %s, %s, category, rarity, NOW()
                FROM badge_definitions
                WHERE badge_id = %s;
            """, (user_id, badge_id, badge_info['badge_name'], badge_id))
            
            # Award XP
            if badge_info['xp_reward']:
                self.award_xp(user_id, badge_info['xp_reward'], 
                            'badge_earn', reason=f"Earned badge: {badge_info['badge_name']}")
            
            self.db.commit()
            return True
        
        except Exception as e:
            self.db.rollback()
            raise Exception(f"Error awarding badge: {str(e)}")
        
        finally:
            cursor.close()
    
    # ============ CHALLENGE SYSTEM ============
    
    def get_daily_challenges(self, user_id):
        """Get user's daily challenges for today"""
        cursor = self.db.cursor(cursor_factory=RealDictCursor)
        
        try:
            today = datetime.now().date()
            
            cursor.execute("""
                SELECT uc.*, cd.description, cd.difficulty, cd.icon_emoji
                FROM user_challenges uc
                JOIN challenge_definitions cd ON uc.challenge_id = cd.challenge_id
                WHERE uc.user_id = %s 
                  AND uc.challenge_type = 'daily'
                  AND uc.started_date = %s
                ORDER BY uc.status DESC;
            """, (user_id, today))
            
            return cursor.fetchall()
        
        finally:
            cursor.close()
    
    def complete_challenge(self, user_id, challenge_id):
        """Mark challenge as completed"""
        cursor = self.db.cursor(cursor_factory=RealDictCursor)
        
        try:
            # Get challenge info
            cursor.execute("""
                SELECT xp_reward, badge_reward FROM challenge_definitions
                WHERE challenge_id = %s;
            """, (challenge_id,))
            
            challenge = cursor.fetchone()
            
            # Update challenge status
            cursor.execute("""
                UPDATE user_challenges
                SET status = 'completed', completed_date = NOW()
                WHERE user_id = %s AND challenge_id = %s;
            """, (user_id, challenge_id))
            
            # Award XP
            if challenge['xp_reward']:
                self.award_xp(user_id, challenge['xp_reward'], 
                            'challenge_complete', reason=f"Completed challenge: {challenge_id}")
            
            # Award badge if applicable
            if challenge['badge_reward']:
                self.award_badge(user_id, challenge['badge_reward'])
            
            self.db.commit()
            
            return {'success': True, 'xp_awarded': challenge['xp_reward']}
        
        except Exception as e:
            self.db.rollback()
            raise Exception(f"Error completing challenge: {str(e)}")
        
        finally:
            cursor.close()

# ============ END CLASS ============

def initialize_gamification_service(db_connection):
    """Initialize and return gamification service"""
    return GamificationService(db_connection)
```

### Step 2: Create Flask API Routes

```python
# backend/routes/gamification_routes.py
from flask import Blueprint, request, jsonify
from functools import wraps
from services.gamification_service import initialize_gamification_service
import psycopg2
from psycopg2.extras import RealDictCursor

gamification_bp = Blueprint('gamification', __name__, url_prefix='/api/gamification')

def get_db_connection():
    """Get database connection (reuse from your existing setup)"""
    # Your existing DB connection logic
    pass

def require_auth(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'error': 'No token provided'}), 401
        # Verify token (use your existing auth logic)
        user_id = verify_jwt_token(token)
        if not user_id:
            return jsonify({'error': 'Invalid token'}), 401
        return f(user_id, *args, **kwargs)
    return decorated_function

# ============ STATUS ENDPOINT ============

@gamification_bp.route('/status', methods=['GET'])
@require_auth
def get_gamification_status(user_id):
    """GET /api/gamification/status"""
    try:
        db = get_db_connection()
        service = initialize_gamification_service(db)
        
        cursor = db.cursor(cursor_factory=RealDictCursor)
        
        # Get user gamification data
        cursor.execute("""
            SELECT ug.*, ld.xp_for_this_level
            FROM user_gamification ug
            LEFT JOIN level_definitions ld ON ug.level = ld.level
            WHERE ug.user_id = %s;
        """, (user_id,))
        
        gamif_data = cursor.fetchone()
        
        if not gamif_data:
            return jsonify({'error': 'Gamification data not found'}), 404
        
        # Get recent badges
        cursor.execute("""
            SELECT badge_id, badge_name, badge_icon, rarity, earned_date
            FROM user_badges
            WHERE user_id = %s
            ORDER BY earned_date DESC
            LIMIT 3;
        """, (user_id,))
        
        recent_badges = cursor.fetchall()
        
        # Get active challenges
        cursor.execute("""
            SELECT id, challenge_name, challenge_type, progress_current,
                   progress_target, status, xp_reward, expires_date
            FROM user_challenges
            WHERE user_id = %s AND status = 'active'
            LIMIT 5;
        """, (user_id,))
        
        challenges = cursor.fetchall()
        
        cursor.close()
        
        response = {
            'success': True,
            'data': {
                'level': gamif_data['level'],
                'total_xp': gamif_data['total_xp'],
                'current_xp': gamif_data['current_xp'],
                'xp_to_next_level': gamif_data['xp_for_this_level'],
                'percentage_to_level': int((gamif_data['current_xp'] / gamif_data['xp_for_this_level']) * 100) if gamif_data['xp_for_this_level'] else 0,
                'daily_streak': gamif_data['daily_streak'],
                'best_streak': gamif_data['best_streak_ever'],
                'recent_badges': recent_badges,
                'active_challenges': challenges
            }
        }
        
        return jsonify(response), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    
    finally:
        if 'db' in locals():
            db.close()

# ============ XP ENDPOINT ============

@gamification_bp.route('/xp/award', methods=['POST'])
@require_auth
def award_xp(user_id):
    """POST /api/gamification/xp/award"""
    try:
        data = request.get_json()
        
        # Validate input
        if not all(k in data for k in ['xp_type', 'amount']):
            return jsonify({'error': 'Missing required fields'}), 400
        
        db = get_db_connection()
        service = initialize_gamification_service(db)
        
        result = service.award_xp(
            user_id=user_id,
            xp_amount=data['amount'],
            xp_type=data['xp_type'],
            task_id=data.get('related_task_id'),
            multiplier=data.get('multiplier', 1.0),
            reason=data.get('reason', '')
        )
        
        # Check and award badges
        new_badges = service.check_and_award_badges(user_id)
        result['new_badges'] = new_badges
        
        return jsonify({'success': True, 'data': result}), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    
    finally:
        if 'db' in locals():
            db.close()

# ============ STREAK ENDPOINT ============

@gamification_bp.route('/streak/status', methods=['GET'])
@require_auth
def get_streak_status(user_id):
    """GET /api/gamification/streak/status"""
    try:
        db = get_db_connection()
        service = initialize_gamification_service(db)
        
        cursor = db.cursor(cursor_factory=RealDictCursor)
        cursor.execute("""
            SELECT daily_streak, weekly_streak, commitment_streak,
                   best_streak_ever, last_task_date, grace_days_used_this_week,
                   streak_paused, streak_paused_until
            FROM user_gamification
            WHERE user_id = %s;
        """, (user_id,))
        
        streak_data = cursor.fetchone()
        cursor.close()
        
        if not streak_data:
            return jsonify({'error': 'User not found'}), 404
        
        multiplier = min(1.0 + (streak_data['daily_streak'] // 7) * 0.1, 2.0)
        
        response = {
            'success': True,
            'data': {
                'daily_streak': streak_data['daily_streak'],
                'best_ever': streak_data['best_streak_ever'],
                'grace_days_used': streak_data['grace_days_used_this_week'],
                'multiplier': multiplier,
                'is_paused': streak_data['streak_paused'],
                'last_task_date': str(streak_data['last_task_date']) if streak_data['last_task_date'] else None
            }
        }
        
        return jsonify(response), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    
    finally:
        if 'db' in locals():
            db.close()

# ============ CHALLENGES ENDPOINT ============

@gamification_bp.route('/challenges', methods=['GET'])
@require_auth
def get_challenges(user_id):
    """GET /api/gamification/challenges"""
    try:
        db = get_db_connection()
        cursor = db.cursor(cursor_factory=RealDictCursor)
        
        cursor.execute("""
            SELECT uc.*, cd.description, cd.difficulty, cd.icon_emoji
            FROM user_challenges uc
            JOIN challenge_definitions cd ON uc.challenge_id = cd.challenge_id
            WHERE uc.user_id = %s
            ORDER BY uc.status ASC, uc.expires_date ASC;
        """, (user_id,))
        
        challenges = cursor.fetchall()
        cursor.close()
        
        response = {
            'success': True,
            'data': {
                'challenges': challenges,
                'summary': {
                    'active': len([c for c in challenges if c['status'] == 'active']),
                    'completed': len([c for c in challenges if c['status'] == 'completed'])
                }
            }
        }
        
        return jsonify(response), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    
    finally:
        if 'db' in locals():
            db.close()

@gamification_bp.route('/challenges/<challenge_id>/complete', methods=['POST'])
@require_auth
def complete_challenge(user_id, challenge_id):
    """POST /api/gamification/challenges/<id>/complete"""
    try:
        db = get_db_connection()
        service = initialize_gamification_service(db)
        
        result = service.complete_challenge(user_id, challenge_id)
        
        return jsonify({'success': True, 'data': result}), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    
    finally:
        if 'db' in locals():
            db.close()

# Register blueprint in your main Flask app
# app.register_blueprint(gamification_bp)
```

---

## Phase 3: Frontend Implementation (Week 4-5)

### Step 1: Create Gamification Context

```typescript
// src/contexts/GamificationContext.tsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

interface GamificationStatus {
  level: number;
  total_xp: number;
  current_xp: number;
  xp_to_next_level: number;
  percentage_to_level: number;
  daily_streak: number;
  best_streak: number;
  recent_badges: any[];
  active_challenges: any[];
}

interface GamificationContextType {
  status: GamificationStatus | null;
  loading: boolean;
  error: string | null;
  refreshStatus: () => Promise<void>;
  awardXP: (xp_type: string, amount: number, task_id?: number) => Promise<any>;
  completeChallenge: (challenge_id: string) => Promise<any>;
}

const GamificationContext = createContext<GamificationContextType | undefined>(undefined);

export const GamificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, setStatus] = useState<GamificationStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshStatus = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/gamification/status');
      setStatus(response.data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load gamification status');
      console.error('Gamification error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStatus();
    // Refresh every 30 seconds
    const interval = setInterval(refreshStatus, 30000);
    return () => clearInterval(interval);
  }, [refreshStatus]);

  const awardXP = async (xp_type: string, amount: number, task_id?: number) => {
    try {
      const response = await api.post('/gamification/xp/award', {
        xp_type,
        amount,
        related_task_id: task_id
      });
      await refreshStatus();
      return response.data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const completeChallenge = async (challenge_id: string) => {
    try {
      const response = await api.post(`/gamification/challenges/${challenge_id}/complete`, {});
      await refreshStatus();
      return response.data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  return (
    <GamificationContext.Provider
      value={{
        status,
        loading,
        error,
        refreshStatus,
        awardXP,
        completeChallenge
      }}
    >
      {children}
    </GamificationContext.Provider>
  );
};

export const useGamification = () => {
  const context = useContext(GamificationContext);
  if (!context) {
    throw new Error('useGamification must be used within GamificationProvider');
  }
  return context;
};
```

### Step 2: Create XP Notification Component

```typescript
// src/components/XPNotification.tsx
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface XPNotificationProps {
  amount: number;
  reason: string;
  onComplete?: () => void;
}

export const XPNotification: React.FC<XPNotificationProps> = ({ 
  amount, 
  reason,
  onComplete 
}) => {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(false);
      onComplete?.();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 0, opacity: 1 }}
          animate={{ y: -60, opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 2.5 }}
          className="fixed top-20 right-6 z-50 pointer-events-none"
        >
          <div className="bg-gradient-to-r from-yellow-400 to-orange-400 
                          text-white px-6 py-3 rounded-lg shadow-lg 
                          font-bold text-lg flex items-center gap-2">
            <span className="text-2xl">✨</span>
            <div>
              <div>+{amount} XP</div>
              <div className="text-sm font-normal opacity-90">{reason}</div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
```

### Step 3: Create Level Progress Component

```typescript
// src/components/LevelProgress.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { useGamification } from '../contexts/GamificationContext';

export const LevelProgress: React.FC = () => {
  const { status } = useGamification();

  if (!status) return null;

  return (
    <div className="flex flex-col gap-3 p-4 bg-white rounded-lg border border-gray-200">
      {/* Level Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 
                          flex items-center justify-center text-white font-bold text-xl">
            {status.level}
          </div>
          <div>
            <h3 className="font-bold text-gray-900">Level {status.level}</h3>
            <p className="text-sm text-gray-600">{status.total_xp} Total XP</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600">Next Level</p>
          <p className="font-bold text-gray-900">{status.xp_to_next_level} XP</p>
        </div>
      </div>

      {/* Progress Ring */}
      <motion.div
        className="w-full bg-gray-200 rounded-full h-3 overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <motion.div
          className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
          initial={{ width: 0 }}
          animate={{ width: `${status.percentage_to_level}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </motion.div>

      {/* Progress Text */}
      <p className="text-xs text-gray-600 text-center">
        {status.current_xp} / {status.xp_to_next_level} XP ({status.percentage_to_level}%)
      </p>
    </div>
  );
};
```

### Step 4: Create Challenge Widget

```typescript
// src/components/ChallengeWidget.tsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useGamification } from '../contexts/GamificationContext';

export const ChallengeWidget: React.FC = () => {
  const { status, completeChallenge } = useGamification();
  const [completing, setCompleting] = useState<string | null>(null);

  if (!status?.active_challenges?.length) {
    return null;
  }

  const challenges = status.active_challenges.slice(0, 3);

  return (
    <div className="space-y-3">
      <h3 className="font-bold text-gray-900 px-4">Today's Challenges</h3>
      
      {challenges.map((challenge) => (
        <motion.div
          key={challenge.id}
          layout
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 py-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <h4 className="font-bold text-gray-900">{challenge.challenge_name}</h4>
              <p className="text-sm text-gray-600 mt-1">{challenge.progress_current}/{challenge.progress_target}</p>
              
              {/* Progress Bar */}
              <div className="w-full bg-blue-200 rounded-full h-2 mt-2">
                <motion.div
                  className="h-full bg-blue-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${(challenge.progress_current / challenge.progress_target) * 100}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>
            
            {/* XP Badge */}
            <div className="bg-yellow-100 px-3 py-1 rounded-full text-sm font-bold text-yellow-700">
              +{challenge.xp_reward}
            </div>
          </div>

          {/* Complete Button */}
          {challenge.status === 'completed' && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => completeChallenge(challenge.id)}
              disabled={completing === challenge.id}
              className="mt-2 w-full py-2 bg-green-500 text-white rounded-lg 
                         font-bold hover:bg-green-600 disabled:opacity-50"
            >
              {completing === challenge.id ? 'Completing...' : 'Claim Reward'}
            </motion.button>
          )}
        </motion.div>
      ))}
    </div>
  );
};
```

### Step 5: Integrate with DashboardPage

```typescript
// In src/components/pages/DashboardPage.tsx
import { GamificationProvider } from '../contexts/GamificationContext';
import { LevelProgress } from '../LevelProgress';
import { ChallengeWidget } from '../ChallengeWidget';
import { XPNotification } from '../XPNotification';

// Wrap the component with provider (at top level):
export default function DashboardPage() {
  return (
    <GamificationProvider>
      <div className="...">
        {/* Your existing dashboard content */}
        
        {/* Add gamification widgets */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <LevelProgress />
          <ChallengeWidget />
        </div>
        
        {/* Add to task completion handler: */}
        {/* const handleTaskComplete = async (taskId) => {
          // ... existing logic
          await awardXP('task_complete_high', 150, taskId);
        } */}
      </div>
    </GamificationProvider>
  );
}
```

---

## Phase 4: Testing & Refinement (Week 6-8)

### Unit Tests Example

```python
# backend/tests/test_gamification_service.py
import unittest
from services.gamification_service import GamificationService
import psycopg2

class TestGamificationService(unittest.TestCase):
    def setUp(self):
        # Setup test database
        self.db = psycopg2.connect("dbname=tidytask_test user=postgres")
        self.service = GamificationService(self.db)
    
    def test_calculate_xp_for_task(self):
        """Test XP calculation"""
        # High priority task, on time, all subtasks done
        xp = self.service.calculate_xp_for_task('high', True, True)
        self.assertEqual(xp, 220)  # 150 + 20 + 50
        
        # Low priority task, late, missing subtasks
        xp = self.service.calculate_xp_for_task('low', False, False)
        self.assertEqual(xp, 50)
    
    def test_level_up(self):
        """Test level progression"""
        # Simulate user getting enough XP to level up
        result = self.service.check_and_apply_levelup(user_id=1, current_xp=150, current_level=1)
        self.assertTrue(result['level_up'])
        self.assertEqual(result['new_level'], 2)
    
    def tearDown(self):
        self.db.close()

if __name__ == '__main__':
    unittest.main()
```

---

## 🚀 Deployment Checklist

### Pre-Deployment
- [ ] Run all unit tests
- [ ] Run integration tests
- [ ] Test with sample data
- [ ] Performance test (1000+ users)
- [ ] Security audit (SQL injection, XSS)
- [ ] Database backup

### Deployment Steps
1. Backup production database
2. Run migration scripts on staging
3. Test all endpoints on staging
4. Deploy backend code
5. Deploy frontend code
6. Monitor error logs
7. Verify gamification data in production
8. Announce feature to users

### Post-Deployment Monitoring
- [ ] Monitor error rates
- [ ] Track API response times
- [ ] Check database query performance
- [ ] Verify user engagement metrics
- [ ] Monitor burnout indicators
- [ ] Collect user feedback

---

## 📞 Support & Troubleshooting

**Common Issues:**

1. **Level not updating**: Check `check_and_apply_levelup` function, verify XP thresholds in `level_definitions`

2. **Badges not unlocking**: Debug `_check_badge_eligibility`, check badge unlock requirements

3. **Streak resetting unexpectedly**: Verify grace day logic and date comparisons

4. **Performance slow**: Add database indexes, optimize challenge queries

**Contact:** For questions or issues, refer to the gamification spec document

---

**Implementation Status:** Ready for Development
**Completion Timeline:** 4-8 weeks
**Maintenance Plan:** Weekly monitoring, monthly optimization

---

End of Implementation Guide
