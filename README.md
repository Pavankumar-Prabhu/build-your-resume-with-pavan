# Resume Canvas Builder

A Next.js resume builder that lets users create, edit, save, preview, and download resumes from multiple templates with MongoDB persistence.

## Tech Stack

- Next.js 16 with the App Router
- React 19 + TypeScript
- MongoDB Atlas + Mongoose
- Plain CSS for UI styling
- `html2canvas` + `jspdf` for PDF export
- Optional OpenAI integration with a local fallback for AI suggestions

## Features Implemented

- Create a new resume
- Edit and save resumes anytime
- Resume data stored in MongoDB, not localStorage-only
- Multiple templates:
  - `Aurora` free
  - `Mosaic` free
  - `Executive` paid/locked until simulated upgrade
- Template preview before applying
- PDF download from the live preview
- AI assistance:
  - Generate summary
  - Suggest skills
  - Improve work experience descriptions

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` from `.env.example` and add:

```bash
MONGODB_URI=your-mongodb-atlas-uri
OPENAI_API_KEY=optional
OPENAI_MODEL=gpt-4.1-mini
```

3. Run locally:

```bash
npm run dev
```

4. Open `http://localhost:3000`

## Deployment

GitHub Pages is not suitable for this app because it can only host static sites, while this project uses Next.js server routes and a MongoDB-backed runtime. The GitHub-based production path for this repo is:

- GitHub for source control
- GitHub Actions for CI/CD
- GitHub Container Registry (`ghcr.io`) for Docker images
- A real runtime target such as Vercel, Render, Railway, EC2, DigitalOcean, or any VPS that can run Docker Compose

### GitHub Actions Workflows

- `CI`: runs `npm ci`, `npm run lint`, and `npm run build` on pushes and pull requests
- `Publish Docker Image`: builds and pushes a production image to `ghcr.io/<owner>/<repo>` on every push to `main`
- `Deploy To Docker Host`: optional manual workflow that SSHes into a server, pulls the image from GHCR, and restarts the Compose stack

### Docker

Build locally:

```bash
docker build -t resume-canvas-builder .
```

Run with Compose:

```bash
docker compose up -d --build
```

### GitHub Secrets

No extra secrets are needed for:

- `CI`
- `Publish Docker Image`

Those workflows use the built-in `GITHUB_TOKEN`.

Add these GitHub repository or environment secrets only if you want to use the optional `Deploy To Docker Host` workflow:

- `DEPLOY_HOST`: server IP or hostname
- `DEPLOY_USER`: SSH username
- `DEPLOY_SSH_KEY`: private SSH key for that server
- `DEPLOY_APP_DIR`: target directory on the server, for example `/opt/resume-canvas-builder`
- `GHCR_USERNAME`: GitHub username that can pull from GHCR
- `GHCR_TOKEN`: GitHub personal access token with package read access
- `MONGODB_URI`: production MongoDB Atlas connection string
- `OPENAI_API_KEY`: production OpenAI key
- `OPENAI_MODEL`: usually `gpt-4.1-mini`

### Recommended Live Hosting

If you want the simplest live deployment today, use:

1. GitHub repository for code
2. Vercel for hosting
3. MongoDB Atlas for the database

If you want Docker-based hosting, use:

1. GitHub repository
2. GitHub Actions + GHCR
3. A VPS or cloud VM running Docker Compose

## Assumptions

- Premium access is simulated per resume with an `Upgrade` action.
- MongoDB collections are created automatically when the first resume is saved.
- OpenAI is optional; without an API key, the AI assistant falls back to built-in content generation logic.
