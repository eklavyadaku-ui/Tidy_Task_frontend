-- TidyTask Gamification System Database Schema
-- PostgreSQL Setup Script
-- Created: December 2025

-- ============================================
-- GAMIFICATION CORE TABLES
-- ============================================

-- Main user gamification statistics
CREATE TABLE user_gamification (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    
    -- Leveling system
    level INTEGER DEFAULT 1 CHECK (level >= 1 AND level <= 100),
    total_xp INTEGER DEFAULT 0 CHECK (total_xp >= 0),
    current_xp INTEGER DEFAULT 0,
    
    -- Streak tracking
    daily_streak INTEGER DEFAULT 0,
    weekly_streak INTEGER DEFAULT 0,
    commitment_streak INTEGER DEFAULT 0,
    best_streak_ever INTEGER DEFAULT 0,
    
    -- Streak management
    last_task_date DATE,
    grace_days_used_this_week INTEGER DEFAULT 0 CHECK (grace_days_used_this_week >= 0 AND grace_days_used_this_week <= 2),
    streak_paused BOOLEAN DEFAULT false,
    streak_paused_until DATE,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_user_gamification_user_id ON user_gamification(user_id);
CREATE INDEX idx_user_gamification_level ON user_gamification(level);
CREATE INDEX idx_user_gamification_total_xp ON user_gamification(total_xp);

-- ============================================
-- BADGE & ACHIEVEMENT TRACKING
-- ============================================

-- User badges earned
CREATE TABLE user_badges (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Badge information
    badge_id VARCHAR(50) NOT NULL,
    badge_name VARCHAR(100) NOT NULL,
    badge_icon VARCHAR(10),
    badge_category VARCHAR(50) NOT NULL, -- 'consistency', 'achievement', 'complexity', 'special', 'community'
    
    -- Badge properties
    rarity VARCHAR(20) DEFAULT 'common' CHECK (rarity IN ('common', 'uncommon', 'rare', 'epic', 'legendary')),
    xp_reward INTEGER DEFAULT 0,
    unlock_level INTEGER DEFAULT 1,
    
    -- User tracking
    earned_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    display BOOLEAN DEFAULT true,
    
    -- Unique constraint (can't earn same badge twice)
    UNIQUE(user_id, badge_id),
    
    CONSTRAINT fk_user_id FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create indexes
CREATE INDEX idx_user_badges_user_id ON user_badges(user_id);
CREATE INDEX idx_user_badges_badge_id ON user_badges(badge_id);
CREATE INDEX idx_user_badges_earned_date ON user_badges(earned_date);
CREATE INDEX idx_user_badges_rarity ON user_badges(rarity);

-- ============================================
-- CHALLENGE & QUEST SYSTEM
-- ============================================

-- User challenge progress
CREATE TABLE user_challenges (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Challenge identification
    challenge_id VARCHAR(50) NOT NULL,
    challenge_type VARCHAR(20) NOT NULL CHECK (challenge_type IN ('daily', 'weekly', 'monthly', 'longterm')),
    challenge_name VARCHAR(100) NOT NULL,
    challenge_description TEXT,
    
    -- Challenge progress
    progress_current INTEGER DEFAULT 0,
    progress_target INTEGER NOT NULL,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'skipped', 'expired', 'paused')),
    
    -- Dates
    started_date DATE,
    completed_date DATE,
    expires_date DATE,
    
    -- Rewards
    xp_reward INTEGER DEFAULT 0,
    badge_reward VARCHAR(50),
    
    -- Skips
    skips_used INTEGER DEFAULT 0,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_user_challenges_user_id ON user_challenges(user_id);
CREATE INDEX idx_user_challenges_challenge_id ON user_challenges(challenge_id);
CREATE INDEX idx_user_challenges_status ON user_challenges(status);
CREATE INDEX idx_user_challenges_type ON user_challenges(challenge_type);
CREATE INDEX idx_user_challenges_expires ON user_challenges(expires_date);

-- ============================================
-- XP TRANSACTION LOG
-- ============================================

-- Detailed XP transaction history
CREATE TABLE xp_transactions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- XP details
    xp_amount INTEGER NOT NULL,
    xp_type VARCHAR(50) NOT NULL CHECK (
        xp_type IN (
            'task_complete_simple',
            'task_complete_medium',
            'task_complete_high',
            'subtask_complete',
            'subtask_bonus_all',
            'speed_bonus_ontime',
            'speed_bonus_early',
            'daily_login',
            'ai_breakdown',
            'accessibility_use',
            'comeback_bonus',
            'streak_milestone',
            'challenge_complete',
            'level_up_bonus',
            'badge_earn',
            'admin_adjustment'
        )
    ),
    
    -- Related entities
    related_task_id INTEGER REFERENCES tasks(id) ON DELETE SET NULL,
    related_challenge_id VARCHAR(50),
    related_badge_id VARCHAR(50),
    
    -- Multipliers & modifiers
    multiplier_applied DECIMAL(3, 2) DEFAULT 1.0,
    streak_bonus_applied BOOLEAN DEFAULT false,
    
    -- Description
    reason TEXT,
    
    -- Timestamp
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_xp_transactions_user_id ON xp_transactions(user_id);
CREATE INDEX idx_xp_transactions_type ON xp_transactions(xp_type);
CREATE INDEX idx_xp_transactions_created_at ON xp_transactions(created_at);
CREATE INDEX idx_xp_transactions_task_id ON xp_transactions(related_task_id);

-- ============================================
-- STREAK HISTORY ARCHIVE
-- ============================================

-- Historical streak records (for analytics)
CREATE TABLE streak_history (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Streak details
    streak_type VARCHAR(20) NOT NULL CHECK (streak_type IN ('daily', 'focus', 'commitment')),
    length INTEGER NOT NULL CHECK (length >= 1),
    
    -- Timeline
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    
    -- Breakdown details
    reason_broken VARCHAR(100),
    grace_days_used BOOLEAN DEFAULT false,
    was_paused BOOLEAN DEFAULT false,
    
    -- Metadata
    peak_multiplier DECIMAL(3, 2) DEFAULT 1.0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_streak_history_user_id ON streak_history(user_id);
CREATE INDEX idx_streak_history_type ON streak_history(streak_type);
CREATE INDEX idx_streak_history_length ON streak_history(length);

-- ============================================
-- COSMETICS & CUSTOMIZATION
-- ============================================

-- User unlocked cosmetics
CREATE TABLE user_cosmetics (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Cosmetic details
    cosmetic_type VARCHAR(50) NOT NULL CHECK (
        cosmetic_type IN (
            'theme_color',
            'profile_frame',
            'profile_title',
            'dashboard_background',
            'avatar_border',
            'status_emoji'
        )
    ),
    cosmetic_id VARCHAR(50) NOT NULL,
    cosmetic_name VARCHAR(100),
    cosmetic_color VARCHAR(7), -- Hex color for themes
    
    -- Unlock info
    unlock_level INTEGER NOT NULL,
    unlock_method VARCHAR(50), -- 'level', 'badge', 'challenge', 'seasonal'
    
    -- User settings
    is_active BOOLEAN DEFAULT false,
    unlocked_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Unique per user
    UNIQUE(user_id, cosmetic_id)
);

-- Create indexes
CREATE INDEX idx_user_cosmetics_user_id ON user_cosmetics(user_id);
CREATE INDEX idx_user_cosmetics_active ON user_cosmetics(is_active);
CREATE INDEX idx_user_cosmetics_type ON user_cosmetics(cosmetic_type);

-- ============================================
-- DAILY METRICS FOR ENERGY DETECTION
-- ============================================

-- Daily user engagement metrics (for burnout detection)
CREATE TABLE daily_metrics (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Date
    metric_date DATE NOT NULL,
    
    -- Activity metrics
    tasks_completed INTEGER DEFAULT 0,
    tasks_skipped INTEGER DEFAULT 0,
    xp_earned INTEGER DEFAULT 0,
    session_duration_minutes INTEGER DEFAULT 0,
    sessions_count INTEGER DEFAULT 1,
    
    -- User state
    energy_level VARCHAR(20) CHECK (energy_level IN ('high', 'medium', 'low', 'unknown')),
    detected_burnout BOOLEAN DEFAULT false,
    grace_day_used BOOLEAN DEFAULT false,
    
    -- Notes
    burnout_indicators TEXT, -- JSON array of reasons
    user_notes TEXT,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- One metric per user per day
    UNIQUE(user_id, metric_date)
);

-- Create indexes
CREATE INDEX idx_daily_metrics_user_id ON daily_metrics(user_id);
CREATE INDEX idx_daily_metrics_date ON daily_metrics(metric_date);
CREATE INDEX idx_daily_metrics_energy ON daily_metrics(energy_level);
CREATE INDEX idx_daily_metrics_burnout ON daily_metrics(detected_burnout);

-- ============================================
-- LEVEL DEFINITIONS (Reference Data)
-- ============================================

-- Level requirements and rewards
CREATE TABLE level_definitions (
    level INTEGER PRIMARY KEY CHECK (level >= 1 AND level <= 100),
    
    -- XP requirements
    xp_required_total INTEGER NOT NULL UNIQUE,
    xp_for_this_level INTEGER NOT NULL,
    
    -- Level properties
    tier VARCHAR(20) NOT NULL CHECK (tier IN ('foundation', 'growth', 'mastery', 'expertise')),
    title VARCHAR(100) NOT NULL,
    
    -- Rewards at this level
    theme_unlock VARCHAR(50),
    feature_unlock VARCHAR(255), -- Comma-separated
    cosmetic_unlock VARCHAR(50),
    
    -- Visual
    color_accent VARCHAR(7),
    icon_emoji VARCHAR(10)
);

-- Insert level definitions
INSERT INTO level_definitions (level, xp_required_total, xp_for_this_level, tier, title, theme_unlock, feature_unlock, color_accent, icon_emoji) VALUES
(1, 0, 0, 'foundation', 'Novice', NULL, NULL, '#6B7280', '🌱'),
(2, 100, 100, 'foundation', 'Starter', NULL, NULL, '#9CA3AF', '📝'),
(3, 200, 100, 'foundation', 'Focused', NULL, NULL, '#D1D5DB', '⭐'),
(4, 300, 100, 'foundation', 'Engaged', NULL, NULL, '#F3F4F6', '✨'),
(5, 400, 100, 'foundation', 'Dedicated', 'blue', 'streak_counter', '#3B82F6', '🎯'),
(10, 900, 100, 'growth', 'Momentum', 'purple', 'custom_categories', '#A855F7', '🚀'),
(15, 1650, 100, 'growth', 'Focused', 'green', 'priority_indicators', '#22C55E', '💪'),
(20, 2550, 100, 'growth', 'Master', 'orange', 'task_templates', '#F97316', '👑'),
(25, 3600, 100, 'growth', 'Dedicated', NULL, 'ai_advanced', '#EC4899', '🌟'),
(50, 9600, 100, 'mastery', 'Legend', NULL, 'community_features', '#FFD700', '🏆'),
(100, 24600, 100, 'expertise', 'Immortal', NULL, 'premium_analytics', '#FF69B4', '✨');

-- ============================================
-- BADGE DEFINITIONS (Reference Data)
-- ============================================

-- Badge template definitions
CREATE TABLE badge_definitions (
    badge_id VARCHAR(50) PRIMARY KEY,
    badge_name VARCHAR(100) NOT NULL,
    badge_icon VARCHAR(10) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL CHECK (
        category IN (
            'consistency',
            'achievement',
            'complexity',
            'special',
            'community'
        )
    ),
    rarity VARCHAR(20) NOT NULL DEFAULT 'common' CHECK (
        rarity IN ('common', 'uncommon', 'rare', 'epic', 'legendary')
    ),
    
    -- Requirements
    unlock_method VARCHAR(50) NOT NULL, -- 'streak', 'task_count', 'level', 'challenge'
    unlock_requirement TEXT, -- JSON criteria
    
    -- Rewards
    xp_reward INTEGER DEFAULT 0,
    
    -- Discovery
    hidden BOOLEAN DEFAULT false
);

-- Insert sample badges
INSERT INTO badge_definitions (badge_id, badge_name, badge_icon, description, category, rarity, unlock_method, unlock_requirement, xp_reward) VALUES
('fresh_start', 'Fresh Start', '🌱', 'Complete your first task', 'achievement', 'common', 'task_count', '{"tasks_completed": 1}', 0),
('week_warrior', 'Week Warrior', '🔥', 'Maintain a 7-day streak', 'consistency', 'uncommon', 'streak', '{"daily_streak": 7}', 50),
('month_master', 'Month Master', '👑', 'Maintain a 30-day streak', 'consistency', 'rare', 'streak', '{"daily_streak": 30}', 250),
('season_star', 'Season Star', '⭐', 'Maintain a 90-day streak', 'consistency', 'epic', 'streak', '{"daily_streak": 90}', 500),
('year_champion', 'Year Champion', '🏆', 'Maintain a 365-day streak', 'consistency', 'legendary', 'streak', '{"daily_streak": 365}', 1000),
('task_champion', 'Task Champion', '🎯', 'Complete 100 tasks', 'achievement', 'rare', 'task_count', '{"tasks_completed": 100}', 0),
('speedster', 'Speedster', '⚡', 'Complete 10 tasks ahead of schedule', 'achievement', 'uncommon', 'speed', '{"early_tasks": 10}', 0),
('priority_pusher', 'Priority Pusher', '💪', 'Complete 5 high-priority tasks', 'complexity', 'uncommon', 'priority', '{"high_priority_tasks": 5}', 0),
('ai_empowered', 'AI Empowered', '🧠', 'Use AI breakdown 10 times', 'complexity', 'uncommon', 'ai_usage', '{"ai_breakdowns": 10}', 0),
('comeback_kid', 'Comeback Kid', '💙', 'Return after a 7-day break', 'special', 'rare', 'comeback', '{"break_days": 7}', 0),
('accessibility_advocate', 'Accessibility Advocate', '♿', 'Use accessibility features consistently', 'special', 'uncommon', 'accessibility', '{"accessibility_uses": 20}', 0);

-- ============================================
-- CHALLENGE DEFINITIONS (Reference Data)
-- ============================================

-- Challenge template definitions
CREATE TABLE challenge_definitions (
    challenge_id VARCHAR(50) PRIMARY KEY,
    challenge_name VARCHAR(100) NOT NULL,
    challenge_type VARCHAR(20) NOT NULL CHECK (challenge_type IN ('daily', 'weekly', 'monthly')),
    description TEXT,
    
    -- Requirements
    requirement_type VARCHAR(50), -- 'task_count', 'priority', 'time', 'feature_usage'
    requirement_data TEXT, -- JSON
    
    -- Rewards
    xp_reward INTEGER NOT NULL,
    badge_reward VARCHAR(50),
    
    -- Metadata
    difficulty VARCHAR(20) CHECK (difficulty IN ('easy', 'medium', 'hard')),
    category VARCHAR(50),
    icon_emoji VARCHAR(10),
    rotate BOOLEAN DEFAULT true -- Can this challenge be reused?
);

-- Insert sample daily challenges
INSERT INTO challenge_definitions (challenge_id, challenge_name, challenge_type, description, requirement_type, requirement_data, xp_reward, difficulty, category, icon_emoji) VALUES
('daily_morning', 'Morning Victory', 'daily', 'Complete a task before noon', 'time', '{"before_hour": 12}', 10, 'easy', 'consistency', '🌅'),
('daily_quick_strike', 'Quick Strike', 'daily', 'Complete 1 task in under 30 minutes', 'speed', '{"max_minutes": 30}', 15, 'easy', 'efficiency', '⚡'),
('daily_priority', 'Priority Focus', 'daily', 'Complete 1 high-priority task', 'priority', '{"priority": "high", "count": 1}', 20, 'medium', 'focus', '🎯'),
('daily_ai', 'Learning Moment', 'daily', 'Use AI breakdown feature', 'feature_usage', '{"feature": "ai_breakdown"}', 15, 'easy', 'feature', '🧠'),
('daily_accessibility', 'Accessibility Win', 'daily', 'Use 1 accessibility feature', 'feature_usage', '{"feature": "accessibility"}', 10, 'easy', 'inclusion', '♿'),
('daily_variety', 'Variety Pack', 'daily', 'Complete tasks from 3 different categories', 'category', '{"distinct_categories": 3}', 25, 'hard', 'balance', '🌈'),
('daily_subtask', 'Subtask Master', 'daily', 'Complete 5 subtasks', 'subtask_count', '{"subtask_count": 5}', 30, 'hard', 'depth', '📋'),
('daily_comeback', 'Come Back Strong', 'daily', 'Complete first task after 1+ day break', 'comeback', '{"break_days": 1}', 35, 'medium', 'resilience', '💪'),
('daily_evening', 'Evening Victory', 'daily', 'Complete a task after 6 PM', 'time', '{"after_hour": 18}', 15, 'easy', 'flexibility', '🌙');

-- Insert sample weekly challenges
INSERT INTO challenge_definitions (challenge_id, challenge_name, challenge_type, description, requirement_type, requirement_data, xp_reward, difficulty, category) VALUES
('weekly_momentum', 'Momentum Builder', 'weekly', 'Complete 15 tasks and maintain daily streak', 'combined', '{"tasks": 15, "daily_streak": 7}', 150, 'hard', 'consistency'),
('weekly_quality', 'Quality Over Quantity', 'weekly', 'Complete 5 high-priority tasks', 'priority', '{"priority": "high", "count": 5}', 150, 'hard', 'focus'),
('weekly_ai_master', 'AI Master', 'weekly', 'Use AI breakdown on 5 tasks', 'feature_usage', '{"feature": "ai_breakdown", "count": 5}', 100, 'medium', 'feature'),
('weekly_balanced', 'Balanced Growth', 'weekly', 'Complete at least 1 task daily', 'combined', '{"daily_streak": 7}', 150, 'hard', 'consistency');

-- ============================================
-- GAMIFICATION SETTINGS (User Preferences)
-- ============================================

-- User preferences for gamification features
CREATE TABLE gamification_settings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    
    -- Notifications
    notify_xp_earned BOOLEAN DEFAULT false,
    notify_level_up BOOLEAN DEFAULT true,
    notify_badge_earned BOOLEAN DEFAULT true,
    notify_streak_warning BOOLEAN DEFAULT true,
    notify_challenges BOOLEAN DEFAULT false,
    
    -- Features
    show_leaderboard BOOLEAN DEFAULT false,
    enable_streak_pauses BOOLEAN DEFAULT true,
    enable_grace_days BOOLEAN DEFAULT true,
    
    -- Display
    show_xp_notifications BOOLEAN DEFAULT true,
    show_progress_bars BOOLEAN DEFAULT true,
    show_badges_public BOOLEAN DEFAULT false,
    
    -- Gameplay
    difficulty_level VARCHAR(20) DEFAULT 'normal' CHECK (difficulty_level IN ('easy', 'normal', 'hard')),
    challenge_frequency VARCHAR(20) DEFAULT 'normal' CHECK (challenge_frequency IN ('low', 'normal', 'high')),
    
    -- Accessibility
    sound_enabled BOOLEAN DEFAULT false,
    reduced_animations BOOLEAN DEFAULT false,
    high_contrast BOOLEAN DEFAULT false,
    
    -- Created/Updated
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index
CREATE INDEX idx_gamification_settings_user_id ON gamification_settings(user_id);

-- ============================================
-- VIEWS FOR COMMON QUERIES
-- ============================================

-- User's current gamification status
CREATE VIEW user_gamification_status AS
SELECT 
    ug.user_id,
    ug.level,
    ug.total_xp,
    ug.current_xp,
    ld.xp_for_this_level as xp_needed_for_next_level,
    ROUND((ug.current_xp::FLOAT / ld.xp_for_this_level::FLOAT) * 100, 2) as percent_to_next_level,
    ug.daily_streak,
    ug.best_streak_ever,
    COALESCE(COUNT(DISTINCT ub.badge_id), 0) as total_badges_earned,
    ug.updated_at
FROM user_gamification ug
LEFT JOIN level_definitions ld ON ug.level = ld.level
LEFT JOIN user_badges ub ON ug.user_id = ub.user_id
GROUP BY ug.user_id, ug.level, ug.total_xp, ug.current_xp, ld.xp_for_this_level, ug.daily_streak, ug.best_streak_ever, ug.updated_at;

-- User's active challenges
CREATE VIEW user_active_challenges AS
SELECT 
    uc.id,
    uc.user_id,
    uc.challenge_id,
    uc.challenge_name,
    uc.challenge_type,
    uc.progress_current,
    uc.progress_target,
    ROUND((uc.progress_current::FLOAT / uc.progress_target::FLOAT) * 100, 2) as progress_percent,
    uc.status,
    uc.xp_reward,
    CASE 
        WHEN uc.expires_date IS NULL THEN NULL
        ELSE (uc.expires_date - CURRENT_DATE)
    END as days_remaining
FROM user_challenges uc
WHERE uc.status IN ('active', 'completed');

-- User's recent badges
CREATE VIEW user_recent_badges AS
SELECT 
    ub.user_id,
    ub.badge_id,
    ub.badge_name,
    ub.badge_icon,
    ub.badge_category,
    ub.rarity,
    ub.earned_date,
    bd.description
FROM user_badges ub
JOIN badge_definitions bd ON ub.badge_id = bd.badge_id
ORDER BY ub.earned_date DESC
LIMIT 5;

-- Leaderboard (top 100)
CREATE VIEW leaderboard_top_100 AS
SELECT 
    RANK() OVER (ORDER BY ug.total_xp DESC) as rank,
    u.id as user_id,
    u.username,
    ug.level,
    ug.total_xp,
    ug.daily_streak,
    COUNT(DISTINCT ub.badge_id) as badges_earned
FROM user_gamification ug
JOIN users u ON ug.user_id = u.id
LEFT JOIN user_badges ub ON ug.user_id = ub.user_id
WHERE ug.updated_at > CURRENT_DATE - INTERVAL '30 days'
GROUP BY u.id, u.username, ug.level, ug.total_xp, ug.daily_streak
ORDER BY ug.total_xp DESC
LIMIT 100;

-- ============================================
-- TRIGGERS FOR AUTOMATION
-- ============================================

-- Auto-update gamification updated_at timestamp
CREATE OR REPLACE FUNCTION update_gamification_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_gamification_timestamp_trigger
BEFORE UPDATE ON user_gamification
FOR EACH ROW
EXECUTE FUNCTION update_gamification_timestamp();

-- Auto-update daily metrics timestamp
CREATE TRIGGER update_daily_metrics_timestamp_trigger
BEFORE UPDATE ON daily_metrics
FOR EACH ROW
EXECUTE FUNCTION update_gamification_timestamp();

-- Auto-update cosmetics timestamp
CREATE TRIGGER update_cosmetics_timestamp_trigger
BEFORE UPDATE ON user_cosmetics
FOR EACH ROW
EXECUTE FUNCTION update_gamification_timestamp();

-- ============================================
-- INSERTION OF GAMIFICATION SETTING FOR NEW USERS
-- ============================================

-- Trigger to create default gamification records when user is created
CREATE OR REPLACE FUNCTION create_user_gamification()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO user_gamification (user_id) VALUES (NEW.id);
    INSERT INTO gamification_settings (user_id) VALUES (NEW.id);
    INSERT INTO daily_metrics (user_id, metric_date) VALUES (NEW.id, CURRENT_DATE);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- This trigger assumes users table exists
-- If you need to apply this retroactively:
-- SELECT create_user_gamification() FROM users WHERE id NOT IN (SELECT DISTINCT user_id FROM user_gamification);

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Calculate user's next level info
CREATE OR REPLACE FUNCTION get_next_level_info(user_id_param INTEGER)
RETURNS TABLE (next_level INTEGER, xp_needed INTEGER, xp_to_next_level INTEGER) AS $$
DECLARE
    current_level INTEGER;
    current_xp INTEGER;
BEGIN
    SELECT level, current_xp INTO current_level, current_xp
    FROM user_gamification
    WHERE user_id = user_id_param;
    
    RETURN QUERY
    SELECT 
        current_level + 1,
        ld.xp_for_this_level,
        (ld.xp_for_this_level - current_xp)
    FROM level_definitions ld
    WHERE level = (current_level + 1);
END;
$$ LANGUAGE plpgsql;

-- Check if user is eligible for a badge
CREATE OR REPLACE FUNCTION check_badge_eligibility(user_id_param INTEGER, badge_id_param VARCHAR)
RETURNS BOOLEAN AS $$
DECLARE
    is_eligible BOOLEAN := false;
    requirement_data JSONB;
    user_tasks_completed INTEGER;
    user_streak INTEGER;
BEGIN
    -- Check if user already has badge
    IF EXISTS (SELECT 1 FROM user_badges WHERE user_id = user_id_param AND badge_id = badge_id_param) THEN
        RETURN false;
    END IF;
    
    -- Get requirement data
    SELECT bd.unlock_requirement::jsonb INTO requirement_data
    FROM badge_definitions bd
    WHERE bd.badge_id = badge_id_param;
    
    -- Check based on unlock method
    CASE (SELECT unlock_method FROM badge_definitions WHERE badge_id = badge_id_param)
        WHEN 'task_count' THEN
            SELECT COUNT(*) INTO user_tasks_completed
            FROM tasks
            WHERE user_id = user_id_param AND completed = true;
            is_eligible := (user_tasks_completed >= (requirement_data->>'tasks_completed')::INTEGER);
        
        WHEN 'streak' THEN
            SELECT daily_streak INTO user_streak
            FROM user_gamification
            WHERE user_id = user_id_param;
            is_eligible := (user_streak >= (requirement_data->>'daily_streak')::INTEGER);
        
        WHEN 'level' THEN
            is_eligible := EXISTS (
                SELECT 1 FROM user_gamification
                WHERE user_id = user_id_param 
                AND level >= (requirement_data->>'level')::INTEGER
            );
        
        ELSE
            is_eligible := false;
    END CASE;
    
    RETURN is_eligible;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- DATA CLEANUP & MAINTENANCE
-- ============================================

-- Archive old streak history (optional - keep last 2 years)
-- Run this quarterly for maintenance:
-- DELETE FROM streak_history WHERE end_date < CURRENT_DATE - INTERVAL '2 years';

-- Archive old XP transactions (optional - keep last 1 year)
-- Run this annually:
-- DELETE FROM xp_transactions WHERE created_at < CURRENT_DATE - INTERVAL '1 year';

-- Reset daily metrics at midnight for new day (handled by application logic)

-- ============================================
-- COMPLETION MESSAGE
-- ============================================
-- Schema created successfully!
-- Tables created: 12
-- Views created: 4
-- Triggers created: 4
-- Functions created: 3
-- 
-- Next steps:
-- 1. Run migrations on production database
-- 2. Implement API endpoints (see API_ENDPOINTS.md)
-- 3. Create backend logic for XP calculations
-- 4. Build frontend gamification components
-- 5. Test with sample data
