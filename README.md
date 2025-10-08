Kube Credential — Microservice Assignment

Overview
- Two Node.js (TypeScript) microservices: Issuance and Verification
- One React (TypeScript) frontend with two pages
- Each backend accepts JSON credentials and persists to a simple JSON file store
- Dockerized services with Kubernetes manifests for Deployments, Services, and Ingress

Assumptions
- Credential uniqueness is determined by a required `id` field inside the credential JSON.
- Persistence uses a shared PersistentVolumeClaim mounted at `/data` for both services; file path `/data/issued.json`.
- Worker identity is taken from `HOSTNAME` (Kubernetes pod name). Responses include messages like `credential issued by worker-abc123`.
- Frontend uses environment variables to point to API bases: `VITE_ISSUANCE_API_URL`, `VITE_VERIFICATION_API_URL`.
- Ingress example targets NGINX Ingress. For AWS, you can adapt to ALB Ingress Controller.

Architecture
- issuance-service (Express + TypeScript)
  - POST `/issue`: Accepts credential JSON, stores by `id` if new, returns message + worker + timestamp
  - GET `/healthz`: Liveness/health check
  - Store: JSON file `/data/issued.json`
- verification-service (Express + TypeScript)
  - POST `/verify`: Accepts credential JSON, checks if `id` exists, returns status + worker + timestamp if valid
  - GET `/healthz`: Liveness/health check
  - Store: Reads shared JSON file `/data/issued.json`
- frontend (React + Vite + TypeScript)
  - Issuance page: Textarea for JSON, calls issuance API, shows response
  - Verification page: Textarea for JSON, calls verification API, shows result

Local Development
- Requirements: Node 18+, pnpm or npm, Docker, kubectl, a Kubernetes cluster (e.g., kind, minikube, EKS)

Backend services
- Install & run Issuance:
  - `cd services/issuance`
  - `npm install`
  - `npm run dev`
- Install & run Verification:
  - `cd services/verification`
  - `npm install`
  - `npm run dev`

Frontend app
- `cd frontend`
- `npm install`
- Set environment variables in `.env`:
  - `VITE_ISSUANCE_API_URL=http://localhost:4001`
  - `VITE_VERIFICATION_API_URL=http://localhost:4002`
- `npm run dev`

API Contracts
- Issuance
  - POST `/issue`
    - Body: Credential JSON with at least `{ "id": string, ... }`
    - 201 if newly issued; 200 with `already issued` message if exists
    - Example response (new):
      `{ "status":"issued", "worker":"worker-xyz", "message":"credential issued by worker-xyz", "timestamp": "2025-01-01T00:00:00.000Z" }`
    - Example response (exists): `{ "status":"exists", "message":"credential already issued" }`
- Verification
  - POST `/verify`
    - Body: Credential JSON with at least `{ "id": string }`
    - 200 if found: `{ "valid": true, "worker":"worker-xyz", "timestamp": "..." }`
    - 404 if not found: `{ "valid": false, "message":"credential not found" }`

Docker
- Issuance: `cd services/issuance && docker build -t <user>/issuance:latest .`
- Verification: `cd services/verification && docker build -t <user>/verification:latest .`
- Frontend: `cd frontend && docker build -t <user>/frontend:latest .`

Kubernetes (example with NGINX Ingress)
- `kubectl apply -f k8s/namespace.yaml`
- `kubectl apply -f k8s/pvc.yaml`
- Update container images in `k8s/*-deployment.yaml` to your pushed images
- `kubectl apply -f k8s/issuance-deployment.yaml -f k8s/issuance-service.yaml`
- `kubectl apply -f k8s/verification-deployment.yaml -f k8s/verification-service.yaml`
- `kubectl apply -f k8s/frontend-deployment.yaml -f k8s/frontend-service.yaml`
- `kubectl apply -f k8s/ingress.yaml`

Cloud Hosting (AWS example)
- Build and push images to Docker Hub or ECR
- Create EKS cluster with NGINX or ALB ingress
- Apply manifests; point DNS to LoadBalancer of the ingress controller

Testing
- Backends: Jest + Supertest
  - `npm test` within each service directory
- Frontend: Vitest + React Testing Library
  - `npm test` in `frontend`

Project Structure
- `services/issuance`: Issuance microservice
- `services/verification`: Verification microservice
- `frontend`: React app (Vite)
- `k8s`: Kubernetes manifests

Render + Vercel Deployment
- Why this setup
  - Frontend on Vercel (static CDN, instant previews)
  - Backends on Render (long-running Node services)
  - Free tier note: Disks are not available on free web services, so Issuance uses Postgres instead of local files; Verification calls Issuance over HTTP
- One-time prep
  - Ensure Node 20 is used (`.nvmrc` provided). Use Node 18+ if you prefer.
  - Create a free Postgres (Neon or Supabase) and get `DATABASE_URL` (ensure SSL is enabled, e.g., `?sslmode=require`)
- Deploy backends to Render
  - In Render Dashboard, New → Blueprint → Connect this repo
  - Render reads `render.yaml` and provisions:
    - Web Service `kube-credential-issuance` (root `services/issuance`) with `DATA_PROVIDER=postgres`
    - Web Service `kube-credential-verification` (root `services/verification`) with `ISSUANCE_API_URL` wired to Issuance’s public URL
  - Both expose `/healthz` and auto-deploy on push
  - After first deploy, add to Issuance service env vars:
    - `DATABASE_URL=<your Neon/Supabase connection string>`
  - Redeploy Issuance; the table will be created automatically
  - Optional: set `CORS_ORIGIN` on both to your frontend domain once it’s live
- Deploy frontend to Vercel
  - Create a new Vercel project and set Root Directory to `frontend`
  - Build command: `npm run build` (auto) | Output: `dist`
  - Set Environment Variables:
    - `VITE_ISSUANCE_API_URL=https://<issuance-service>.onrender.com`
    - `VITE_VERIFICATION_API_URL=https://<verification-service>.onrender.com`
  - Trigger a deploy; Vercel serves the static build from CDN
- CORS
  - Backends accept CORS from any origin by default
  - In production, set `CORS_ORIGIN=https://<your-vercel-domain>` on both services

Design Decisions
- Simplicity: JSON file store for ease of demo and testing. In production, use a managed database (e.g., DynamoDB/Postgres) or an event log.
- Worker identity: Use `HOSTNAME` for visibility on which pod handled the request.
- Shared PVC: Ensures verification is consistent with issuance in a cluster setting.

Deliverables
- Source code including tests and manifests (this repo)
- Screenshots/recordings: Include under `docs/` (add your own captured assets)
- Hosted frontend URL and Google Drive link in submission email

Contact Info
- Name: YOUR NAME HERE
- Email: YOUR EMAIL HERE
- Contact Number: YOUR NUMBER HERE
