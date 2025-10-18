// Firebase Debug Helper
// Add this to your browser console to debug Firebase issues

// Debug Firebase connection
console.log('=== Firebase Debug ===');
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

// Test authentication
if (firebase.auth().currentUser) {
  console.log('✅ User authenticated:', firebase.auth().currentUser.uid);
} else {
  console.log('❌ User not authenticated');
}

// Test community creation
const testCommunity = {
  name: 'Test Community',
  description: 'Debug test',
  memberCount: 0,
  materialCount: 0,
  isPublic: true,
  rules: [],
  tags: [],
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
};

firebase.firestore().collection('communities').add(testCommunity)
  .then((docRef) => {
    console.log('✅ Community creation successful:', docRef.id);
  })
  .catch((error) => {
    console.error('❌ Community creation failed:', error);
  });

