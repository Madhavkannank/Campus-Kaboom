import { 
  collection, 
  doc, 
  getDoc, 
  getDocs,
  setDoc, 
  updateDoc, 
  addDoc, 
  deleteDoc,
  query, 
  where, 
  orderBy, 
  limit,
  onSnapshot,
  serverTimestamp,
  increment,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import { DATABASE_COLLECTIONS } from './databaseStructure';

// ==================== USER MANAGEMENT ====================
export const createUserProfile = async (user) => {
  try {
    const userRef = doc(db, DATABASE_COLLECTIONS.USERS, user.uid);
    const userData = {
      uid: user.uid,
      email: user.email,
      name: user.displayName || user.email,
      phoneNumber: '',
      avatar: (user.displayName || user.email).substring(0, 2).toUpperCase(),
      isMentor: false,
      isVerifiedMentor: false,
      verificationScore: 0,
      sessionsTaught: 0,
      sessionsAttended: 0,
      totalRating: 0,
      ratingCount: 0,
      coins: 0,
      level: 1,
      bio: '',
      subjects: [],
      availability: {},
      profileComplete: false,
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
    const userRef = doc(db, DATABASE_COLLECTIONS.USERS, userId);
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
    const userRef = doc(db, DATABASE_COLLECTIONS.USERS, userId);
    await updateDoc(userRef, {
      ...updates,
      lastActive: serverTimestamp()
    });
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
};

// ==================== COMMUNITY MANAGEMENT ====================
export const createCommunity = async (communityData) => {
  try {
    const communitiesRef = collection(db, DATABASE_COLLECTIONS.COMMUNITIES);
    const community = {
      ...communityData,
      memberCount: 0,
      materialCount: 0,
      isPublic: true,
      rules: [],
      tags: [],
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    
    const docRef = await addDoc(communitiesRef, community);
    return docRef.id;
  } catch (error) {
    console.error('Error creating community:', error);
    throw error;
  }
};

export const getCommunities = async () => {
  try {
    const communitiesRef = collection(db, DATABASE_COLLECTIONS.COMMUNITIES);
    const q = query(
      communitiesRef,
      where('isActive', '==', true),
      orderBy('memberCount', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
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
    // Add user to community members
    const memberRef = doc(db, DATABASE_COLLECTIONS.COMMUNITY_MEMBERS, `${communityId}_${userId}`);
    await setDoc(memberRef, {
      communityId,
      userId,
      role: 'member',
      joinedAt: serverTimestamp(),
      lastActive: serverTimestamp(),
      contributionScore: 0,
      materialsShared: 0,
      messagesCount: 0,
      isActive: true
    });

    // Update community member count
    const communityRef = doc(db, DATABASE_COLLECTIONS.COMMUNITIES, communityId);
    await updateDoc(communityRef, {
      memberCount: increment(1)
    });

    // Update user's communities
    const userRef = doc(db, DATABASE_COLLECTIONS.USERS, userId);
    await updateDoc(userRef, {
      communitiesJoined: arrayUnion(communityId)
    });

  } catch (error) {
    console.error('Error joining community:', error);
    throw error;
  }
};

export const leaveCommunity = async (userId, communityId) => {
  try {
    // Remove user from community members
    const memberRef = doc(db, DATABASE_COLLECTIONS.COMMUNITY_MEMBERS, `${communityId}_${userId}`);
    await deleteDoc(memberRef);

    // Update community member count
    const communityRef = doc(db, DATABASE_COLLECTIONS.COMMUNITIES, communityId);
    await updateDoc(communityRef, {
      memberCount: increment(-1)
    });

    // Update user's communities
    const userRef = doc(db, DATABASE_COLLECTIONS.USERS, userId);
    await updateDoc(userRef, {
      communitiesJoined: arrayRemove(communityId)
    });

  } catch (error) {
    console.error('Error leaving community:', error);
    throw error;
  }
};

export const getUserCommunities = async (userId) => {
  try {
    const membersRef = collection(db, DATABASE_COLLECTIONS.COMMUNITY_MEMBERS);
    const q = query(
      membersRef,
      where('userId', '==', userId),
      where('isActive', '==', true)
    );
    
    const querySnapshot = await getDocs(q);
    const communityIds = querySnapshot.docs.map(doc => doc.data().communityId);
    
    if (communityIds.length === 0) return [];
    
    const communitiesRef = collection(db, DATABASE_COLLECTIONS.COMMUNITIES);
    const communityQuery = query(
      communitiesRef,
      where('__name__', 'in', communityIds)
    );
    
    const communitySnapshot = await getDocs(communityQuery);
    return communitySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting user communities:', error);
    throw error;
  }
};

// ==================== MATERIAL MANAGEMENT ====================
export const shareMaterial = async (materialData) => {
  try {
    const materialsRef = collection(db, DATABASE_COLLECTIONS.MATERIALS);
    const material = {
      ...materialData,
      likes: 0,
      downloads: 0,
      views: 0,
      isApproved: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    
    const docRef = await addDoc(materialsRef, material);
    
    // Update community material count
    const communityRef = doc(db, DATABASE_COLLECTIONS.COMMUNITIES, materialData.communityId);
    await updateDoc(communityRef, {
      materialCount: increment(1)
    });

    // Update user's material count
    const memberRef = doc(db, DATABASE_COLLECTIONS.COMMUNITY_MEMBERS, `${materialData.communityId}_${materialData.authorId}`);
    await updateDoc(memberRef, {
      materialsShared: increment(1),
      contributionScore: increment(10)
    });

    return docRef.id;
  } catch (error) {
    console.error('Error sharing material:', error);
    throw error;
  }
};

export const getCommunityMaterials = async (communityId) => {
  try {
    const materialsRef = collection(db, DATABASE_COLLECTIONS.MATERIALS);
    const q = query(
      materialsRef,
      where('communityId', '==', communityId),
      where('isApproved', '==', true),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting community materials:', error);
    throw error;
  }
};

export const likeMaterial = async (materialId, userId) => {
  try {
    const materialRef = doc(db, DATABASE_COLLECTIONS.MATERIALS, materialId);
    await updateDoc(materialRef, {
      likes: increment(1)
    });
  } catch (error) {
    console.error('Error liking material:', error);
    throw error;
  }
};

// ==================== CHAT MANAGEMENT ====================
export const createChatRoom = async (roomData) => {
  try {
    const roomsRef = collection(db, DATABASE_COLLECTIONS.CHAT_ROOMS);
    const room = {
      ...roomData,
      memberCount: 0,
      lastMessage: null,
      lastMessageAt: null,
      isActive: true,
      createdAt: serverTimestamp(),
      settings: {}
    };
    
    const docRef = await addDoc(roomsRef, room);
    return docRef.id;
  } catch (error) {
    console.error('Error creating chat room:', error);
    throw error;
  }
};

export const getChatRooms = async (communityId = null) => {
  try {
    const roomsRef = collection(db, DATABASE_COLLECTIONS.CHAT_ROOMS);
    let q;
    
    if (communityId) {
      q = query(
        roomsRef,
        where('communityId', '==', communityId),
        where('isActive', '==', true),
        orderBy('lastMessageAt', 'desc')
      );
    } else {
      q = query(
        roomsRef,
        where('isActive', '==', true),
        orderBy('lastMessageAt', 'desc')
      );
    }
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting chat rooms:', error);
    throw error;
  }
};

export const sendMessage = async (messageData) => {
  try {
    const messagesRef = collection(db, DATABASE_COLLECTIONS.MESSAGES);
    const message = {
      ...messageData,
      edited: false,
      reactions: {},
      readBy: [],
      isDeleted: false,
      timestamp: serverTimestamp()
    };
    
    const docRef = await addDoc(messagesRef, message);
    
    // Update chat room last message
    const roomRef = doc(db, DATABASE_COLLECTIONS.CHAT_ROOMS, messageData.roomId);
    await updateDoc(roomRef, {
      lastMessage: {
        text: messageData.text,
        senderName: messageData.senderName,
        timestamp: message.timestamp
      },
      lastMessageAt: serverTimestamp()
    });

    return docRef.id;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

export const getMessages = async (roomId, limitCount = 50) => {
  try {
    const messagesRef = collection(db, DATABASE_COLLECTIONS.MESSAGES);
    const q = query(
      messagesRef,
      where('roomId', '==', roomId),
      where('isDeleted', '==', false),
      orderBy('timestamp', 'desc'),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })).reverse(); // Reverse to show oldest first
  } catch (error) {
    console.error('Error getting messages:', error);
    throw error;
  }
};

// ==================== NOTIFICATION MANAGEMENT ====================
export const createNotification = async (notificationData) => {
  try {
    const notificationsRef = collection(db, DATABASE_COLLECTIONS.NOTIFICATIONS);
    const notification = {
      ...notificationData,
      read: false,
      priority: 'medium',
      createdAt: serverTimestamp()
    };
    
    const docRef = await addDoc(notificationsRef, notification);
    return docRef.id;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

export const getUserNotifications = async (userId) => {
  try {
    const notificationsRef = collection(db, DATABASE_COLLECTIONS.NOTIFICATIONS);
    const q = query(
      notificationsRef,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting notifications:', error);
    throw error;
  }
};

export const markNotificationAsRead = async (notificationId) => {
  try {
    const notificationRef = doc(db, DATABASE_COLLECTIONS.NOTIFICATIONS, notificationId);
    await updateDoc(notificationRef, {
      read: true,
      readAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
};

// ==================== REAL-TIME LISTENERS ====================
export const subscribeToMessages = (roomId, callback) => {
  const messagesRef = collection(db, DATABASE_COLLECTIONS.MESSAGES);
  const q = query(
    messagesRef,
    where('roomId', '==', roomId),
    where('isDeleted', '==', false),
    orderBy('timestamp', 'asc')
  );
  
  return onSnapshot(q, callback);
};

export const subscribeToNotifications = (userId, callback) => {
  const notificationsRef = collection(db, DATABASE_COLLECTIONS.NOTIFICATIONS);
  const q = query(
    notificationsRef,
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(20)
  );
  
  return onSnapshot(q, callback);
};

export const subscribeToCommunityMaterials = (communityId, callback) => {
  const materialsRef = collection(db, DATABASE_COLLECTIONS.MATERIALS);
  const q = query(
    materialsRef,
    where('communityId', '==', communityId),
    where('isApproved', '==', true),
    orderBy('createdAt', 'desc')
  );
  
  return onSnapshot(q, callback);
};

// ==================== SESSION MANAGEMENT ====================
export const createSession = async (sessionData) => {
  try {
    const sessionsRef = collection(db, DATABASE_COLLECTIONS.SESSIONS);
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
    const sessionsRef = collection(db, DATABASE_COLLECTIONS.SESSIONS);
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
    const sessionRef = doc(db, DATABASE_COLLECTIONS.SESSIONS, sessionId);
    await updateDoc(sessionRef, updates);
  } catch (error) {
    console.error('Error updating session:', error);
    throw error;
  }
};
