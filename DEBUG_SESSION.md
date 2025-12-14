# 🔍 Session Debugging Guide

## Issue: Session Not Persisting After Login

### Quick Diagnostic Steps

#### 1. Check if Demo Users Exist

Open browser console and run:

```javascript
// Check if backend is accessible
fetch('https://whciysmiwquorpjmxfkm.supabase.co/functions/v1/make-server-4f5152ab/health')
  .then(r => r.json())
  .then(d => console.log('✅ Backend healthy:', d))
  .catch(e => console.error('❌ Backend error:', e));

// Trigger manual seeding (only needed once)
fetch('https://whciysmiwquorpjmxfkm.supabase.co/functions/v1/make-server-4f5152ab/auth/seed-demo-users', {
  method: 'POST'
})
  .then(r => r.json())
  .then(d => console.log('🌱 Seed result:', d))
  .catch(e => console.error('❌ Seed error:', e));
```

#### 2. Check localStorage After Login

After attempting login, check what's in localStorage:

```javascript
// Check all keys
console.log('All localStorage keys:', Object.keys(localStorage));

// Check Supabase session
const queezAuth = localStorage.getItem('queez-auth-token');
console.log('Queez auth token:', queezAuth ? 'EXISTS' : 'MISSING');

if (queezAuth) {
  try {
    const parsed = JSON.parse(queezAuth);
    console.log('Session data:', {
      hasAccessToken: !!parsed.access_token,
      hasRefreshToken: !!parsed.refresh_token,
      expiresAt: parsed.expires_at
    });
  } catch (e) {
    console.error('Failed to parse session:', e);
  }
}
```

#### 3. Manual Session Test

Test if setSession() works at all:

```javascript
import { supabaseClient } from './utils/supabase/client';

// Try to set a dummy session (this will fail but shows if method works)
const testResult = await supabaseClient.auth.setSession({
  access_token: 'test',
  refresh_token: 'test'
});

console.log('setSession test:', {
  error: testResult.error?.message || 'No error',
  hasData: !!testResult.data
});
```

#### 4. Test Full Login Flow

```javascript
// Full login test with detailed logging
async function testLogin() {
  console.log('🧪 Starting login test...');
  
  // Step 1: Call backend login
  const response = await fetch('https://whciysmiwquorpjmxfkm.supabase.co/functions/v1/make-server-4f5152ab/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndoY2l5c21pd3F1b3Jwam14ZmttIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzIxMDgwMTgsImV4cCI6MjA0NzY4NDAxOH0.wc-d0DKXDVfHrJ7wOWNyLg_nKBzI9E6LWcMJkKE1DcY'
    },
    body: JSON.stringify({
      email: 'mellanda.kurniawati@teacher.com',
      password: 'queez2521'
    })
  });
  
  const result = await response.json();
  console.log('1️⃣ Backend login response:', result);
  
  if (!result.success) {
    console.error('❌ Login failed:', result.message);
    return;
  }
  
  // Step 2: Set session
  const { data: sessionData, error: sessionError } = await supabaseClient.auth.setSession({
    access_token: result.data.access_token,
    refresh_token: result.data.refresh_token
  });
  
  console.log('2️⃣ setSession result:', {
    error: sessionError?.message || 'none',
    hasSession: !!sessionData.session,
    hasUser: !!sessionData.user
  });
  
  // Step 3: Wait for persistence
  await new Promise(r => setTimeout(r, 200));
  
  // Step 4: Verify session
  const { data: { session: verifySession } } = await supabaseClient.auth.getSession();
  console.log('3️⃣ Session verification:', {
    hasSession: !!verifySession,
    hasAccessToken: !!verifySession?.access_token,
    userId: verifySession?.user?.id,
    expiresAt: verifySession?.expires_at
  });
  
  // Step 5: Check localStorage
  const storedToken = localStorage.getItem('queez-auth-token');
  console.log('4️⃣ localStorage check:', {
    hasStoredToken: !!storedToken,
    tokenPreview: storedToken ? storedToken.substring(0, 100) + '...' : 'none'
  });
  
  if (verifySession?.access_token) {
    console.log('✅ LOGIN TEST PASSED - Session persisted successfully!');
  } else {
    console.error('❌ LOGIN TEST FAILED - Session not persisted!');
  }
}

// Run the test
testLogin();
```

### Expected Console Output (Success)

```
🧪 Starting login test...
1️⃣ Backend login response: { success: true, data: { access_token: '...', refresh_token: '...', user: {...} } }
2️⃣ setSession result: { error: 'none', hasSession: true, hasUser: true }
3️⃣ Session verification: { hasSession: true, hasAccessToken: true, userId: '...', expiresAt: '...' }
4️⃣ localStorage check: { hasStoredToken: true, tokenPreview: '{"access_token":"eyJ...' }
✅ LOGIN TEST PASSED - Session persisted successfully!
```

### Common Issues & Solutions

#### Issue A: Backend Returns 401 on Login
**Symptom:**
```
❌ Login failed: Invalid email or password
```

**Solution:**
1. Run seeding manually:
   ```javascript
   fetch('https://whciysmiwquorpjmxfkm.supabase.co/functions/v1/make-server-4f5152ab/auth/seed-demo-users', { method: 'POST' })
   ```

2. Users might not exist in Supabase Auth yet

#### Issue B: setSession Returns Error
**Symptom:**
```
2️⃣ setSession result: { error: 'Invalid session', hasSession: false }
```

**Solution:**
- Tokens might be malformed
- Check if backend is returning valid JWT tokens

#### Issue C: Session Not in localStorage
**Symptom:**
```
4️⃣ localStorage check: { hasStoredToken: false }
```

**Solution:**
1. Check if localStorage is blocked (private browsing)
2. Check browser console for errors
3. Verify Supabase client config has `persistSession: true`

#### Issue D: Session Exists But getSession() Returns Null
**Symptom:**
```
3️⃣ Session verification: { hasSession: false, hasAccessToken: false }
4️⃣ localStorage check: { hasStoredToken: true }
```

**Solution:**
- Session is stored but not loaded properly
- Try clearing localStorage and login again
- Might be a token expiry issue

### Manual Seed via Backend

If automatic seeding doesn't work:

```bash
# Using curl
curl -X POST https://whciysmiwquorpjmxfkm.supabase.co/functions/v1/make-server-4f5152ab/auth/seed-demo-users

# Or via browser fetch
fetch('https://whciysmiwquorpjmxfkm.supabase.co/functions/v1/make-server-4f5152ab/auth/seed-demo-users', {
  method: 'POST'
}).then(r => r.json()).then(console.log);
```

Expected response:
```json
{
  "success": true,
  "message": "Demo users seeded successfully. Use: mellanda.kurniawati@teacher.com / queez2521"
}
```

### Clear Everything & Restart

If all else fails:

```javascript
// 1. Clear all storage
localStorage.clear();
sessionStorage.clear();

// 2. Clear Supabase session
await supabaseClient.auth.signOut();

// 3. Reload page
location.reload();

// 4. Try login again
```

---

**Created:** November 21, 2024
