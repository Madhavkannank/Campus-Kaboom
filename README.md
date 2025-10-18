# CampusKaboom - Learning Platform

## Overview

CampusKaboom is a comprehensive peer-to-peer learning platform that connects students and mentors in a collaborative educational environment. The platform facilitates knowledge sharing through structured mentorship sessions, community interactions, and resource sharing, creating a sustainable learning ecosystem where participants both teach and learn.

## Key Features

### 🔄 Dual-Mode System
- **Mentor Mode**: Experienced users can offer help and conduct teaching sessions
- **Student Mode**: Learners can seek help and book sessions with mentors
- Seamless switching between modes based on user expertise and availability

### 📅 Session Management & Help-Back System
- **Smart Booking**: Schedule one-on-one sessions with date/time selection
- **Help-Back Economy**: Students commit to teaching future sessions in return for mentorship
- **Session Tracking**: Monitor taught vs. attended sessions
- **Real-time Notifications**: Get updates on session confirmations and reminders

### 👥 Community Features
- **Dynamic Communities**: Join or create subject-specific learning communities
- **Auto-Creation**: Communities are created automatically when users join non-existent ones
- **Member Management**: Track community membership and contribution scores
- **Resource Sharing**: Share educational materials within communities

### 💬 Real-Time Communication
- **Multi-Room Chat**: Separate chat rooms for different subjects and topics
- **General Discussion**: Platform-wide general discussion room
- **Subject-Specific Rooms**: Dedicated spaces for DSA, Web Development, AI/ML, etc.
- **Message History**: Persistent chat history with read receipts

### 📚 Resource Sharing
- **Multiple Content Types**: Support for documents, videos, links, code snippets, and images
- **Community-Based**: Materials are organized within specific communities
- **Tagging System**: Categorize materials by difficulty level and subject
- **Engagement Metrics**: Track views, downloads, and likes

### ⭐ Rating & Achievement System
- **Multi-Criteria Ratings**: Rate mentors on teaching, communication, and knowledge
- **Achievement Unlocks**: Earn achievements for teaching sessions and community contributions
- **Coin Economy**: Earn coins through participation and community engagement
- **Level Progression**: Advance through levels based on activity and contributions

### 🔔 Notification System
- **Real-Time Updates**: Instant notifications for messages, session bookings, and achievements
- **Priority Levels**: Different notification priorities (low, medium, high)
- **Read Receipts**: Track notification read status
- **Multiple Categories**: Session, community, message, achievement, and system notifications

## Technology Stack

### Frontend
- **React 19.1.1**: Modern React with latest features and hooks
- **Vite**: Fast build tool and development server
- **React Router DOM 7.9.1**: Client-side routing for SPA navigation
- **Tailwind CSS 4.1.13**: Utility-first CSS framework for responsive design
- **Lucide React 0.544.0**: Beautiful icon library

### Backend & Database
- **Firebase**: Complete backend-as-a-service solution
  - **Authentication**: Email/password and Google Sign-in
  - **Firestore**: NoSQL document database for real-time data
  - **Real-time Listeners**: Live updates for chat, notifications, and data changes

### Development Tools
- **ESLint 9.33.0**: Code linting and quality assurance
- **PostCSS 8.5.6**: CSS post-processing
- **Autoprefixer 10.4.21**: CSS vendor prefixing

## Database Schema

The application uses a comprehensive Firestore database with the following main collections:

### Core Collections
- **users**: User profiles, authentication data, and statistics
- **sessions**: Scheduled mentorship sessions with help-back tracking
- **communities**: Learning communities with member management
- **communityMembers**: Community membership and role tracking
- **materials**: Shared educational resources and content
- **chatRooms**: Chat room definitions and settings
- **messages**: Real-time chat messages with reactions and replies
- **notifications**: User notifications with priority levels
- **ratings**: User ratings and reviews
- **achievements**: Unlocked achievements and progress tracking

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn package manager
- Firebase project with Authentication and Firestore enabled

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**
   - Copy `.env.example` to `.env`
   ```bash
   copy .env.example .env
   ```
   - Update `.env` with your Firebase project credentials:
     - Go to [Firebase Console](https://console.firebase.google.com/)
     - Select your project (or create a new one)
     - Go to Project Settings > General tab
     - Scroll down to "Your apps" section
     - Click "Web" app or create one if you haven't
     - Copy the config values to your `.env` file

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Open Application**
   Navigate to `http://localhost:5173` in your browser

### Available Scripts
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint code analysis

## Project Structure

```
campus-kaboom/
├── docs/                          # Documentation and guides
│   └── guides/                    # Detailed setup and usage guides
│       ├── authentication.md      # Authentication setup guide
│       ├── database-setup.md      # Database configuration guide
│       ├── debugging.md          # Debugging and troubleshooting
│       └── deployment.md         # Deployment instructions
├── firebase/                      # Firebase configuration files
│   ├── .firebaserc               # Firebase project configuration
│   ├── firebase.json             # Firebase hosting configuration
│   ├── firestore.rules           # Firestore security rules
│   └── debug-firebase.js         # Firebase debugging utilities
├── src/                          # Application source code
│   ├── components/               # React components
│   │   ├── Login.jsx            # Authentication component
│   │   └── CampusShare.jsx      # Main dashboard component
│   ├── services/                # Business logic and API services
│   │   ├── firebaseConfig.js    # Firebase project configuration
│   │   ├── firebaseService.js   # Core Firebase operations
│   │   ├── firebaseServiceEnhanced.js # Advanced Firebase features
│   │   └── databaseStructure.js # Database schema definitions
│   ├── assets/                  # Static assets (images, icons, etc.)
│   ├── App.jsx                  # Main application component
│   ├── main.jsx                # React application entry point
│   └── index.css               # Global styles
├── public/                      # Public static files
├── node_modules/               # Dependencies (auto-generated)
├── .gitignore                  # Git ignore rules
├── eslint.config.js           # ESLint configuration
├── package.json               # Project dependencies and scripts
├── package-lock.json          # Dependency lock file
├── vite.config.js             # Vite build configuration
├── index.html                 # HTML entry point
└── README.md                  # Project documentation
```

## Authentication Flow

1. **Login Options**:
   - Email/Password authentication
   - Google Sign-in integration

2. **User Profile Creation**:
   - Automatic profile creation on first login
   - Optional profile completion with subjects and availability

3. **Mode Selection**:
   - Users can switch between Mentor and Student modes
   - Mode affects available features and UI elements

## Community Guidelines

- **Help-Back System**: For every session received as a student, commit to teaching future sessions
- **Quality Content**: Share relevant, high-quality educational materials
- **Respectful Communication**: Maintain professional conduct in all interactions
- **Active Participation**: Regular engagement improves community standing

## Future Enhancements

- **Video Calling**: Integrated video sessions for remote mentoring
- **Screen Sharing**: Enhanced collaboration features
- **Mobile App**: React Native companion application
- **Advanced Matching**: AI-powered mentor-student matching
- **Progress Tracking**: Detailed learning progress analytics

## Contributing

This project follows standard React development practices:
- Component-based architecture
- Custom hooks for state management
- Firebase service layer for data operations
- Responsive design with Tailwind CSS

## License

This project is developed for educational purposes and peer-to-peer learning facilitation.

---

**CampusKaboom** - Where learning meets teaching in perfect synergy! 🎓✨
