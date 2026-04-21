# StudyAI - Smart Study Planning System

A full-stack web application for AI-powered study planning and productivity management.

## Features

- **User Authentication** - Secure login/register with JWT
- **Study Profile Setup** - Multi-step onboarding (Profile → Subjects → Schedule)
- **AI Schedule Generation** - Automatically creates study sessions based on priorities
- **Progress Tracking** - Visual dashboards and progress bars
- **Interactive Calendar** - Click sessions to mark complete/pending
- **Subject Management** - Add subjects with priority, difficulty, and topics

## Tech Stack

**Frontend:**
- React 19 + Vite
- React Router for navigation
- Axios for API calls
- Clean CSS (no frameworks)

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication
- bcryptjs for password hashing

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd studyai
```

2. **Backend Setup**
```bash
cd studyai-server
npm install
```

3. **Configure Environment**
Create `studyai-server/.env`:
```
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/studyai
PORT=3001
JWT_SECRET=your_jwt_secret_key
```

4. **Frontend Setup**
```bash
cd ../studyai-client
npm install
```

### Running the Application

1. **Start Backend** (Terminal 1)
```bash
cd studyai-server
npm run dev
```

2. **Start Frontend** (Terminal 2)
```bash
cd studyai-client
npm run dev
```

3. **Open Browser**
Navigate to `http://localhost:5173`

## Project Structure

```
studyai/
├── studyai-client/          # React frontend
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/           # Route components
│   │   ├── api.js           # API client
│   │   └── index.css        # Global styles
│   └── package.json
│
├── studyai-server/          # Node.js backend
│   ├── models/              # MongoDB schemas
│   ├── routes/              # API endpoints
│   ├── middleware/          # Auth middleware
│   ├── index.js             # Server entry point
│   └── package.json
│
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Sign in

### User Profile
- `GET /api/users/me` - Get current user
- `PUT /api/users/profile` - Update study profile
- `PUT /api/users/schedule` - Update schedule preferences

### Subjects
- `GET /api/subjects` - Get user subjects
- `POST /api/subjects` - Add subject
- `PUT /api/subjects/:id` - Update subject
- `DELETE /api/subjects/:id` - Delete subject

### Sessions
- `POST /api/sessions/generate` - Generate study sessions
- `GET /api/sessions` - Get user sessions
- `PUT /api/sessions/:id/toggle` - Toggle session status

## User Flow

1. **Register/Login** - Create account or sign in
2. **Step 1: Profile** - Set study goal, level, hours, dates
3. **Step 2: Subjects** - Add subjects with priority and difficulty
4. **Step 3: Schedule** - Set time preferences and generate AI plan
5. **Dashboard** - View progress, today's tasks, and weekly overview
6. **Schedule** - Full calendar view with clickable sessions

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details