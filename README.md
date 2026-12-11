# Imagine3D AI

### Turn 2D Images into Interactive 3D Models with AI

Imagine3D AI is an AI-powered image-to-3D generation platform that transforms ordinary 2D images into interactive 3D models. Upload an image, let the TripoSR AI model reconstruct its 3D geometry, preview the result in an interactive viewer, and download it in GLB format.

---

## Overview

Creating 3D models traditionally requires specialized software, technical skills, and considerable time. Imagine3D AI aims to simplify this process by using artificial intelligence to generate 3D models from single images.

The platform combines AI-powered 3D reconstruction with a modern web interface, making 3D creation more accessible.

## Key Features

- **AI Image-to-3D Generation:** Convert JPG and PNG images into 3D models using TripoSR.
- **Interactive 3D Preview:** View, rotate, and zoom generated models using Three.js.
- **GLB Export:** Download generated 3D models in GLB format.
- **Image Upload:** Upload images through a responsive workspace.
- **Generation History:** Save and revisit previously generated models when database connectivity is available.
- **User Authentication:** Email and password-based account access.
- **Responsive Interface:** Clean user experience with a forest green, cream, and coral visual theme.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| 3D Visualization | Three.js, React Three Fiber, Drei |
| Backend | Node.js, Express.js |
| AI Service | Python, FastAPI |
| AI Model | TripoSR |
| 3D Processing | PyTorch, Trimesh, TorchMCubes |
| Database | MongoDB Atlas |
| Authentication | JWT, bcrypt |

## System Architecture

```text
             USER
               |
               v
       React Frontend
         (Vite)
               |
               v
       Express Backend
          (Node.js)
               |
         Image Upload
               |
               v
        FastAPI Service
               |
               v
          TripoSR AI
               |
       3D Mesh Generation
               |
               v
          GLB Export
               |
               v
       Express Backend
               |
               v
        React Frontend
               |
          Three.js
               |
               v
       Interactive 3D
            Preview
               |
               v
          GLB Download

       MongoDB Atlas
       (Generation History)
```

## How It Works

1. The user uploads a JPG or PNG image.
2. The React frontend sends the image to the Express backend.
3. Express forwards the image to the Python FastAPI service.
4. TripoSR processes the image and reconstructs a 3D representation.
5. The generated mesh is exported as a GLB file.
6. The frontend loads the GLB file using Three.js.
7. The user can rotate, zoom, preview, and download the generated model.

## Project Structure

```text
imagine3d-ai/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── uploads/
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── ai-service/
│   ├── app.py
│   ├── run.py
│   ├── requirements.txt
│   ├── requirements-cpu.txt
│   └── triposr_env/
│
├── README.md
└── .gitignore
```

*Note: The exact files may vary depending on your installed TripoSR repository version.*

## Installation and Setup

### Prerequisites

Install the following:

- Node.js and npm
- Python 3.10
- Git
- MongoDB Atlas account (for persistent generation history)

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/imagine3d-ai.git

cd imagine3d-ai
```

### 2. Set Up the AI Service

```powershell
cd ai-service

python -m venv triposr_env

triposr_env\Scripts\activate

pip install -r requirements-cpu.txt
```

The AI service uses TripoSR for image-to-3D inference. The CPU configuration can run without an NVIDIA GPU, although processing time depends on available system resources.

If you use a different installation configuration, follow the requirements and setup instructions of the TripoSR repository.

### 3. Configure the Backend

```powershell
cd ..\backend

npm install
```

Create a `.env` file in the backend directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
AI_SERVICE_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173
```

Replace the placeholder values with your own configuration. Never commit `.env` files or secrets to GitHub.

### 4. Configure the Frontend

```powershell
cd ..\frontend

npm install
```

Create a frontend `.env` file if required by your API configuration:

```env
VITE_API_BASE_URL=http://localhost:5000
```

Use the environment variable names expected by your existing frontend API configuration.

## Running the Application

Run the three services in separate terminals.

**Terminal 1 – AI Service**

```powershell
cd imagine3d-ai\ai-service

triposr_env\Scripts\activate

python app.py
```

AI service:

`http://localhost:8000`

Health check:

`http://localhost:8000/health`

**Terminal 2 – Backend**

```powershell
cd imagine3d-ai\backend

node server.js
```

Backend:

`http://localhost:5000`

**Terminal 3 – Frontend**

```powershell
cd imagine3d-ai\frontend

npm run dev
```

Frontend:

`http://localhost:5173`

Open the frontend URL in your browser to access Imagine3D AI.

## Demo Workflow

1. Open the Imagine3D AI workspace.
2. Upload a JPG or PNG image.
3. Click **Generate 3D Model**.
4. Wait for AI inference to finish.
5. Explore the generated 3D model.
6. Rotate and zoom the model.
7. Download the GLB file.

## AI Model

Imagine3D AI uses **TripoSR**, an open-source image-to-3D reconstruction model developed by VAST AI Research.

Repository: https://github.com/VAST-AI-Research/TripoSR

TripoSR reconstructs an estimated 3D representation from a single input image. Since only one viewpoint is provided, hidden surfaces and unseen geometry may be estimated rather than perfectly reconstructed.

## Limitations

- Reconstruction quality depends on the input image.
- Single-image reconstruction cannot guarantee accurate hidden geometry.
- CPU inference can take longer than GPU inference.
- Generation history requires a working database connection.
- Generated models may require additional editing for professional production use.

## Future Enhancements

- Multiple image input for improved reconstruction.
- Additional export formats such as OBJ and STL.
- Improved texture quality and mesh refinement.
- Cloud-based AI inference.
- Enhanced model management and sharing.
- Advanced 3D editing capabilities.

## Project Information

**Project:** Imagine3D AI

**Category:** Artificial Intelligence / Computer Vision / 3D Generation

**Core Innovation:** AI-powered single-image-to-3D reconstruction.

**Developed for:** Hackathon MVP Submission

## License

This project uses TripoSR and other open-source dependencies. Refer to their respective licenses and comply with their terms when using or distributing the software.

---

**Imagine3D AI – From Images to 3D Possibilities.**
