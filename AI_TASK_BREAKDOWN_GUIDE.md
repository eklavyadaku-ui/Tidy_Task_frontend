# 🤖 AI Task Breakdown Feature - Implementation Guide

**Priority:** ⭐ HIGH (Your requested feature)  
**Status:** Ready to implement  
**Approach:** Non-intrusive, additive changes only  
**Timeline:** 2-3 hours implementation

---

## 📋 WHAT IS AI TASK BREAKDOWN?

### User Experience:
```
User Story:
1. User creates task: "Build a mobile app"
2. User clicks "✨ AI Breakdown" button
3. Loading animation appears
4. AI suggests subtasks:
   - Design wireframes
   - Set up development environment
   - Create UI components
   - Implement backend API
   - Test functionality
   - Deploy to app store
5. User can:
   - ✅ Accept all subtasks
   - ✅ Edit individual subtasks
   - ❌ Reject and try again
   - ❌ Dismiss the suggestion
```

---

## 🏗️ TECHNICAL ARCHITECTURE

### Current Backend Support:
```python
# Backend already has:
✅ Gemini API key configured
✅ genai library imported
✅ Route structure in place

# What we're adding:
- New endpoint: POST /api/tasks/{id}/breakdown
- New table: subtasks
- Logic to call Gemini AI
- Return formatted subtasks
```

### Frontend Components to Create:
```
NEW FILES:
1. AIBreakdownButton.tsx - The button UI
2. SubtaskList.tsx - Display subtasks
3. SubtaskInput.tsx - Add/edit subtasks

MODIFIED FILES (ADDITIVE ONLY):
1. DashboardPage.tsx - Add button to each task
2. App.tsx - No changes needed

NO CHANGES TO:
- api.ts
- vite.config.ts
- tsconfig.json
- Build configuration
- Styling system
```

---

## 🗄️ DATABASE CHANGES

### New Table to Create:
```sql
-- Add to database_setup.sql
CREATE TABLE subtasks (
  id SERIAL PRIMARY KEY,
  task_id INTEGER REFERENCES tasks(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add index for faster queries
CREATE INDEX idx_subtasks_task_id ON subtasks(task_id);
```

### Backend Migration:
```python
# In app.py, add new route:

@app.route('/api/tasks/<int:task_id>/breakdown', methods=['POST'])
def breakdown_task(task_id):
    """
    Use Gemini AI to break down a task into subtasks
    """
    try:
        token = request.headers.get('Authorization', '').replace('Bearer ', '')
        user_id = verify_token(token)['user_id']
        
        # Get task
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute('SELECT title FROM tasks WHERE id = %s AND user_id = %s', 
                   (task_id, user_id))
        task = cur.fetchone()
        
        if not task:
            return jsonify({'message': 'Task not found'}), 404
        
        # Call Gemini AI
        model = genai.GenerativeModel('gemini-pro')
        prompt = f"""
        Break down this task into 5-7 specific, actionable subtasks:
        
        Main Task: {task[0]}
        
        Return ONLY a JSON array with subtask objects like:
        [
          {{"title": "Subtask 1", "description": ""}},
          {{"title": "Subtask 2", "description": ""}}
        ]
        """
        
        response = model.generate_content(prompt)
        subtasks = json.loads(response.text)
        
        # Save subtasks to database
        for i, subtask in enumerate(subtasks):
            cur.execute(
                'INSERT INTO subtasks (task_id, title, order_index) VALUES (%s, %s, %s)',
                (task_id, subtask['title'], i)
            )
        conn.commit()
        
        return jsonify({'subtasks': subtasks}), 201
        
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({'message': str(e)}), 500
```

---

## 🎨 FRONTEND COMPONENTS

### 1. AIBreakdownButton.tsx (NEW)
```tsx
import { motion } from 'motion/react';
import { useState } from 'react';
import { api } from '../services/api';

interface AIBreakdownButtonProps {
  taskId: number;
  onSubtasksGenerated: (subtasks: any[]) => void;
  onLoading?: (loading: boolean) => void;
}

export function AIBreakdownButton({ 
  taskId, 
  onSubtasksGenerated,
  onLoading 
}: AIBreakdownButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleBreakdown = async () => {
    setIsLoading(true);
    setError('');
    if (onLoading) onLoading(true);

    try {
      const response = await api.post(`/api/tasks/${taskId}/breakdown`, {});
      onSubtasksGenerated(response.data.subtasks);
    } catch (err: any) {
      setError(err.message || 'Failed to generate subtasks');
    } finally {
      setIsLoading(false);
      if (onLoading) onLoading(false);
    }
  };

  return (
    <motion.button
      onClick={handleBreakdown}
      disabled={isLoading}
      className="px-3 py-1 text-sm bg-gradient-to-r from-cyan-400 to-blue-500 
                 text-white rounded-lg hover:opacity-90 disabled:opacity-50 
                 transition flex items-center gap-2"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      {isLoading ? (
        <>
          <span className="animate-spin">⏳</span>
          Generating...
        </>
      ) : (
        <>
          <span>✨</span>
          AI Breakdown
        </>
      )}
    </motion.button>
  );
}
```

### 2. SubtaskList.tsx (NEW)
```tsx
import { motion } from 'motion/react';
import { useState } from 'react';

interface Subtask {
  title: string;
  completed?: boolean;
}

interface SubtaskListProps {
  subtasks: Subtask[];
  onAdd: (subtasks: Subtask[]) => void;
  onDismiss: () => void;
}

export function SubtaskList({ 
  subtasks, 
  onAdd, 
  onDismiss 
}: SubtaskListProps) {
  const [selectedSubtasks, setSelectedSubtasks] = useState(
    subtasks.map((_, i) => i)
  );

  const handleToggle = (index: number) => {
    setSelectedSubtasks(prev =>
      prev.includes(index)
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  return (
    <motion.div
      className="mt-4 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h4 className="font-semibold text-blue-900 mb-3">
        Generated Subtasks ({selectedSubtasks.length}/{subtasks.length})
      </h4>
      
      <div className="space-y-2 mb-4">
        {subtasks.map((subtask, i) => (
          <motion.div
            key={i}
            className="flex items-center gap-3 p-2 bg-white rounded-lg"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <input
              type="checkbox"
              checked={selectedSubtasks.includes(i)}
              onChange={() => handleToggle(i)}
              className="w-5 h-5 text-blue-600 rounded"
            />
            <span className="text-gray-700">{subtask.title}</span>
          </motion.div>
        ))}
      </div>

      <div className="flex gap-2">
        <motion.button
          onClick={() => onAdd(selectedSubtasks.map(i => subtasks[i]))}
          className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg 
                     hover:bg-blue-700 transition"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Add Selected
        </motion.button>
        <motion.button
          onClick={onDismiss}
          className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg 
                     hover:bg-gray-400 transition"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Dismiss
        </motion.button>
      </div>
    </motion.div>
  );
}
```

---

## 🔌 INTEGRATION POINTS

### In DashboardPage.tsx (ADDITIVE ONLY):
```tsx
// Add import
import { AIBreakdownButton } from '../AIBreakdownButton';
import { SubtaskList } from '../SubtaskList';

// In the task rendering, add:
{/* AI Breakdown Button */}
<AIBreakdownButton 
  taskId={task.id}
  onSubtasksGenerated={(subtasks) => {
    // Handle subtasks
    console.log('Generated subtasks:', subtasks);
  }}
/>

// Show subtask list below task
{showSubtaskList && (
  <SubtaskList 
    subtasks={generatedSubtasks}
    onAdd={handleAddSubtasks}
    onDismiss={() => setShowSubtaskList(false)}
  />
)}
```

---

## 🚀 IMPLEMENTATION CHECKLIST

### Phase 1: Database (15 minutes)
- [ ] Create subtasks table
- [ ] Add migration script
- [ ] Test table creation

### Phase 2: Backend (30 minutes)
- [ ] Add `/api/tasks/{id}/breakdown` endpoint
- [ ] Integrate Gemini API call
- [ ] Test endpoint with curl/Postman
- [ ] Error handling

### Phase 3: Frontend Components (45 minutes)
- [ ] Create AIBreakdownButton.tsx
- [ ] Create SubtaskList.tsx
- [ ] Create SubtaskInput.tsx (optional)
- [ ] Style components

### Phase 4: Integration (30 minutes)
- [ ] Add button to DashboardPage
- [ ] Connect to API
- [ ] Handle loading states
- [ ] Display subtasks
- [ ] Test end-to-end

### Phase 5: Testing (15 minutes)
- [ ] Test with real Gemini API
- [ ] Check error handling
- [ ] Mobile responsiveness
- [ ] Performance

---

## ✅ SAFETY MEASURES

### Maintaining Existing Code:
- ✅ No modifications to existing components
- ✅ No API route changes
- ✅ No database schema changes (only additions)
- ✅ No styling system changes
- ✅ No build config changes

### Rollback Plan:
If issues occur, simply:
1. Delete new component files
2. Remove import statements
3. Database subtasks table remains (harmless)
4. No breaking changes to existing features

---

## 🧪 TESTING PROMPTS

### Test Case 1: Simple Task
**Input:** "Write a report"  
**Expected Output:**
- Research topic
- Outline structure
- Write introduction
- Write body sections
- Write conclusion
- Proofread

### Test Case 2: Complex Task
**Input:** "Launch a SaaS product"  
**Expected Output:**
- Define product requirements
- Build MVP
- Set up hosting
- Create landing page
- Plan marketing
- Set up analytics

### Test Case 3: Error Handling
**Input:** Empty task  
**Expected:** Error message shown gracefully

---

## 🎯 SUCCESS CRITERIA

✅ AI Breakdown implemented  
✅ Subtasks display in UI  
✅ User can select which to add  
✅ Subtasks save to database  
✅ No changes to existing features  
✅ Performance not affected  
✅ Mobile responsive  
✅ Error handling works  

---

## 📦 DEPLOYMENT

### Step 1: Database Migration
```bash
psql -U postgres -d Userdatabase -f create_subtasks_table.sql
```

### Step 2: Update Backend
```bash
# Restart Flask server
# It will automatically load new endpoint
```

### Step 3: Update Frontend
```bash
# Hot reload in dev mode automatically
# Or run: npm run dev
```

### Step 4: Test
```bash
# Visit http://localhost:3003
# Create a task
# Click "AI Breakdown"
# Verify it works
```

---

## 💡 FUTURE ENHANCEMENTS

After this is complete:
1. **Recursive breakdown:** Break down subtasks further
2. **Custom prompts:** User provides task context
3. **AI suggestions:** Auto-assign subtasks to team members
4. **Time estimates:** AI estimates duration per subtask
5. **Priority suggestion:** AI suggests subtask priority

---

## 📞 QUESTIONS?

Key things to remember:
- ✅ **Non-intrusive:** Only adding new code
- ✅ **Safe:** Can be removed without breaking anything
- ✅ **Fast:** 2-3 hours to implement
- ✅ **Powerful:** Leverages existing Gemini API setup
- ✅ **User-friendly:** Intuitive UI for task breaking

Ready to implement? 🚀
