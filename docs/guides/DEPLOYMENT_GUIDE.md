# CampusKaboom Firebase Deployment Guide

## Prerequisites
- Node.js installed
- Firebase CLI installed (`npm install -g firebase-tools`)
- Git repository set up

## Step-by-Step Deployment Process

### 1. Install Firebase CLI
```bash
npm install -g firebase-tools
```

### 2. Login to Firebase
```bash
firebase login
```

### 3. Initialize Firebase in your project
```bash
firebase init
```
Select:
- ✅ Hosting
- ✅ Firestore
- ✅ Authentication

### 4. Build your React app
```bash
npm run build
```

### 5. Deploy to Firebase
```bash
firebase deploy
```

### 6. Set up Environment Variables (Optional)
Create `.env.local` file:
```
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
```

## Firebase Console Setup

### 1. Authentication Setup
- Go to Firebase Console → Authentication → Sign-in method
- Enable Email/Password
- Enable Google
- Add your domain to authorized domains

### 2. Firestore Database Setup
- Go to Firebase Console → Firestore Database
- Create database in test mode
- Set up security rules (see firebaseService.js)

### 3. Hosting Setup
- Go to Firebase Console → Hosting
- Connect your domain (optional)
- Set up custom domain (optional)

## Security Rules for Firestore

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    match /sessions/{sessionId} {
      allow read, write: if request.auth != null && 
        (resource.data.userId == request.auth.uid || 
         request.auth.uid in resource.data.participants);
    }
    
    match /communities/{communityId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        request.auth.uid in resource.data.members;
    }
    
    match /messages/{messageId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Continuous Deployment Setup

### 1. GitHub Actions (Optional)
Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Firebase
on:
  push:
    branches: [ main ]
jobs:
  build_and_deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
    - name: Install dependencies
      run: npm install
    - name: Build
      run: npm run build
    - name: Deploy to Firebase
      uses: FirebaseExtended/action-hosting-deploy@v0
      with:
        repoToken: '${{ secrets.GITHUB_TOKEN }}'
        firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT }}'
        channelId: live
        projectId: campuskaboom-2
```

## Troubleshooting

### Common Issues:
1. **Build fails**: Check for TypeScript errors
2. **Deployment fails**: Verify Firebase project ID
3. **Authentication issues**: Check Firebase config
4. **Database permission errors**: Verify security rules

### Useful Commands:
```bash
# Check Firebase status
firebase projects:list

# View logs
firebase hosting:channel:open

# Rollback deployment
firebase hosting:rollback

# Clear cache
firebase hosting:channel:delete live
```

## Production Checklist
- [ ] Security rules configured
- [ ] Authentication methods enabled
- [ ] Custom domain configured (optional)
- [ ] SSL certificate active
- [ ] Analytics enabled (optional)
- [ ] Performance monitoring set up
- [ ] Error tracking configured
