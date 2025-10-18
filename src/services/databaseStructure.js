// CampusKaboom Firestore Database Structure
// This file defines the complete database schema and collections

export const DATABASE_COLLECTIONS = {
  USERS: 'users',
  SESSIONS: 'sessions',
  COMMUNITIES: 'communities',
  COMMUNITY_MEMBERS: 'communityMembers',
  MATERIALS: 'materials',
  CHAT_ROOMS: 'chatRooms',
  MESSAGES: 'messages',
  NOTIFICATIONS: 'notifications',
  RATINGS: 'ratings',
  ACHIEVEMENTS: 'achievements'
};

// User Collection Structure
export const USER_SCHEMA = {
  uid: 'string',
  email: 'string',
  name: 'string',
  phoneNumber: 'string',
  avatar: 'string',
  isMentor: 'boolean',
  isVerifiedMentor: 'boolean',
  verificationScore: 'number',
  sessionsTaught: 'number',
  sessionsAttended: 'number',
  totalRating: 'number',
  ratingCount: 'number',
  coins: 'number',
  level: 'number',
  bio: 'string',
  subjects: 'array',
  availability: 'object',
  createdAt: 'timestamp',
  lastActive: 'timestamp',
  profileComplete: 'boolean'
};

// Community Collection Structure
export const COMMUNITY_SCHEMA = {
  id: 'string',
  name: 'string',
  description: 'string',
  category: 'string',
  icon: 'string',
  color: 'string',
  memberCount: 'number',
  materialCount: 'number',
  isPublic: 'boolean',
  rules: 'array',
  tags: 'array',
  createdBy: 'string',
  createdAt: 'timestamp',
  updatedAt: 'timestamp',
  isActive: 'boolean'
};

// Community Members Collection Structure
export const COMMUNITY_MEMBER_SCHEMA = {
  communityId: 'string',
  userId: 'string',
  role: 'string', // 'admin', 'moderator', 'member'
  joinedAt: 'timestamp',
  lastActive: 'timestamp',
  contributionScore: 'number',
  materialsShared: 'number',
  messagesCount: 'number',
  isActive: 'boolean'
};

// Materials Collection Structure
export const MATERIAL_SCHEMA = {
  id: 'string',
  title: 'string',
  description: 'string',
  type: 'string', // 'document', 'video', 'link', 'code', 'image'
  url: 'string',
  fileSize: 'number',
  communityId: 'string',
  authorId: 'string',
  authorName: 'string',
  tags: 'array',
  category: 'string',
  difficulty: 'string', // 'beginner', 'intermediate', 'advanced'
  likes: 'number',
  downloads: 'number',
  views: 'number',
  isApproved: 'boolean',
  createdAt: 'timestamp',
  updatedAt: 'timestamp'
};

// Chat Rooms Collection Structure
export const CHAT_ROOM_SCHEMA = {
  id: 'string',
  name: 'string',
  description: 'string',
  type: 'string', // 'community', 'private', 'group'
  communityId: 'string', // null for private/group chats
  memberCount: 'number',
  lastMessage: 'object',
  lastMessageAt: 'timestamp',
  isActive: 'boolean',
  createdBy: 'string',
  createdAt: 'timestamp',
  settings: 'object'
};

// Messages Collection Structure
export const MESSAGE_SCHEMA = {
  id: 'string',
  roomId: 'string',
  senderId: 'string',
  senderName: 'string',
  senderAvatar: 'string',
  text: 'string',
  type: 'string', // 'text', 'image', 'file', 'system'
  attachments: 'array',
  replyTo: 'string', // message ID being replied to
  edited: 'boolean',
  editedAt: 'timestamp',
  reactions: 'object', // {emoji: [userId1, userId2]}
  readBy: 'array', // [{userId, readAt}]
  timestamp: 'timestamp',
  isDeleted: 'boolean'
};

// Notifications Collection Structure
export const NOTIFICATION_SCHEMA = {
  id: 'string',
  userId: 'string',
  type: 'string', // 'session', 'community', 'message', 'achievement', 'system'
  title: 'string',
  message: 'string',
  data: 'object', // additional data for the notification
  read: 'boolean',
  readAt: 'timestamp',
  createdAt: 'timestamp',
  priority: 'string' // 'low', 'medium', 'high'
};

// Ratings Collection Structure
export const RATING_SCHEMA = {
  id: 'string',
  raterId: 'string',
  rateeId: 'string',
  sessionId: 'string',
  rating: 'number', // 1-5
  comment: 'string',
  category: 'string', // 'teaching', 'communication', 'knowledge'
  createdAt: 'timestamp'
};

// Achievements Collection Structure
export const ACHIEVEMENT_SCHEMA = {
  id: 'string',
  userId: 'string',
  type: 'string', // 'sessions_taught', 'community_contributor', 'helpful_mentor'
  title: 'string',
  description: 'string',
  icon: 'string',
  points: 'number',
  unlockedAt: 'timestamp',
  isVisible: 'boolean'
};

// Database Helper Functions
export const createUserDocument = (userData) => {
  return {
    ...userData,
    sessionsTaught: 0,
    sessionsAttended: 0,
    totalRating: 0,
    ratingCount: 0,
    coins: 0,
    level: 1,
    subjects: [],
    availability: {},
    profileComplete: false,
    createdAt: new Date(),
    lastActive: new Date()
  };
};

export const createCommunityDocument = (communityData) => {
  return {
    ...communityData,
    memberCount: 0,
    materialCount: 0,
    isPublic: true,
    rules: [],
    tags: [],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  };
};

export const createMaterialDocument = (materialData) => {
  return {
    ...materialData,
    likes: 0,
    downloads: 0,
    views: 0,
    isApproved: false,
    createdAt: new Date(),
    updatedAt: new Date()
  };
};

export const createMessageDocument = (messageData) => {
  return {
    ...messageData,
    edited: false,
    reactions: {},
    readBy: [],
    isDeleted: false,
    timestamp: new Date()
  };
};

export const createNotificationDocument = (notificationData) => {
  return {
    ...notificationData,
    read: false,
    priority: 'medium',
    createdAt: new Date()
  };
};
