Task Manager Application - Implementation Plan
Overview
Build a full-stack Task Manager Application using Next.js 14 (App Router), Firebase (Auth + Firestore), Redux Toolkit, React Hook Form, Tailwind CSS + MUI, with role-based access control.
User Preferences
Landing Page: Public marketing page (redirects authenticated users to dashboard)
Task Assignment: Users can assign tasks to any registered user
Pagination: Infinite scroll
Theme: Dark mode toggle included
Tech Stack
Framework: Next.js 14 (App Router) with TypeScript
Auth & Database: Firebase Auth + Firestore
State Management: Redux Toolkit + TanStack Query
Forms: React Hook Form + Zod validation
UI: Tailwind CSS + MUI components + Dark mode support
Real-time: react-firebase-hooks + Firestore onSnapshot
Project Structure
plaintext
src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx              # Protected layout
│   │   ├── dashboard/page.tsx
│   │   ├── tasks/
│   │   │   ├── page.tsx            # Task list
│   │   │   ├── new/page.tsx        # Create task
│   │   │   └── [id]/page.tsx       # Edit task
│   │   └── admin/
│   │       ├── users/page.tsx      # User management
│   │       └── analytics/page.tsx  # Task analytics
│   ├── api/
│   │   ├── auth/register/route.ts
│   │   └── tasks/
│   │       ├── route.ts            # GET (list), POST (create)
│   │       ├── [id]/route.ts       # GET, PUT, DELETE
│   │       └── export/route.ts     # CSV export
│   ├── layout.tsx                  # Root with providers
│   ├── page.tsx                    # Landing page
│   └── globals.css
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   ├── RegisterForm.tsx
│   │   └── ProtectedRoute.tsx
│   ├── tasks/
│   │   ├── TaskList.tsx
│   │   ├── TaskCard.tsx
│   │   ├── TaskForm.tsx
│   │   ├── TaskFilters.tsx
│   │   └── TaskSearch.tsx
│   ├── admin/
│   │   ├── UserList.tsx
│   │   ├── Analytics.tsx
│   │   └── ExportButton.tsx
│   └── layout/
│       ├── Navbar.tsx
│       ├── Sidebar.tsx
│       ├── MobileDrawer.tsx
│       └── ThemeToggle.tsx
├── lib/
│   ├── firebase/
│   │   ├── config.ts               # Firebase init (client)
│   │   ├── admin.ts                # Firebase Admin SDK
│   │   ├── auth.ts                 # Auth helpers
│   │   └── firestore.ts            # Firestore helpers
│   ├── redux/
│   │   ├── store.ts
│   │   ├── provider.tsx
│   │   ├── hooks.ts
│   │   └── slices/
│   │       ├── authSlice.ts
│   │       ├── tasksSlice.ts
│   │       └── uiSlice.ts
│   ├── queries/
│   │   └── tasksQueries.ts         # TanStack Query hooks
│   └── validations/
│       └── taskSchema.ts           # Zod schemas
├── hooks/
│   ├── useAuth.ts
│   ├── useFirestore.ts
│   └── useRole.ts
├── types/
│   ├── user.ts
│   └── task.ts
└── utils/
    ├── dateHelpers.ts
    └── csvExport.ts
Data Models
Firestore Collections
users/{userId}
typescript
interface User {
  uid: string;
  email: string;
  displayName?: string;
  role: 'user' | 'admin';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
tasks/{taskId}
typescript
interface Task {
  id: string;
  title: string;           // min 3 chars, required
  description: string;     // required
  status: 'todo' | 'in-progress' | 'done';
  dueDate: Timestamp;      // must be future date
  ownerId: string;         // creator's uid
  assignedTo?: string;     // assigned user's uid
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
API Routes
Method	Route	Description	Access
POST	/api/auth/register	Register user, create profile	Public
GET	/api/tasks	List tasks (filtered by role)	Auth
POST	/api/tasks	Create task	Auth
GET	/api/tasks/[id]	Get single task	Auth (owner/assignee/admin)
PUT	/api/tasks/[id]	Update task	Auth (owner/admin)
DELETE	/api/tasks/[id]	Delete task	Auth (owner/admin)
GET	/api/tasks/export	Export tasks to CSV	Admin only
GET	/api/admin/users	List all users	Admin only
GET	/api/admin/analytics	Task statistics	Admin only
Query Parameters for GET /api/tasks
search: Search in title/description
status: Filter by status
assignedTo: Filter by assigned user
cursor: Last task ID for infinite scroll (cursor-based pagination)
limit: Items per page (default: 10)
sortBy: Sort field (dueDate, createdAt)
sortOrder: asc/desc
Redux Store Structure
typescript
interface RootState {
  auth: {
    user: User | null;
    loading: boolean;
    error: string | null;
    isAuthenticated: boolean;
  };
  tasks: {
    items: Task[];
    selectedTask: Task | null;
    loading: boolean;
    error: string | null;
    filters: {
      search: string;
      status: string;
      assignedTo: string;
    };
  };
  ui: {
    theme: 'light' | 'dark';
    sidebarOpen: boolean;
  };
}
Async Thunks
authSlice: loginUser, registerUser, logoutUser, fetchUserProfile
tasksSlice: fetchTasks, createTask, updateTask, deleteTask
Implementation Phases
Phase 1: Project Setup
Initialize Next.js 14 project with TypeScript
Install dependencies:
firebase, react-firebase-hooks
@reduxjs/toolkit, react-redux
@tanstack/react-query
react-hook-form, @hookform/resolvers, zod
@mui/material, @emotion/react, @emotion/styled
tailwindcss, autoprefixer, postcss
Configure Tailwind CSS with MUI integration
Set up environment variables for Firebase
Create TypeScript types
Phase 2: Firebase & Auth
Initialize Firebase (client config)
Set up Firebase Admin SDK (for API routes)
Create auth helpers (signIn, signUp, signOut)
Build authSlice with createAsyncThunk
Create useAuth hook with react-firebase-hooks
Build LoginForm and RegisterForm components
Implement ProtectedRoute wrapper
Create auth pages (login, register)
Set up Firestore user profile creation
Phase 3: Task CRUD
Create Firestore helpers for task operations
Implement API routes (POST, GET, PUT, DELETE)
Build tasksSlice with async thunks
Create task validation schema (Zod)
Build TaskForm component (React Hook Form + MUI)
Build TaskCard and TaskList components
Create task pages (list, new, edit)
Add role-based permission checks
Phase 4: Real-Time Updates
Create useFirestore hook with onSnapshot
Implement real-time task list updates
Add optimistic updates
Handle loading/error states
Phase 5: Search, Filter & Infinite Scroll
Set up TanStack Query with infinite query support
Create useInfiniteTasksQuery hook for infinite scroll
Build TaskSearch component (debounced)
Build TaskFilters component
Enhance API routes with cursor-based pagination
Implement infinite scroll with Intersection Observer
Add "Load more" fallback button
Phase 6: Admin Features
Create useRole hook
Add role middleware to API routes
Build UserList component
Build Analytics dashboard
Implement CSV export
Add admin-only routes
Phase 7: UI Polish & Dark Mode
Implement MUI theme with dark mode support
Create ThemeToggle component
Add uiSlice for theme persistence
Implement responsive design
Add MUI Drawer for mobile
Create loading skeletons
Add toast notifications
Implement confirmation dialogs
Add date pickers
Style status badges
Key Files to Create
src/lib/firebase/config.ts - Client Firebase initialization
src/lib/firebase/admin.ts - Firebase Admin SDK setup
src/lib/redux/store.ts - Redux store configuration
src/lib/redux/slices/authSlice.ts - Auth state management
src/lib/redux/slices/tasksSlice.ts - Tasks state management
src/lib/redux/slices/uiSlice.ts - UI state (theme, sidebar)
src/app/api/tasks/route.ts - Main tasks API with cursor pagination
src/components/tasks/TaskForm.tsx - Task form with validation
src/components/auth/ProtectedRoute.tsx - Route protection
src/hooks/useFirestore.ts - Real-time updates hook
src/lib/queries/tasksQueries.ts - TanStack Query hooks with infinite scroll
src/components/layout/ThemeToggle.tsx - Dark mode toggle
src/app/page.tsx - Public landing page
Verification Plan
Authentication Testing
Register new user, verify Firestore profile creation
Login/logout flow
Protected route redirects
Public landing page accessible without auth
Task CRUD Testing
Create task with validation
Update task (owner only)
Delete task (owner only)
View assigned tasks
Assign task to any user from dropdown
Role-Based Access Testing
User can only edit own tasks
User can see assigned tasks
Admin can view/edit all tasks
Admin can access analytics
Real-Time Testing
Open two browser windows
Create task in one, verify instant update in other
Infinite Scroll Testing
Create 15+ tasks
Scroll down, verify more tasks load
Search/filter with infinite scroll
Dark Mode Testing
Toggle theme, verify UI updates
Verify theme persists on page refresh
Responsive Testing
Test on mobile viewport
Verify drawer navigation
Check form usability on mobile
Environment Variables Required
env
# .env.local
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyB0S85l9wsEuq8Ry2dcrkXNlCRtkSRNMbE
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=task-mng-cb320.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=task-mng-cb320
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=task-mng-cb320.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=321043650240
NEXT_PUBLIC_FIREBASE_APP_ID=1:321043650240:web:1be97b65bd176ac06ebf25

# Firebase Admin (server-side)
FIREBASE_ADMIN_PROJECT_ID=task-mng-cb320
FIREBASE_ADMIN_CLIENT_EMAIL=firebase-adminsdk-fbsvc@task-mng-cb320.iam.gserviceaccount.com
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
Dependencies to Install
bash
# Core
npm install next@14 react react-dom typescript @types/react @types/node

# Firebase
npm install firebase firebase-admin react-firebase-hooks

# State Management
npm install @reduxjs/toolkit react-redux @tanstack/react-query

# Forms & Validation
npm install react-hook-form @hookform/resolvers zod

# UI Components
npm install @mui/material @mui/icons-material @emotion/react @emotion/styled
npm install tailwindcss postcss autoprefixer

# Utilities
npm install date-fns papaparse @types/papaparse