# Imagine3D AI

Convert a 2D image into an interactive 3D GLB model using the open-source **TripoSR** model — entirely locally, no paid APIs.

---

## Architecture

```
Browser (React + Three.js)
        │  POST /api/generate  (multipart image)
        ▼
Express Backend (Node.js :5000)
        │  POST /generate      (multipart image)
        ▼
FastAPI AI Service (Python :8000)
        │  TripoSR CPU inference
        ▼
GLB file  →  served at  http://localhost:8000/output/<job_id>/mesh.glb
```

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 18+ |
| Python | 3.10 (inside `ai-service/triposr_env`) |
| npm | 9+ |

---

## Setup & Run

### 1. AI Service (FastAPI + TripoSR)

```bash
cd imagine3d-ai/ai-service

# activate the existing virtual environment
triposr_env\Scripts\activate          # Windows
# source triposr_env/bin/activate     # macOS/Linux

# install FastAPI + uvicorn if not already present
pip install fastapi uvicorn python-dotenv

# start the service
python app.py
# → http://localhost:8000
```

Health check: `GET http://localhost:8000/health`

### 2. Express Backend

```bash
cd imagine3d-ai/backend
cp .env.example .env          # set MONGODB_URI and a private JWT_SECRET
npm install
npm run dev
# → http://localhost:5000
```

### 3. React Frontend

```bash
cd imagine3d-ai/frontend
cp .env.example .env          # edit if needed
npm install
npm run dev
# → http://localhost:5173
```

---

## Demo Workflow

1. Open `http://localhost:5173`
2. Click **Get Started** → Workspace
3. Upload a PNG or JPG of an object (clear background works best)
4. Click **Generate 3D Model**
5. Wait 2–5 minutes (CPU inference)
6. Rotate / zoom the model in the viewer
7. Click **Download GLB**

---

## Environment Variables

### `backend/.env`
| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 5000 | Express port |
| `FRONTEND_URL` | http://localhost:5173 | Frontend origin allowed by CORS |
| `CLIENT_URL` | — | Optional additional frontend origin allowed by CORS |
| `MONGODB_URI` | — | MongoDB URI; required for accounts and generation history |
| `JWT_SECRET` | — | Private random signing key; backend only |
| `NODE_ENV` | development | Set to `production` when deployed over HTTPS |
| `MAX_FILE_SIZE` | 10485760 | Max upload bytes |
| `AI_SERVICE_URL` | http://localhost:8000 | FastAPI base URL |
| `AI_OUTPUT_DIR` | ../ai-service/output | Generated GLB directory |

### `ai-service/.env`
| Variable | Default | Description |
|----------|---------|-------------|
| `HOST` | 0.0.0.0 | Bind address |
| `PORT` | 8000 | FastAPI port |
| `OUTPUT_DIR` | output | GLB output directory |

### `frontend/.env`
| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_BASE_URL` | http://localhost:5000 | Backend base URL |

### Email and password accounts

The app uses `/api/auth/register`, `/api/auth/login`, `/api/auth/me`, and
`/api/auth/logout`. Sessions are held in an HTTP-only cookie; passwords are
stored as bcrypt hashes. Do not put `JWT_SECRET` in the frontend environment.

Existing Google-created user documents and their generation records are
retained. Those accounts do not have password hashes, so their owners cannot
sign in with a password until an administrator provisions a password through a
separately verified process. Do not register against an existing email as a
way to claim that account. On first startup, the backend removes the obsolete
unique Google-ID index without deleting user documents; the MongoDB role must
be allowed to drop indexes.

---

## Implemented Features

- Drag-and-drop image uploader (PNG / JPG, max 10 MB)
- Image preview before generation
- Generate button with loading state
- Step-by-step progress messages
- TripoSR CPU inference (background removal → 3D reconstruction → GLB export)
- Interactive 3D viewer (orbit, zoom, auto-rotate) via React Three Fiber
- GLB download button
- MongoDB persistence for password accounts and per-user generation history
- Concurrent request protection (one inference at a time)
- Automatic temp-file cleanup

---

## Known Limitations

- CPU inference takes **2–5 minutes** per image on a typical laptop
- No GPU acceleration (no NVIDIA GPU available)
- Only one generation can run at a time (concurrency lock)
- TripoSR works best on images with a single, clearly visible object
- Images with complex backgrounds may produce lower-quality meshes (rembg handles removal automatically)
- No texture baking (vertex colors only) to keep inference time manageable
- MongoDB must be available for registration, login, and generation history
