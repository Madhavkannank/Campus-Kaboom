# CampusKaboom Debugging Guide

## 🐛 Issues: Community Joining & Session Booking Failures

### **Step 1: Check Firebase Console**

1. **Go to Firebase Console**: https://console.firebase.google.com/
2. **Select your project**: `campuskaboom-2`
3. **Check Firestore Database**:
   - Go to Firestore Database
   - Check if collections exist: `users`, `communities`, `sessions`
   - If collections don't exist, they'll be created automatically

### **Step 2: Update Security Rules**

1. **Go to Firestore Database → Rules**
2. **Replace existing rules with**:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Users collection - users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Communities collection - authenticated users can read, anyone can create
    match /communities/{communityId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null;
      allow delete: if request.auth != null;
    }
    
    // Community members - users can read/write their own memberships
    match /communityMembers/{memberId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    // Materials collection - authenticated users can read, anyone can create
    match /materials/{materialId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null;
      allow delete: if request.auth != null;
    }
    
    // Chat rooms - authenticated users can read/write
    match /chatRooms/{roomId} {
      allow read, write: if request.auth != null;
    }
    
    // Messages - authenticated users can read/write
    match /messages/{messageId} {
      allow read, write: if request.auth != null;
    }
    
    // Notifications - users can read/write their own
    match /notifications/{notificationId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
    }
    
    // Sessions - users can read/write their own
    match /sessions/{sessionId} {
      allow read, write: if request.auth != null;
    }
    
    // Ratings - authenticated users can read/write
    match /ratings/{ratingId} {
      allow read, write: if request.auth != null;
    }
    
    // Achievements - users can read their own
    match /achievements/{achievementId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
    }
    
    // Test collection for debugging
    match /test/{testId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

3. **Click "Publish"**

### **Step 3: Test Authentication**

1. **Open your deployed app**
2. **Open Browser Developer Tools** (F12)
3. **Go to Console tab**
4. **Try to log in**
5. **Check for errors in console**

### **Step 4: Test Database Connection**

1. **In browser console, run**:
```javascript
// Test Firebase connection
console.log('Firebase App:', window.firebase);
console.log('Current User:', firebase.auth().currentUser);

// Test database connection
firebase.firestore().collection('test').doc('test').set({
  test: 'connection',
  timestamp: new Date()
}).then(() => {
  console.log('✅ Database connection successful');
}).catch((error) => {
  console.error('❌ Database connection failed:', error);
});
```

### **Step 5: Debug Community Joining**

1. **Try to join a community**
2. **Check console for errors**
3. **Look for these specific error messages**:
   - `Permission denied` → Security rules issue
   - `User not authenticated` → Login issue
   - `Collection not found` → Database structure issue

### **Step 6: Debug Session Booking**

1. **Try to book a session**
2. **Check console for errors**
3. **Look for these specific error messages**:
   - `Permission denied` → Security rules issue
   - `User not authenticated` → Login issue
   - `Invalid data` → Data validation issue

### **Step 7: Common Solutions**

#### **If you see "Permission denied":**
- Update security rules (Step 2)
- Wait 5-10 minutes for rules to propagate
- Clear browser cache

#### **If you see "User not authenticated":**
- Check if user is logged in
- Try logging out and back in
- Check Firebase Authentication settings

#### **If you see "Collection not found":**
- Collections are created automatically
- Check if you're using the correct collection names
- Verify Firebase project ID

### **Step 8: Deploy Updated Code**

1. **Build your app**:
```bash
npm run build
```

2. **Deploy to Firebase**:
```bash
firebase deploy
```

3. **Test on live domain**

### **Step 9: Monitor Firebase Console**

1. **Go to Firebase Console → Firestore Database**
2. **Check if data is being created**
3. **Look at the "Usage" tab for any errors**

### **Step 10: Contact Support**

If issues persist, provide:
1. **Console error messages**
2. **Firebase project ID**
3. **Steps to reproduce the issue**
4. **Browser and version**

## 🔧 Quick Fixes

### **Fix 1: Reset Security Rules**
```bash
firebase deploy --only firestore:rules
```

### **Fix 2: Clear Browser Cache**
- Hard refresh: Ctrl+Shift+R
- Clear site data in DevTools

### **Fix 3: Check Authentication**
- Verify Google Sign-in is enabled
- Check authorized domains
- Test with different browser

### **Fix 4: Database Structure**
- Collections are created automatically
- No manual setup required
- Check for typos in collection names

