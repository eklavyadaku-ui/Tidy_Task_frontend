# Dashboard Design System - Quick Reference

## 🎯 Layout Structure

```
┌─────────────────────────────────────────────────────────┐
│ Background: #F3F4F6 (Soft Off-White)                   │
├────────────────┬──────────────────────────────────────┤
│                │                                       │
│   SIDEBAR      │       MAIN CONTENT AREA              │
│   (18rem)      │       (Flex: 1)                      │
│                │                                       │
│   White BG     │   Header Bar (White)                 │
│   #FFFFFF      │   ─────────────────────              │
│                │                                       │
│   ├─ Profile   │   Content Cards:                      │
│   ├─ Progress  │   ┌──────────────┐                   │
│   ├─ Stats     │   │  Card        │  (white, radius)  │
│   ├─ Level     │   │  border-gray │                   │
│   ├─ Nav       │   └──────────────┘                   │
│   └─ Logout    │                                       │
│                │   ┌──────────────┐                   │
│                │   │  Task Card   │                   │
│                │   │  with hover  │                   │
│                │   └──────────────┘                   │
└────────────────┴──────────────────────────────────────┘
```

---

## 🎨 Color System

### Primary Colors
```
Background:     #F3F4F6  (Soft off-white - main page)
                #F9FAFB  (Lighter - content area)
                #FFFFFF  (White - cards, sidebar)

Accent:         #2563EB  (Blue - primary actions)
                #7C3AED  (Purple - secondary actions)
```

### Neutral Colors
```
Border:         #E5E7EB  (Light gray - primary borders)
                #D1D5DB  (Medium gray - hover borders)
                #F3F4F6  (Very light - dividers)

Text:           #1F2937  (Dark gray - primary text)
                #6B7280  (Medium gray - secondary text)
                #9CA3AF  (Light gray - tertiary text)
```

### Status Colors
```
Success:        #22C55E  (Green - completed tasks)
Warning:        #F59E0B  (Amber - medium priority)
Danger:         #DC2626  (Red - high priority)
Info:           #3B82F6  (Blue - information)
```

---

## 📐 Spacing & Sizing

### Padding Standards
```
Card Interior:              1.5rem (24px)
Section Padding:            2rem - 3rem (32px - 48px)
Gap Between Elements:       1rem - 1.5rem (16px - 24px)
Gap Between Sections:       2rem - 3rem (32px - 48px)
```

### Typography Sizes
```
H1 (Page Title):            1.875rem (30px) - Weight: 700
H2 (Section Header):        1.5rem (24px) - Weight: 700
H3 (Subsection):            1.25rem (20px) - Weight: 700
H4 (Card Title):            1rem (16px) - Weight: 600
Body Text:                  1rem (16px) - Weight: 400
Small Text:                 0.875rem (14px) - Weight: 400
Tiny Text (Labels):         0.75rem (12px) - Weight: 500/600
```

### Border Radius
```
Cards:                      1rem (16px)
Buttons:                    0.5rem (8px)
Badges/Pills:               9999px (fully rounded)
Small Components:           0.375rem (6px)
```

---

## 💫 Shadow System

### Elevations
```
Subtle (sm):    0 4px 6px -1px rgba(0, 0, 0, 0.1)
                0 2px 4px -2px rgba(0, 0, 0, 0.1)

Medium (md):    0 10px 15px -3px rgba(0, 0, 0, 0.1)
                0 4px 6px -4px rgba(0, 0, 0, 0.1)

Large (lg):     0 20px 25px -5px rgba(0, 0, 0, 0.1)
                0 8px 10px -6px rgba(0, 0, 0, 0.1)
```

---

## 🔘 Component States

### Card States
```
Default:        Border: #E5E7EB
                Shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1)
                BG: #FFFFFF

Hover:          Border: #D1D5DB
                Shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1)
                Transform: translateY(-2px)

Focus:          Outline: 2px solid #2563EB
```

### Button States
```
Primary (Blue):
  Default:      Gradient #2563EB → #7C3AED
                Color: White
  Hover:        Opacity: 0.9, Lift: -2px
  Active:       Scale: 0.98

Secondary (Gray):
  Default:      BG: #F3F4F6, Border: #E5E7EB
                Color: #1F2937
  Hover:        BG: #E5E7EB
```

### Input States
```
Default:        Border: #D1D5DB, BG: White
Hover:          Border: #9CA3AF
Focus:          Border: #2563EB
                Box-Shadow: 0 0 0 3px rgba(37, 99, 235, 0.1)
```

---

## 📦 Component Examples

### Task Card
```
┌─────────────────────────────────────────────────────┐
│  ☑  Task Title                    [Priority Badge]  │
│                                            [Delete] │
│     Task description text here                      │
│     📅 Due: December 1, 2024                        │
│                                                     │
│  ████████░░ 80% Complete                           │
│                                                     │
│  ✨ Generate AI Tasks    🏆 3/5 subtasks           │
└─────────────────────────────────────────────────────┘
```

### Challenge Card
```
┌──────────────────────────────────────────────────┐
│  🎯 Daily Grind                   +100 XP        │
│     Complete 10 tasks today                      │
│     Progress: 7/10                               │
│     ██████░░░ 70%                                │
│                                                  │
│  [🎉 Claim Reward]                               │
└──────────────────────────────────────────────────┘
```

### Sidebar Progress Widget
```
┌─────────────────────────────────┐
│  COMPLETION PROGRESS            │
│                                 │
│  8 of 12                        │
│  █████████░░░░ 66% Complete    │
│                                 │
└─────────────────────────────────┘
```

### Stats Container
```
┌─────────────────────────────────┐
│  ⭐ Level        12             │
│  ─────────────────────────────  │
│  ✨ XP           4,850          │
│  ─────────────────────────────  │
│  🔥 Streak       5 days         │
└─────────────────────────────────┘
```

---

## 🎯 Alignment & Distribution

### Horizontal Spacing
```
Left Padding:           2-3rem from viewport edge
Right Padding:          2-3rem from viewport edge
Content Max-Width:      80rem (1280px) recommended

Sidebar Width:          18rem (288px) fixed
Main Content:           Flex: 1
```

### Vertical Spacing
```
Between Cards:          1rem (16px) - 1.5rem (24px)
Between Sections:       2rem (32px) - 3rem (48px)
Card Internal:          1.5rem (24px) padding all sides
```

---

## 📱 Responsive Breakpoints

```
Mobile:         < 768px   (320px - 767px)
Tablet:         768px+    (768px - 1024px)
Desktop:        1024px+   (1024px+)

Sidebar:        Hidden on mobile, visible on tablet+
Cards:          Full-width on mobile, constrained on desktop
Columns:        1 on mobile, 2-3 on tablet+
```

---

## ⚡ Performance Considerations

1. **Shadows**: Use simple shadows instead of complex filters
2. **Transitions**: Keep to 0.2s - 0.3s for smooth but snappy feel
3. **Animations**: Use `transform` and `opacity` for GPU acceleration
4. **Layout Shifts**: Use CSS Grid for stable layouts

---

## 🚀 Quick Implementation Tips

1. **Always use `border-gray-200`** for card borders
2. **Always use `bg-white`** for card backgrounds
3. **Always use `1.5rem`** for card padding
4. **Always use `rounded-lg` or `rounded-xl`** for cards
5. **Always use `shadow-sm`** for subtle depth
6. **Always use `hover:shadow-md`** for interactive feedback

---

## 📊 Visual Hierarchy Example

```
H1: "My Tasks"                    ← Primary attention
     Organize and track...         ← Secondary description
     
[+ Add Task]                      ← Clear CTA

─────────────────────────────────────────────────

📝 My Tasks              5         ← Navigation item
✅ Completed            3         ← Secondary nav
📊 Analytics                      ← Tertiary nav

─────────────────────────────────────────────────

┌─ CARD SECTION 1 ─────────────────────────────┐
│  ☑ Important Task                [HIGH]      │  ← Task title
│    This is the task description               │  ← Meta info
│    ████████░░ 80%                            │  ← Progress
└────────────────────────────────────────────────┘

┌─ CARD SECTION 2 ─────────────────────────────┐
│  [Content Area]                              │
└────────────────────────────────────────────────┘
```

---

## 🎨 Design Philosophy

✨ **Clean** - Minimal visual noise
🎯 **Focused** - Clear hierarchy guides the eye
📐 **Consistent** - Predictable patterns throughout
♿ **Accessible** - Sufficient contrast and clear interactions
⚡ **Performant** - Smooth animations, fast interactions
📱 **Responsive** - Works beautifully at all sizes

---

## 📚 Reference Files

- `DashboardPage.tsx` - Main component with layout
- `ChallengeWidget.tsx` - Challenge card component
- `modern-saas.css` - Utility classes and components
- `MODERN_SAAS_REFACTOR.md` - Detailed implementation guide
