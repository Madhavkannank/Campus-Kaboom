import React, { useState, useEffect } from "react";
// import "./custom.css";
import { User, BookOpen, Users, MessageSquare, Coins, Star, Clock, Search, Bell, Settings, LogOut, Calendar, Award, TrendingUp } from "lucide-react";
import { auth, db } from "../services/firebaseConfig";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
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
import {
  createUserProfile,
  getUserProfile,
  updateUserProfile,
  createSession,
  getUserSessions,
  updateSession,
  getCommunities,
  joinCommunity,
  getUserCommunities,
  shareMaterial,
  getCommunityMaterials,
  likeMaterial,
  getChatRooms,
  sendMessage as sendMessageToDB,
  getMessages,
  createNotification,
  getUserNotifications,
  markNotificationAsRead,
  subscribeToMessages,
  subscribeToNotifications,
  subscribeToCommunityMaterials
} from "../services/firebaseServiceEnhanced";

function CampusKaboom() {
  const navigate = useNavigate();
  const [isMentor, setIsMentor] = useState(false);
  const [subject, setSubject] = useState("");
  const [menu, setMenu] = useState("dashboard");
  const [bookings, setBookings] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [messages, setMessages] = useState([]);
  const [sessionsTaught, setSessionsTaught] = useState(0);
  const [chatInput, setChatInput] = useState("");
  const [user, setUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sharedMaterials, setSharedMaterials] = useState([]);
  const [selectedCommunity, setSelectedCommunity] = useState(null);
  const [selectedChat, setSelectedChat] = useState("general");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isVerifiedMentor, setIsVerifiedMentor] = useState(false);
  const [ratings, setRatings] = useState({});

  const [isLoading, setIsLoading] = useState(true);

  // Load real-time data when user logs in
  useEffect(() => {
    if (user?.uid) {
      // Load user communities
      const loadUserCommunities = async () => {
        try {
          const userCommunities = await getUserCommunities(user.uid);
          setCommunities(userCommunities.map(community => community.name));
        } catch (error) {
          console.error('Error loading user communities:', error);
        }
      };

      // Load notifications
      const loadNotifications = async () => {
        try {
          const userNotifications = await getUserNotifications(user.uid);
          setNotifications(userNotifications);
        } catch (error) {
          console.error('Error loading notifications:', error);
        }
      };

      loadUserCommunities();
      loadNotifications();

      // Set up real-time listeners
      const unsubscribeNotifications = subscribeToNotifications(user.uid, (snapshot) => {
        const notificationsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setNotifications(notificationsData);
      });

      return () => {
        unsubscribeNotifications();
      };
    }
  }, [user?.uid]);

  // Firebase authentication state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log('Auth state changed:', firebaseUser);
      setIsLoading(false);
      
      if (firebaseUser) {
        try {
          console.log('User authenticated:', firebaseUser.uid);
          
          // Set basic user data immediately
          const basicUserData = {
            uid: firebaseUser.uid,
            name: firebaseUser.displayName || firebaseUser.email,
            avatar: (firebaseUser.displayName || firebaseUser.email).substring(0, 2).toUpperCase(),
            email: firebaseUser.email,
            phoneNumber: '',
            isMentor: false,
            isVerifiedMentor: false
          };
          
          setUser(basicUserData);
          console.log('Basic user data set:', basicUserData);
          
          // Try to get existing user profile (non-blocking)
          try {
            const userProfile = await getUserProfile(firebaseUser.uid);
            if (userProfile) {
              console.log('User profile found:', userProfile);
              setUser({ 
                ...basicUserData,
                phoneNumber: userProfile.phoneNumber || '',
                isMentor: userProfile.isMentor || false,
                isVerifiedMentor: userProfile.isVerifiedMentor || false
              });
              setIsMentor(userProfile.isMentor || false);
              setIsVerifiedMentor(userProfile.isVerifiedMentor || false);
              setPhoneNumber(userProfile.phoneNumber || '');
            } else {
              console.log('No user profile found, creating one...');
              // Create user profile (non-blocking)
              createUserProfile(firebaseUser).catch(error => {
                console.error('Error creating user profile:', error);
              });
            }
          } catch (profileError) {
            console.error('Error loading user profile:', profileError);
            // Continue with basic user data
          }
          
          // Load user sessions (non-blocking)
          try {
            const userSessions = await getUserSessions(firebaseUser.uid);
            setBookings(userSessions);
            console.log('User sessions loaded:', userSessions.length);
          } catch (sessionError) {
            console.error('Error loading user sessions:', sessionError);
            // Continue without sessions
          }
          
        } catch (error) {
          console.error('Error in auth state change:', error);
          // Set basic user data even if there's an error
          setUser({ 
            uid: firebaseUser.uid,
            name: firebaseUser.displayName || firebaseUser.email, 
            avatar: (firebaseUser.displayName || firebaseUser.email).substring(0, 2).toUpperCase(),
            email: firebaseUser.email,
            phoneNumber: '',
            isMentor: false,
            isVerifiedMentor: false
          });
        }
      } else {
        console.log('User not authenticated');
        setUser(null);
        // Only redirect if not loading
        if (!isLoading) {
          navigate("/");
        }
      }
    });

    return () => unsubscribe();
  }, [navigate, isLoading]);

  // Sample data for enhanced functionality
  const sampleMentors = [];
  const sampleStudents = [];
  const chatRooms = [];

  // Rate a person
  const ratePerson = (personName, rating) => {
    if (rating >= 1 && rating <= 5) {
      setRatings(prev => ({
        ...prev,
        [personName]: rating
      }));
      addNotification(`Rated ${personName} ${rating} stars!`, "success");
    }
  };

  // Add notification
  const addNotification = (message, type = "info") => {
    const newNotification = {
      id: Date.now(),
      message,
      type,
      timestamp: new Date().toLocaleTimeString(),
      read: false
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  // Enhanced booking with help-back system and date/time selection
  const handleBooking = async (person, type = "mentor") => {
    console.log('Attempting to book session with:', person);
    console.log('Current user:', user);
    console.log('Auth current user:', auth.currentUser);
    
    if (!isUserAuthenticated()) {
      addNotification("Please log in to book sessions.", "error");
      return;
    }
    
    const selectedDate = prompt("Enter session date (YYYY-MM-DD):");
    const selectedTime = prompt("Enter session time (HH:MM AM/PM):");
    
    if (!selectedDate || !selectedTime) {
      addNotification("Please provide both date and time for the session.", "error");
      return;
    }

    // Validate date format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(selectedDate)) {
      addNotification("Please enter date in YYYY-MM-DD format.", "error");
      return;
    }

    if (window.confirm(`Book a session with ${person.name || person} on ${selectedDate} at ${selectedTime}? You'll need to help back by teaching ${type === "mentor" ? "1" : "2"} session(s) in return.`)) {
      try {
        console.log('Creating session with data:', {
          userId: user.uid,
          mentorName: person.name || person,
          subject: person.subject || subject,
          type,
          date: selectedDate,
          time: selectedTime
        });
        
        const sessionData = {
          userId: user.uid,
          mentorName: person.name || person,
          subject: person.subject || subject,
          type,
          date: selectedDate,
          time: selectedTime,
          status: "confirmed",
          helpBackRequired: type === "mentor" ? 1 : 2,
          isTaught: false
        };
        
        // Try to create session using Firebase service, fallback to direct Firestore
        let sessionId;
        try {
          sessionId = await createSession(sessionData);
          console.log('Session created successfully via service:', sessionId);
        } catch (serviceError) {
          console.log('Service failed, trying direct Firestore:', serviceError);
          // Fallback to direct Firestore
          const sessionsRef = collection(db, 'sessions');
          const docRef = await addDoc(sessionsRef, {
            ...sessionData,
            createdAt: serverTimestamp(),
            status: 'pending'
          });
          sessionId = docRef.id;
          console.log('Session created successfully via direct Firestore:', sessionId);
        }
        
        addNotification(`Session booked with ${person.name} on ${selectedDate} at ${selectedTime}! Remember to help back by teaching ${sessionData.helpBackRequired} session(s).`, "success");
        
        // Refresh bookings
        try {
          const userSessions = await getUserSessions(user.uid);
          setBookings(userSessions);
        } catch (sessionLoadError) {
          console.log('Failed to load sessions via service, trying direct Firestore:', sessionLoadError);
          // Fallback to direct Firestore
          const sessionsRef = collection(db, 'sessions');
          const q = query(sessionsRef, where('userId', '==', user.uid));
          const querySnapshot = await getDocs(q);
          const sessions = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          setBookings(sessions);
        }
        
      } catch (error) {
        console.error('Error creating session:', error);
        console.error('Error details:', error.message, error.code);
        addNotification(`Failed to book session: ${error.message}`, "error");
      }
    }
  };

  // Function to mark a session as taught
  const markSessionAsTaught = async (bookingId) => {
    try {
      await updateSession(bookingId, { isTaught: true });
      
      // Update user profile
      await updateUserProfile(user.uid, {
        sessionsTaught: bookings.filter(booking => booking.isTaught).length + 1
      });
      
      addNotification("Session marked as taught! Great job!", "success");
      
      // Refresh bookings
      const userSessions = await getUserSessions(user.uid);
      setBookings(userSessions);
      
    } catch (error) {
      console.error('Error marking session as taught:', error);
      addNotification("Failed to update session. Please try again.", "error");
    }
  };

  // Simple authentication check
  const isUserAuthenticated = () => {
    return user && user.uid && auth.currentUser;
  };

  // Enhanced community join with better error handling
  const handleJoinCommunity = async (community) => {
    console.log('Attempting to join community:', community);
    console.log('Current user:', user);
    console.log('Auth current user:', auth.currentUser);
    
    if (!isUserAuthenticated()) {
      addNotification("Please log in to join communities.", "error");
      return;
    }
    
    if (!communities.includes(community)) {
      if (window.confirm(`Join community: ${community}?`)) {
        try {
          console.log('Calling joinCommunity with:', user.uid, community);
          
          // First, let's check if the community exists in the database
          const communitiesRef = collection(db, 'communities');
          const q = query(communitiesRef, where('name', '==', community));
          const querySnapshot = await getDocs(q);
          
          let communityId;
          if (querySnapshot.empty) {
            console.log('Community not found in database, creating it...');
            // Create the community if it doesn't exist using the service function
            const createCommunityData = {
              name: community,
              description: `${community} Community`
            };
            communityId = await createCommunity(createCommunityData);
            console.log('Community created with ID:', communityId);
          } else {
            communityId = querySnapshot.docs[0].id;
            console.log('Community found with ID:', communityId);
          }
          
          await joinCommunity(user.uid, communityId);
          setCommunities([...communities, community]);
          addNotification(`Joined ${community}! Welcome to the community.`, "success");
          
          // Create notification for community join
          await createNotification({
            userId: user.uid,
            type: 'community',
            title: 'Community Joined',
            message: `You've successfully joined ${community}`,
            data: { communityId: communityId }
          });
          
        } catch (error) {
          console.error('Error joining community:', error);
          console.error('Error details:', error.message, error.code);
          addNotification(`Failed to join community: ${error.message}`, "error");
        }
      }
    }
  };

  // Share material in community
  const handleShareMaterial = async (community) => {
    const materialTitle = prompt("Enter material title:");
    const materialDescription = prompt("Enter material description:");
    const materialLink = prompt("Enter material link (optional):");
    const materialType = prompt("Enter material type (document/video/link/code):") || "link";
    
    if (materialTitle && materialDescription) {
      try {
        // Get community ID - if community is a string, use it; if it's an object, use the name
        const communityId = typeof community === 'string' ? community : community.name;
        
        const materialData = {
          title: materialTitle,
          description: materialDescription,
          type: materialType,
          url: materialLink,
          communityId: communityId,
          authorId: user.uid,
          authorName: user.name,
          tags: [],
          category: "general",
          difficulty: "intermediate"
        };
        
        await shareMaterial(materialData);
        addNotification(`Material "${materialTitle}" shared in ${communityId}!`, "success");
        
        // Refresh materials if in community view
        if (selectedCommunity && selectedCommunity.name === communityId) {
          const materials = await getCommunityMaterials(communityId);
          setSharedMaterials(materials);
        }
        
      } catch (error) {
        console.error('Error sharing material:', error);
        addNotification("Failed to share material. Please try again.", "error");
      }
    }
  };

  // Enhanced chat with rooms
  const sendMessage = async () => {
    if (chatInput.trim() !== "") {
      try {
        const messageData = {
          roomId: selectedChat,
          senderId: user.uid,
          senderName: user.name,
          senderAvatar: user.avatar,
          text: chatInput,
          type: 'text'
        };
        
        await sendMessageToDB(messageData);
        setChatInput("");
        
        // Add notification for new message
        addNotification(`New message in ${chatRooms.find(room => room.id === selectedChat)?.name || "chat"}`, "info");
        
      } catch (error) {
        console.error('Error sending message:', error);
        addNotification("Failed to send message. Please try again.", "error");
      }
    }
  };

  // Screening test function for mentors only
  const handleScreeningTest = () => {
    if (!isMentor) {
      alert("Only mentors can take the screening test!");
      return;
    }

    const questions = [
      {
        question: "What is the time complexity of binary search?",
        options: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
        correct: 1
      },
      {
        question: "Which data structure follows LIFO principle?",
        options: ["Queue", "Stack", "Array", "Linked List"],
        correct: 1
      },
      {
        question: "What is React's virtual DOM?",
        options: ["A real DOM", "A JavaScript representation of DOM", "A database", "A server"],
        correct: 1
      }
    ];

    let score = 0;
    let currentQuestion = 0;

    const askQuestion = () => {
      if (currentQuestion >= questions.length) {
        const percentage = (score / questions.length) * 100;
        if (percentage >= 70) {
          setIsVerifiedMentor(true);
          addNotification("Congratulations! You passed the screening test and are now a verified mentor!", "success");
        } else {
          addNotification(`You scored ${percentage.toFixed(1)}%. You need at least 70% to pass. Try again!`, "error");
        }
        return;
      }

      const q = questions[currentQuestion];
      const answer = prompt(`${q.question}\n\nOptions:\n1. ${q.options[0]}\n2. ${q.options[1]}\n3. ${q.options[2]}\n4. ${q.options[3]}\n\nEnter your answer (1-4):`);
      
      if (answer && parseInt(answer) === q.correct + 1) {
        score++;
      }
      
      currentQuestion++;
      setTimeout(askQuestion, 100);
    };

    askQuestion();
  };

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-800 flex items-center justify-center p-4">
        <div className="bg-white/90 backdrop-blur-lg p-8 rounded-2xl shadow-2xl w-full max-w-md border border-white/20 text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            CampusKaboom
          </h1>
          <p className="text-gray-600 mb-6">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-800 flex items-center justify-center p-4">
        <div className="bg-white/90 backdrop-blur-lg p-8 rounded-2xl shadow-2xl w-full max-w-md border border-white/20 text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            CampusKaboom
          </h1>
          <p className="text-gray-600 mb-6">Please log in to continue</p>
          <p className="text-sm text-gray-500">Redirecting to login page...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Enhanced Sidebar */}
      <div className="w-72 bg-white shadow-xl border-r border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">CampusKaboom</h2>
              <p className="text-sm text-gray-500">Learning Platform</p>
            </div>
          </div>
        </div>

        {/* User Profile */}
        <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
              {user.avatar}
            </div>
            <div>
              <p className="font-semibold text-gray-800">{user.name}</p>
              <p className="text-sm text-gray-500">{bookings.filter(booking => booking.isTaught).length} sessions taught</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4">
          <ul className="space-y-2">
            {[
              { id: "dashboard", label: "Dashboard", icon: TrendingUp },
              { id: "bookings", label: "My Sessions", icon: Calendar },
              { id: "communities", label: "Communities", icon: Users },
              { id: "chat", label: "Chat", icon: MessageSquare },
              { id: "leaderboard", label: "Leaderboard", icon: Award },
              { id: "profile", label: "Profile", icon: User },
              { id: "logout", label: "Logout", icon: LogOut, isLogout: true },
            ].map((item) => (
              <li key={item.id}>
                <button
                  onClick={async () => {
                    if (item.isLogout) {
                      try {
                        await signOut(auth);
                        navigate("/");
                      } catch (error) {
                        console.error("Error signing out:", error);
                      }
                    } else {
                      setMenu(item.id);
                    }
                  }}
                  className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-all duration-200 ${
                    item.isLogout 
                      ? "text-red-600 hover:bg-red-50 hover:text-red-700"
                      : menu === item.id
                        ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-800"
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Enhanced Header */}
        <div className="bg-white shadow-sm border-b border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium text-gray-600">Mode:</span>
                <div className="flex bg-gray-100 rounded-xl p-1">
                  <button
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      isMentor 
                        ? "bg-green-500 text-white shadow-md" 
                        : "text-gray-600 hover:text-gray-800"
                    }`}
                    onClick={() => setIsMentor(true)}
                  >
                    Mentor
                  </button>
                  <button
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      !isMentor 
                        ? "bg-blue-500 text-white shadow-md" 
                        : "text-gray-600 hover:text-gray-800"
                    }`}
                    onClick={() => setIsMentor(false)}
                  >
                    Student
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Notification Button */}
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <Bell className="w-6 h-6 text-gray-600" />
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center">
                      {notifications.filter(n => !n.read).length}
                    </span>
                  )}
                </button>
                
                {/* Notifications Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-lg border border-gray-200 z-50 max-h-96 overflow-y-auto">
                    <div className="p-4 border-b border-gray-200">
                      <h3 className="font-semibold text-gray-800">Notifications</h3>
                    </div>
                    <div className="divide-y divide-gray-200">
                      {notifications.length > 0 ? (
                        notifications.map((notification) => (
                          <div 
                            key={notification.id} 
                            className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${!notification.read ? 'bg-blue-50' : ''}`}
                            onClick={() => {
                              setNotifications(prev => 
                                prev.map(n => n.id === notification.id ? { ...n, read: true } : n)
                              );
                            }}
                          >
                            <div className="flex items-start space-x-3">
                              <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                                notification.type === 'success' ? 'bg-green-500' : 
                                notification.type === 'error' ? 'bg-red-500' : 'bg-blue-500'
                              }`}></div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm text-gray-800 break-words">{notification.message}</p>
                                <p className="text-xs text-gray-500 mt-1">{notification.timestamp}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-8 text-center text-gray-500">
                          <Bell className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                          <p className="text-sm">No notifications yet</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Dashboard */}
          {menu === "dashboard" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
                <div className="flex items-center space-x-4">
                  <div className="bg-blue-50 px-4 py-2 rounded-lg">
                    <span className="text-blue-700 font-medium">
                      {isMentor ? "Mentor Mode" : "Student Mode"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Total Sessions</p>
                      <p className="text-2xl font-bold text-gray-800">{bookings.length}</p>
                    </div>
                    <Calendar className="w-8 h-8 text-blue-500" />
                  </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Communities</p>
                      <p className="text-2xl font-bold text-gray-800">{communities.length}</p>
                    </div>
                    <Users className="w-8 h-8 text-green-500" />
                  </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Sessions Taught</p>
                      <p className="text-2xl font-bold text-gray-800">{bookings.filter(booking => booking.isTaught).length}</p>
                    </div>
                    <Award className="w-8 h-8 text-yellow-500" />
                  </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Rating</p>
                      <p className="text-2xl font-bold text-gray-800">4.8</p>
                    </div>
                    <Star className="w-8 h-8 text-purple-500" />
                  </div>
                </div>
              </div>

              {/* Main Content */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold mb-4">
                    {isMentor ? "Students Seeking Help" : "Available Mentors"}
                  </h3>
                  <div className="space-y-4">
                    {(isMentor ? sampleStudents : sampleMentors).length > 0 ? (
                      (isMentor ? sampleStudents : sampleMentors)
                        .filter(person => !subject || person.subject.toLowerCase().includes(subject.toLowerCase()))
                        .map((person) => (
                        <div key={person.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                          <div className="flex items-center space-x-4">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold ${
                              isMentor ? "bg-blue-500" : "bg-green-500"
                            }`}>
                              {person.avatar}
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-800">{person.name}</h4>
                              <p className="text-sm text-gray-500">{person.subject}</p>
                              {!isMentor && (
                                <div className="flex items-center space-x-2 mt-1">
                                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                                  <span className="text-sm text-gray-600">{ratings[person.name] || person.rating || "No rating"}</span>
                                  <span className="text-sm text-gray-400">•</span>
                                  <span className="text-sm text-gray-600">{person.sessions} sessions</span>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {!isMentor && (
                              <span className="text-sm font-bold text-green-600">Help back: {person.price} session(s)</span>
                            )}
                            <div className="flex flex-col space-y-1">
                              <button
                                onClick={() => handleBooking(person, isMentor ? "student" : "mentor")}
                                className={`px-4 py-2 rounded-lg text-white font-medium transition-all hover:shadow-lg ${
                                  isMentor ? "bg-blue-500 hover:bg-blue-600" : "bg-green-500 hover:bg-green-600"
                                }`}
                              >
                                {isMentor ? "Help" : "Book"}
                              </button>
                              <div className="flex space-x-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    onClick={() => ratePerson(person.name, star)}
                                    className={`text-sm ${star <= (ratings[person.name] || person.rating || 0) ? 'text-yellow-400' : 'text-gray-300'} hover:text-yellow-400`}
                                  >
                                    ★
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-lg font-medium mb-2">No {isMentor ? "students" : "mentors"} available</p>
                        <p className="text-sm">Check back later or try a different subject.</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
                  <div className="space-y-4">
                    {bookings.length > 0 ? (
                      bookings.slice(0, 3).map((booking, index) => (
                        <div key={index} className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                          <Calendar className="w-5 h-5 text-blue-500" />
                          <div>
                            <p className="text-sm font-medium">Session scheduled</p>
                            <p className="text-xs text-gray-500">with {booking.name} on {booking.date} at {booking.time}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-4 text-gray-500">
                        <Calendar className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                        <p className="text-sm">No recent activity</p>
                      </div>
                    )}
                    {communities.length > 0 && (
                      <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                        <Users className="w-5 h-5 text-green-500" />
                        <div>
                          <p className="text-sm font-medium">Joined {communities[communities.length - 1]} Community</p>
                          <p className="text-xs text-gray-500">+5 coins earned</p>
                        </div>
                      </div>
                    )}
                    {bookings.filter(booking => booking.isTaught).length > 0 && (
                      <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
                        <Award className="w-5 h-5 text-purple-500" />
                        <div>
                          <p className="text-sm font-medium">Achievement unlocked</p>
                          <p className="text-xs text-gray-500">First session completed</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Enhanced Bookings */}
          {menu === "bookings" && (
            <div className="space-y-6">
              <h1 className="text-3xl font-bold text-gray-800">My Sessions</h1>
              <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                {bookings.length > 0 ? (
                  <div className="divide-y divide-gray-200">
                    {bookings.map((booking, index) => (
                      <div key={index} className="p-6 hover:bg-gray-50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                              {booking.name.substring(0, 2)}
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-800">{booking.name}</h3>
                              <p className="text-sm text-gray-500">{booking.subject}</p>
                              <p className="text-xs text-gray-400">{booking.date} at {booking.time}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              booking.status === "confirmed" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                            }`}>
                              {booking.status}
                            </span>
                            <button className="text-blue-600 hover:text-blue-700 font-medium">
                              Join Session
                            </button>
                            {booking.type === "student" && !booking.isTaught && (
                              <button 
                                onClick={() => markSessionAsTaught(booking.id)}
                                className="text-green-600 hover:text-green-700 font-medium"
                              >
                                Mark as Taught
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-12 text-center">
                    <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-500">No sessions yet</h3>
                    <p className="text-gray-400">Book your first session from the dashboard</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Enhanced Communities */}
          {menu === "communities" && (
            <div className="space-y-6">
              <h1 className="text-3xl font-bold text-gray-800">Communities</h1>
              
              {!selectedCommunity ? (
                <div className="text-center py-12">
                  <Users className="w-20 h-20 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">No Communities Available</h3>
                  <p className="text-gray-500 mb-4">Join your first community to start learning and sharing!</p>
                  <button
                    onClick={() => {
                      const communityName = prompt("Enter community name to create:");
                      if (communityName) {
                        handleJoinCommunity(communityName);
                      }
                    }}
                    className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors font-medium"
                  >
                    Create Community
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Community Header */}
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <button
                          onClick={() => setSelectedCommunity(null)}
                          className="text-gray-500 hover:text-gray-700"
                        >
                          ← Back
                        </button>
                        <div className={`w-12 h-12 ${selectedCommunity.bgColor} rounded-lg flex items-center justify-center`}>
                          <Users className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold text-gray-800">{selectedCommunity.name}</h2>
                          <p className="text-gray-500">{selectedCommunity.members} members</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleShareMaterial(selectedCommunity.name)}
                        className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                      >
                        Share Material
                      </button>
                    </div>
                  </div>

                  {/* Shared Materials */}
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold mb-4">Shared Materials</h3>
                    <div className="space-y-4">
                      {sharedMaterials.map((material) => (
                        <div key={material.id} className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-800 mb-1">{material.title}</h4>
                              <p className="text-sm text-gray-600 mb-2">{material.description}</p>
                              <div className="flex items-center space-x-4 text-xs text-gray-500">
                                <span>By {material.authorName}</span>
                                <span>{new Date(material.createdAt?.seconds * 1000).toLocaleDateString()}</span>
                                <span>{material.likes} likes</span>
                                <span className="px-2 py-1 bg-blue-100 text-blue-600 rounded-full text-xs">
                                  {material.type}
                                </span>
                              </div>
                              {material.url && (
                                <a href={material.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 text-sm">
                                  View Material →
                                </a>
                              )}
                            </div>
                            <button
                              onClick={async () => {
                                try {
                                  await likeMaterial(material.id, user.uid);
                                  // Update local state
                                  setSharedMaterials(prev => 
                                    prev.map(m => 
                                      m.id === material.id ? { ...m, likes: m.likes + 1 } : m
                                    )
                                  );
                                } catch (error) {
                                  console.error('Error liking material:', error);
                                }
                              }}
                              className="text-gray-400 hover:text-red-500 transition-colors"
                            >
                              ♥
                            </button>
                          </div>
                        </div>
                      ))}
                      {sharedMaterials.filter(material => material.community === selectedCommunity.name).length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                          <p>No materials shared yet</p>
                          <p className="text-sm">Be the first to share something useful!</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {communities.length > 0 && !selectedCommunity && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold mb-4">My Communities</h3>
                  <div className="space-y-3">
                    {communities.map((community, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="font-medium text-gray-800">{community}</span>
                        <button 
                          onClick={() => {
                            // Create a basic community object for the selected community
                            setSelectedCommunity({ name: community, members: 1, description: `${community} Community` });
                          }}
                          className="text-blue-600 hover:text-blue-700 font-medium"
                        >
                          Enter
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Enhanced Chat */}
          {menu === "chat" && (
            <div className="flex h-full space-x-6">
              {/* Chat Rooms */}
              <div className="w-80 bg-white rounded-xl shadow-sm border border-gray-200">
                <div className="p-4 border-b border-gray-200">
                  <h3 className="font-semibold text-gray-800">Chat Rooms</h3>
                </div>
                <div className="divide-y divide-gray-200">
                  {chatRooms.length > 0 ? (
                    chatRooms.map((room) => (
                      <button
                        key={room.id}
                        onClick={() => setSelectedChat(room.id)}
                        className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                          selectedChat === room.id ? "bg-blue-50 border-r-2 border-blue-500" : ""
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium text-gray-800">{room.name}</h4>
                            <p className="text-sm text-gray-500">{room.members} members</p>
                          </div>
                          {room.unread > 0 && (
                            <span className="w-6 h-6 bg-blue-500 text-white rounded-full text-xs flex items-center justify-center">
                              {room.unread}
                            </span>
                          )}
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="p-8 text-center text-gray-500">
                      <MessageSquare className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                      <p className="text-sm">No chat rooms available</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Chat Area */}
              <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col">
                <div className="p-4 border-b border-gray-200">
                  <h3 className="font-semibold text-gray-800">
                    {chatRooms.find(room => room.id === selectedChat)?.name || "Select a chat room"}
                  </h3>
                </div>
                
                <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
                  <div className="space-y-4">
                    {messages
                      .filter(msg => msg.room === selectedChat)
                      .map((message, index) => (
                      <div key={index} className="flex items-start space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                          {message.sender.substring(0, 2)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-gray-800">{message.sender}</span>
                            <span className="text-xs text-gray-400">{message.timestamp}</span>
                          </div>
                          <p className="text-gray-700 mt-1">{message.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 border-t border-gray-200">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                      className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      placeholder="Type your message..."
                    />
                    <button
                      onClick={sendMessage}
                      className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors font-medium"
                    >
                      Send
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Weekly Leaderboard */}
          {menu === "leaderboard" && (
            <div className="space-y-6">
              <h1 className="text-3xl font-bold text-gray-800">Weekly Leaderboard</h1>
              
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                <div className="text-center mb-8">
                  <div className="w-20 h-20 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Award className="w-10 h-10 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-gray-800 mb-2">Top Contributors</h2>
                  <p className="text-gray-500">Based on sessions taught this week</p>
                </div>

                <div className="space-y-4">
                  <div className="text-center py-8 text-gray-500">
                    <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-lg font-medium mb-2">No leaderboard data yet</p>
                    <p className="text-sm">Complete sessions to appear on the leaderboard!</p>
                  </div>
                </div>

                <div className="mt-8 p-4 bg-blue-50 rounded-xl">
                  <h3 className="font-semibold text-blue-800 mb-2">Your Rank</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-blue-600">You've taught {bookings.filter(booking => booking.isTaught).length} sessions this week</span>
                    <span className="text-lg font-bold text-blue-800">#{bookings.filter(booking => booking.isTaught).length > 0 ? Math.min(bookings.filter(booking => booking.isTaught).length + 3, 10) : "Unranked"}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Profile Page */}
          {menu === "profile" && (
            <div className="space-y-6">
              <h1 className="text-3xl font-bold text-gray-800">Profile</h1>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Profile Info */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold mb-4">Personal Information</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                      <input
                        type="text"
                        value={user?.name || ""}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                        readOnly
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <input
                        type="email"
                        value={user?.email || ""}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                        readOnly
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                      <input
                        type="tel"
                        value={phoneNumber}
                        onChange={async (e) => {
                          setPhoneNumber(e.target.value);
                          if (user?.uid) {
                            try {
                              await updateUserProfile(user.uid, { phoneNumber: e.target.value });
                            } catch (error) {
                              console.error('Error updating phone number:', error);
                            }
                          }
                        }}
                        placeholder="Enter your phone number"
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                      <div className="flex bg-gray-100 rounded-xl p-1">
                        <button
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                            isMentor 
                              ? "bg-green-500 text-white shadow-md" 
                              : "text-gray-600 hover:text-gray-800"
                          }`}
                          onClick={() => setIsMentor(true)}
                        >
                          Mentor
                        </button>
                        <button
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                            !isMentor 
                              ? "bg-blue-500 text-white shadow-md" 
                              : "text-gray-600 hover:text-gray-800"
                          }`}
                          onClick={() => setIsMentor(false)}
                        >
                          Student
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mentor Application */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold mb-4">Mentor Application</h3>
                  {!isMentor ? (
                    <div className="space-y-4">
                      <p className="text-gray-600">Want to become a mentor? Take our screening test to get verified.</p>
                      <button
                        onClick={() => {
                          if (window.confirm("Start the mentor screening test? This will take about 10 minutes.")) {
                            handleScreeningTest();
                          }
                        }}
                        className="w-full bg-gradient-to-r from-green-500 to-blue-500 text-white py-3 rounded-lg hover:from-green-600 hover:to-blue-600 transition-all font-semibold"
                      >
                        Take Screening Test
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${isVerifiedMentor ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                        <span className={`font-medium ${isVerifiedMentor ? 'text-green-600' : 'text-yellow-600'}`}>
                          {isVerifiedMentor ? 'Verified Mentor' : 'Mentor (Not Verified)'}
                        </span>
                      </div>
                      <p className="text-gray-600">
                        {isVerifiedMentor 
                          ? "You're a verified mentor! You can help students and earn recognition." 
                          : "You're a mentor but haven't completed verification yet. Take the screening test to get verified."
                        }
                      </p>
                      {!isVerifiedMentor && (
                        <button
                          onClick={() => {
                            if (window.confirm("Start the mentor screening test? This will take about 10 minutes.")) {
                              handleScreeningTest();
                            }
                          }}
                          className="w-full bg-gradient-to-r from-green-500 to-blue-500 text-white py-3 rounded-lg hover:from-green-600 hover:to-blue-600 transition-all font-semibold"
                        >
                          Take Verification Test
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Stats */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold mb-4">Your Statistics</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600">{bookings.filter(booking => booking.isTaught).length}</div>
                    <div className="text-sm text-gray-500">Sessions Taught</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">{bookings.filter(booking => booking.type === "mentor").length}</div>
                    <div className="text-sm text-gray-500">Sessions Attended</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600">{communities.length}</div>
                    <div className="text-sm text-gray-500">Communities Joined</div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default CampusKaboom;