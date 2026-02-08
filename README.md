# Learn with Jiji - AI Learning Companion Backend

Backend API for VeidaLabs' AI Learning Companion that powers the search & respond flow for learning content.

## 🚀 Features

- **POST /ask-jiji** endpoint for user queries
- **Supabase Integration** (Database, Auth, Storage)
- **Row Level Security (RLS)** on all tables
- **Mock Auth Mode** for development/testing
- **Demo Frontend** included

## 📁 Project Structure

```
├── src/
│   ├── index.js              # Express server entry
│   ├── routes/askJiji.js     # API endpoint
│   ├── middleware/
│   │   ├── auth.js           # JWT/mock auth
│   │   └── validate.js       # Request validation
│   ├── services/search.js    # Resource search
│   └── lib/supabase.js       # Supabase clients
├── supabase/migrations/
│   └── 001_initial.sql       # Schema + RLS + seed data
├── public/index.html         # Demo frontend
└── storage-sample/           # Upload instructions
```

## 🛠️ Setup

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your Supabase credentials

# Run database migration
# Execute supabase/migrations/001_initial.sql in Supabase SQL Editor

# Start server
npm start
```

Server runs at: http://localhost:3000

## 📡 API Endpoint

### POST /ask-jiji

**Request:**
```json
{
  "query": "Explain RAG"
}
```

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "query": "Explain RAG",
    "answer": "Retrieval-Augmented Generation (RAG) combines...",
    "resources": [
      { "id": "1", "title": "Introduction to RAG", "type": "ppt", "url": "..." },
      { "id": "2", "title": "RAG Explained", "type": "video", "url": "..." }
    ]
  }
}
```

## 🔐 Authentication & RLS

### Auth Flow
1. Client sends `Authorization: Bearer <token>`
2. Middleware validates JWT with Supabase Auth
3. User ID extracted for RLS context

### Mock Auth Mode
Set `SUPABASE_MOCK_AUTH=true` in `.env` to accept any Bearer token for testing.

### RLS Policies

| Table | Policy |
|-------|--------|
| `profiles` | `auth.uid() = id` |
| `queries` | `auth.uid() = user_id` |
| `resources` | Authenticated users (read-only) |
| `storage` | Authenticated users (read-only) |

## 🗄️ Database Schema

**Tables:**
- `profiles` - User profiles linked to auth.users
- `queries` - Logged user search queries
- `resources` - PPT/video learning content

**Storage:**
- `learning-resources` bucket (private, authenticated read)

## ⚙️ Environment Variables

| Variable | Description |
|----------|-------------|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key |
| `SUPABASE_MOCK_AUTH` | Enable mock auth (true/false) |
| `PORT` | Server port (default: 3000) |

## 💡 Improvement with More Time

- **Full-text search** using Postgres `tsvector`/`tsquery` for better keyword matching
- **Rate limiting** per user to prevent API abuse
- **Real AI integration** with OpenAI/Anthropic for generating answers
- **Caching layer** for frequently accessed resources

## 📄 License

MIT
