<<<<<<< HEAD
# DEPARTA Backend API

A complete Node.js/Express/MongoDB backend for the DEPARTA Academic Social Platform.

---

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB (Atlas)
- **Auth:** JWT (JSON Web Tokens)
- **File Upload:** Multer
- **Security:** Helmet, Rate Limiting, CORS

---

## Project Structure

```
departa-backend/
├── src/
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js   # Register, Login, Profile
│   │   ├── discussionController.js
│   │   ├── materialController.js
│   │   ├── courseController.js
│   │   ├── userController.js
│   │   └── notificationController.js
│   ├── middleware/
│   │   ├── auth.js             # JWT protect middleware
│   │   └── upload.js           # Multer file upload
│   ├── models/
│   │   ├── User.js
│   │   ├── Discussion.js
│   │   ├── Material.js
│   │   ├── Course.js
│   │   └── Notification.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── discussionRoutes.js
│   │   ├── materialRoutes.js
│   │   ├── courseRoutes.js
│   │   ├── userRoutes.js
│   │   └── notificationRoutes.js
│   └── server.js               # Entry point
├── uploads/
│   ├── materials/              # Uploaded PDFs, docs, etc.
│   └── avatars/                # Profile pictures
├── .env.example
└── package.json
```

---

## Setup Instructions

### Step 1 — Install Node.js
Download from https://nodejs.org (version 18 or higher)

### Step 2 — Install dependencies
```bash
cd departa-backend
npm install
```

### Step 3 — Create MongoDB Atlas Database (Free)
1. Go to https://mongodb.com/atlas
2. Create a free account
3. Create a new cluster (free tier)
4. Click "Connect" → "Connect your application"
5. Copy the connection string

### Step 4 — Set up environment variables
```bash
cp .env.example .env
```
Then edit `.env` and fill in:
```
MONGO_URI=mongodb+srv://youruser:yourpassword@cluster.mongodb.net/departa
JWT_SECRET=make_this_a_long_random_string_at_least_32_chars
CLIENT_URL=https://departa.netlify.app
```

### Step 5 — Run the server
```bash
# Development (auto-restarts on changes)
npm run dev

# Production
npm start
```

Server starts at: `http://localhost:5000`

---

## API Endpoints

### Auth
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login | No |
| GET | `/api/auth/me` | Get current user | Yes |
| PUT | `/api/auth/update-profile` | Update profile | Yes |
| PUT | `/api/auth/change-password` | Change password | Yes |

### Discussions
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/discussions` | Get all discussions | No |
| GET | `/api/discussions/:id` | Get single discussion | No |
| POST | `/api/discussions` | Create discussion | Yes |
| PUT | `/api/discussions/:id` | Update discussion | Yes |
| DELETE | `/api/discussions/:id` | Delete discussion | Yes |
| PUT | `/api/discussions/:id/like` | Like/Unlike | Yes |
| PUT | `/api/discussions/:id/save` | Save/Unsave | Yes |
| POST | `/api/discussions/:id/replies` | Add reply | Yes |
| GET | `/api/discussions/trending-topics` | Get trending tags | No |

### Materials
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/materials` | Get all materials | No |
| GET | `/api/materials/:id` | Get single material | No |
| POST | `/api/materials/upload` | Upload material | Yes |
| GET | `/api/materials/:id/download` | Download file | Yes |
| PUT | `/api/materials/:id/like` | Like material | Yes |
| DELETE | `/api/materials/:id` | Delete material | Yes |
| GET | `/api/materials/popular` | Popular materials | No |

### Courses
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/courses` | Get all courses | No |
| GET | `/api/courses/:id` | Get course details | No |
| POST | `/api/courses` | Create course | Yes |
| PUT | `/api/courses/:id/join` | Join/Leave course | Yes |
| GET | `/api/courses/my-courses` | My enrolled courses | Yes |
| GET | `/api/courses/departments` | All departments | No |

### Users
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/users/:id` | Get user profile | No |
| GET | `/api/users/search` | Search users | No |
| GET | `/api/users/top-contributors` | Top contributors | No |
| GET | `/api/users/stats` | Platform stats | No |

### Notifications
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/notifications` | Get notifications | Yes |
| PUT | `/api/notifications/read` | Mark as read | Yes |

---

## Connecting Your Frontend

In your frontend JavaScript, use this base URL:

```javascript
const API_BASE = 'https://your-backend-url.com/api';

// Example: Login
const response = await fetch(`${API_BASE}/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});
const data = await response.json();

// Store the token
localStorage.setItem('token', data.token);

// Example: Authenticated request
const token = localStorage.getItem('token');
const discussions = await fetch(`${API_BASE}/discussions`, {
  headers: { 'Authorization': `Bearer ${token}` }
});
```

---

## Deploying the Backend

### Option 1 — Render (Free, Recommended for beginners)
1. Push your code to GitHub
2. Go to https://render.com
3. Create a new "Web Service"
4. Connect your GitHub repo
5. Set environment variables in Render dashboard
6. Deploy — Render gives you a live URL

### Option 2 — Railway
1. Go to https://railway.app
2. Connect GitHub repo
3. Add environment variables
4. Deploy

---

## Health Check
Visit `GET /api/health` to confirm the API is running.

