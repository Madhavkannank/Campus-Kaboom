import { 
  collection, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  serverTimestamp,
  deleteDoc
} from 'firebase/firestore';
import { db } from './firebaseConfig';

// User Management
export const createUserProfile = async (user) => {
  try {
    const userRef = doc(db, 'users', user.uid);
    const userData = {
      uid: user.uid,
      email: user.email,
      name: user.displayName || user.email,
      phoneNumber: '',
      isMentor: false,
      isVerifiedMentor: false,
      sessionsTaught: 0,
      sessionsAttended: 0,
      communitiesJoined: [],
      createdAt: serverTimestamp(),
      lastActive: serverTimestamp()
    };
    
    await setDoc(userRef, userData);
    return userData;
  } catch (error) {
    console.error('Error creating user profile:', error);
    throw error;
  }
};

export const getUserProfile = async (userId) => {
  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      return userSnap.data();
    } else {
      return null;
    }
  } catch (error) {
    console.error('Error getting user profile:', error);
    throw error;
  }
};

export const updateUserProfile = async (userId, updates) => {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      ...updates,
      lastActive: serverTimestamp()
    });
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
};

// Sessions Management
export const createSession = async (sessionData) => {
  try {
    const sessionsRef = collection(db, 'sessions');
    const session = {
      ...sessionData,
      createdAt: serverTimestamp(),
      status: 'pending'
    };
    
    const docRef = await addDoc(sessionsRef, session);
    return docRef.id;
  } catch (error) {
    console.error('Error creating session:', error);
    throw error;
  }
};

export const getUserSessions = async (userId) => {
  try {
    const sessionsRef = collection(db, 'sessions');
    const q = query(
      sessionsRef,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting user sessions:', error);
    throw error;
  }
};

export const updateSession = async (sessionId, updates) => {
  try {
    const sessionRef = doc(db, 'sessions', sessionId);
    await updateDoc(sessionRef, updates);
  } catch (error) {
    console.error('Error updating session:', error);
    throw error;
  }
};

// Communities Management
export const getCommunities = async () => {
  try {
    const communitiesRef = collection(db, 'communities');
    const querySnapshot = await getDocs(communitiesRef);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting communities:', error);
    throw error;
  }
};

export const joinCommunity = async (userId, communityId) => {
  try {
    const communityRef = doc(db, 'communities', communityId);
    const communitySnap = await getDoc(communityRef);
    
    if (communitySnap.exists()) {
      const communityData = communitySnap.data();
      const updatedMembers = [...(communityData.members || []), userId];
      
      await updateDoc(communityRef, {
        members: updatedMembers,
        memberCount: updatedMembers.length
      });
    }
  } catch (error) {
    console.error('Error joining community:', error);
    throw error;
  }
};

// Messages Management
export const sendMessage = async (messageData) => {
  try {
    const messagesRef = collection(db, 'messages');
    const message = {
      ...messageData,
      timestamp: serverTimestamp(),
      read: false
    };
    
    const docRef = await addDoc(messagesRef, message);
    return docRef.id;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

export const getMessages = async (roomId) => {
  try {
    const messagesRef = collection(db, 'messages');
    const q = query(
      messagesRef,
      where('room', '==', roomId),
      orderBy('timestamp', 'asc')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting messages:', error);
    throw error;
  }
};

// Real-time listeners
export const subscribeToUserSessions = (userId, callback) => {
  const sessionsRef = collection(db, 'sessions');
  const q = query(
    sessionsRef,
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  
  return onSnapshot(q, callback);
};

export const subscribeToMessages = (roomId, callback) => {
  const messagesRef = collection(db, 'messages');
  const q = query(
    messagesRef,
    where('room', '==', roomId),
    orderBy('timestamp', 'asc')
  );
  
  return onSnapshot(q, callback);
};
