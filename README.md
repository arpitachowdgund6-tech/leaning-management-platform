# LMS (Learning Management System)

A full-stack Learning Management System built with Next.js, Node.js/Express, and MySQL.

## Architecture Overview

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Vercel        │     │   Render        │     │   Aiven         │
│   Next.js 14    │◄───►│   Express API   │◄───►│   MySQL         │
│   (Frontend)    │     │   (Backend)     │     │   (Database)    │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

## Technology Stack

| Layer | Technology | Deployment |
|-------|------------|------------|
| Frontend | Next.js 14 (App Router) + Tailwind CSS | Vercel |
| Backend | Node.js + Express | Render |
| Database | MySQL | Aiven |
| Media | YouTube IFrame API | External |

## Features

### Authentication
- JWT-based authentication with access tokens (15 min) and refresh tokens (30 days)
- Refresh tokens stored in HTTP-only, secure, SameSite cookies
- Access tokens sent in Authorization: Bearer header
- Secure logout with token revocation

### Content Structure
- **Subjects**: Top-level courses with title, slug, description
- **Sections**: Organized chapters within subjects
- **Videos**: Individual lessons with YouTube integration
- **Strict Ordering**: Videos must be completed in sequence

### Progress Tracking
- Resume playback from last position
- Automatic progress saving every 10 seconds
- Completion tracking per video
- Subject-level progress summaries

## Project Structure

### Backend (`/backend`)
```
src/
├── app.ts                 # Express app setup
├── server.ts              # Server entry point
├── config/
│   ├── env.ts             # Environment variables
│   ├── db.ts              # MySQL connection
│   └── security.ts        # JWT, CORS, cookie config
├── modules/
│   ├── auth/              # Authentication
│   ├── subjects/          # Subjects CRUD
│   ├── sections/          # Sections management
│   ├── videos/            # Videos management
│   ├── progress/          # Progress tracking
│   └── health/            # Health checks
├── middleware/
│   ├── authMiddleware.ts  # JWT verification
│   ├── errorHandler.ts    # Error handling
│   └── requestLogger.ts   # Request logging
└── utils/
    ├── jwt.ts             # JWT utilities
    ├── password.ts        # Password hashing
    └── ordering.ts        # Video ordering logic
```

### Frontend (`/frontend`)
```
src/
├── app/                   # Next.js App Router
│   ├── page.tsx           # Home/subject listing
│   ├── auth/              # Login/register pages
│   ├── subjects/          # Subject pages
│   └── profile/           # User profile
├── components/
│   ├── common/            # Reusable UI components
│   ├── auth/              # Auth-related components
│   ├── sidebar/           # Subject sidebar
│   └── video/             # Video player components
├── lib/
│   ├── apiClient.ts       # Axios with interceptors
│   ├── auth.ts            # Auth API calls
│   └── config.ts          # Configuration
└── store/
    └── authStore.ts       # Zustand auth state
```

## Database Schema

### Core Tables

#### users
- `id` (PK, bigint, auto increment)
- `email` (unique, indexed)
- `password_hash`
- `name`
- `created_at`, `updated_at`

#### subjects
- `id` (PK)
- `title`
- `slug` (unique, indexed)
- `description`
- `is_published` (boolean, default false)

#### sections
- `id` (PK)
- `subject_id` (FK → subjects.id, ON DELETE CASCADE)
- `title`
- `order_index` (indexed within subject_id)
- Unique index on (subject_id, order_index)

#### videos
- `id` (PK)
- `section_id` (FK → sections.id, ON DELETE CASCADE)
- `title`, `description`
- `youtube_url`, `youtube_video_id` (auto-generated)
- `order_index`, `duration_seconds`
- Unique index on (section_id, order_index)

#### video_progress
- `id` (PK)
- `user_id` (FK), `video_id` (FK)
- `last_position_seconds` (default 0)
- `is_completed` (boolean, default false)
- `completed_at` (nullable)
- Unique index on (user_id, video_id)

#### refresh_tokens
- `id` (PK)
- `user_id` (FK)
- `token_hash`
- `expires_at`, `revoked_at`
- Index on (user_id, token_hash)

## API Endpoints

### Auth (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - Authenticate user
- `POST /refresh` - Refresh access token
- `POST /logout` - Revoke refresh token
- `GET /me` - Get current user

### Subjects (`/api/subjects`)
- `GET /` - List published subjects (public)
- `GET /:subjectId` - Get subject metadata (public)
- `GET /:subjectId/tree` - Get full subject tree with progress (auth)
- `GET /:subjectId/first-video` - Get first unlocked video (auth)

### Videos (`/api/videos`)
- `GET /:videoId` - Get video details + navigation (auth)

### Progress (`/api/progress`)
- `GET /subjects/:subjectId` - Get subject progress summary (auth)
- `GET /videos/:videoId` - Get video progress (auth)
- `POST /videos/:videoId` - Update video progress (auth)

### Health (`/api/health`)
- `GET /` - Health check

## Getting Started

### Prerequisites
- Node.js 18+
- MySQL database (Aiven recommended)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```env
DB_HOST=your-aiven-host
DB_PORT=3306
DB_NAME=lms_db
DB_USER=your-user
DB_PASSWORD=your-password

JWT_ACCESS_SECRET=your-access-secret
JWT_REFRESH_SECRET=your-refresh-secret

CORS_ORIGIN=http://localhost:3001
COOKIE_DOMAIN=localhost
PORT=3000
NODE_ENV=development
```

4. Run database migrations:
```bash
mysql -u your-user -p your-database < database/schema.sql
```

5. Start development server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env.local` file:
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api
```

4. Start development server:
```bash
npm run dev
```

## Deployment

### Backend (Render)
1. Connect your GitHub repository to Render
2. Set environment variables in Render dashboard
3. Deploy with build command: `npm install && npm run build`
4. Start command: `npm start`

### Frontend (Vercel)
1. Connect your GitHub repository to Vercel
2. Set `NEXT_PUBLIC_API_BASE_URL` to your Render backend URL
3. Deploy automatically on push to main

## Security Features

- **Password Hashing**: bcrypt with configurable rounds
- **JWT Tokens**: Short-lived access tokens (15 min), long-lived refresh tokens (30 days)
- **Cookie Security**: HTTP-only, secure, SameSite cookies for refresh tokens
- **CORS**: Configured for specific frontend domain
- **Input Validation**: express-validator for all inputs
- **SQL Injection Protection**: Parameterized queries

## Design Principles

- **Minimalist**: Content-first approach with clean typography
- **Strict Ordering**: Videos must be watched in sequence, enforced by backend
- **Resume Capability**: Automatic progress tracking and resume
- **Responsive**: Works on desktop, tablet, and mobile
- **Accessible**: Proper semantic HTML and ARIA labels

## License

MIT
