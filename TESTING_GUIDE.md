# Quick Start - Authentication Flow Testing

## 🚀 Running the Application

### 1. Start Backend (Terminal 1)
```powershell
cd backend
python app.py
# Should show: Running on http://localhost:5000
```

### 2. Start Frontend (Terminal 2)
```powershell
cd "c:\Users\Lenovo\OneDrive\Desktop\TidyTask Multi-Page Website"
npm run dev
# Should show: Local:   http://localhost:5173
```

### 3. Open Browser
```
http://localhost:5173
```

## 📋 Test Scenarios

### Scenario A: Fresh User (No Account)
**Time: ~30 seconds**

1. Open `http://localhost:5173` with **DevTools Open** (F12)
2. Go to **Console** tab
3. You'll see: `[Auth] Initial token check: No token`
4. **Wait 20-25 seconds** ⏱️
5. See console message: `[Auth] Timer started - login prompt will show in 20.5s`
6. After timer: `[Auth] 20-25 second timer reached, showing login prompt`
7. **Login Modal Appears** ✅
8. Click **"Sign Up"**
9. Enter email: `newuser@example.com`
10. Enter password: `password123`
11. Click **"Create Account"**
12. Console shows: `[Auth] Attempting sign up with email: newuser@example.com`
13. Wait for response...
14. Console shows: `[Auth] Sign up successful, token stored`
15. Console shows: `[Auth] Login successful!`
16. **Redirected to Dashboard** ✅
17. Console shows: `[Auth] Verifying token with backend`
18. Console shows: `[Auth] Token verified successfully`
19. **Dashboard loads with tasks** ✅

### Scenario B: Returning User (With Valid Token)
**Time: ~5 seconds**

1. Clear DevTools (open F12 if not already)
2. **Refresh page** (F5)
3. Console shows: `[Auth] Initial token check: Token found`
4. **No login modal** (because already authenticated)
5. **Directly shows dashboard** ✅
6. No timer started (already logged in)
7. Console shows: `[Auth] Verifying token with backend`

### Scenario C: Invalid/Expired Token
**Time: ~10 seconds**

1. DevTools → Application → LocalStorage → http://localhost:5173
2. Find `token` key
3. **Delete the token value** or **corrupt it** (change a few characters)
4. **Refresh page** (F5)
5. Console shows: `[Auth] Initial token check: Token found` (it exists but invalid)
6. Try to access dashboard anyway
7. See: `[Auth] Verifying token with backend`
8. Console shows: `[Auth] Token verification failed: HTTP 401`
9. **"Access Denied" screen appears** ✅
10. Click "Return to Home"
11. Back at landing page with login timer
12. After 20-25s, login modal appears again

### Scenario D: Logout
**Time: ~30 seconds**

1. Make sure you're logged in (see dashboard)
2. Find logout button in dashboard/navbar
3. Click **Logout**
4. Console shows: `[Auth] User logged out`
5. **Redirected to home** ✅
6. localStorage token is removed
7. Wait 20-25 seconds
8. **Login modal appears again** ✅

### Scenario E: Close & Dismiss Modal
**Time: ~20 seconds**

1. Open app, wait for login modal
2. Click **X button** (close button) on modal
3. Modal closes
4. Can still browse landing page
5. No errors in console ✅
6. Modal won't appear again until page refresh
7. If you wait another 25s → modal appears (timer continues)

## 🔍 Debug Console Commands

While testing, use these in console:

```javascript
// Check if user is logged in
localStorage.getItem('token')

// Check user data
JSON.parse(localStorage.getItem('user'))

// Clear auth data manually
localStorage.removeItem('token');
localStorage.removeItem('user');

// Simulate logout
window.location.href = '/'
```

## 📱 Expected Console Output Timeline

### Fresh Visit:
```
[Auth] Initial token check: No token
[Auth] Timer started - login prompt will show in 21.3s
... (wait 21.3s)
[Auth] 20-25 second timer reached, showing login prompt
```

### After Sign Up:
```
[Auth] Attempting sign up with email: user@example.com
[Auth] Sign up successful, token stored
[Auth] Login successful!
[Auth] Verifying token with backend
[Auth] Token verified successfully
```

### After Refresh (Already Logged In):
```
[Auth] Initial token check: Token found
[Auth] User already logged in, skipping login prompt timer
[Auth] Verifying token with backend
[Auth] Token verified successfully
```

### After Logout:
```
[Auth] User logged out
```

## ⚠️ Common Issues & Fixes

### Issue: Modal doesn't appear after 20-25s
**Fix:**
1. Check console for errors
2. Make sure token is NOT in localStorage (clear it)
3. Refresh page
4. Wait 25 seconds (it's random 20-25)

### Issue: "Access Denied" on dashboard
**Fix:**
1. Backend might not be running
2. Token might be invalid
3. Clear localStorage completely: `localStorage.clear()`
4. Refresh and sign in again

### Issue: Modal appears immediately
**Possible Causes:**
1. You have a token but it's expired
2. Timer math is off (check console for exact time)
3. Page was already loaded with token

### Issue: Can't sign up
**Check:**
1. Backend is running on port 5000
2. Database is accessible
3. Check browser DevTools Network tab for 500 errors
4. Look at backend terminal for Python errors

## 🎯 Success Criteria

✅ Fresh user can create account
✅ Existing user can log in
✅ Login is modal, not page redirect
✅ 20-25 second timer works
✅ Dashboard protected (401 if invalid token)
✅ Token persists across refresh
✅ Logout clears everything
✅ Debug logs visible in console
✅ No hard redirects (smooth UX)

