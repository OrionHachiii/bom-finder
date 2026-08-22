<div align="center">

# BOM Finder

### Turn a hardware idea into a structured bill of materials

[Live Demo](https://orionhachiii.github.io/bom-finder/) · [Video Demo](https://www.youtube.com/watch?v=znYuKo6A8Y0) · [Report a Bug](../../issues)

</div>

> [!IMPORTANT]
> BOM Finder is an early demo and does not represent the final product or final output quality. The GitHub Pages site is a static showcase; AI generation, live supplier lookup, accounts, and saved projects require the backend.

## About

BOM Finder is an experimental full-stack tool for hardware makers. It turns a natural-language idea or a set of component tags into a project concept and bill of materials (BOM), then helps organize supplier offers and estimated costs.

This project was built with AI-assisted development. AI helped with implementation, iteration, and documentation; product decisions and final review remain human-directed.

## Demo video

[![Watch the BOM Finder demo](https://img.youtube.com/vi/znYuKo6A8Y0/maxresdefault.jpg)](https://www.youtube.com/watch?v=znYuKo6A8Y0)

## Current demo features

- Generate hardware project concepts from tags or plain English
- Produce a structured BOM with quantities and search keywords
- Explore curated starter templates
- Collect and score supplier offers, with fallback demo data
- Export a project blueprint as PDF
- Save projects when the authenticated full-stack app is running

## Architecture

```text
frontend/                 Next.js user interface
backend/                  FastAPI application
  crawler/                Normalization and deduplication
  providers/              Supplier integrations and fallbacks
  recommend/              Curated project recommendations
.github/workflows/        GitHub Pages deployment
```

The browser calls the FastAPI service. Gemini credentials remain on the backend and are never exposed through `NEXT_PUBLIC_*` variables.

## Run locally

Requirements: Node.js 20+, Python 3.11+, and an optional Gemini API key.

```bash
git clone https://github.com/OrionHachiii/bom-finder.git
cd bom-finder

cp .env.example .env
# Open .env and replace placeholders with your own credentials.

python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn backend.main:app --reload
```

In another terminal:

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:3000`. Without `GEMINI_API_KEY`, the backend uses its local fallback generator.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | Optional | Enables Gemini-backed project generation |
| `NEXT_PUBLIC_API_URL` | Local/full-stack | Public URL of the FastAPI backend |
| `CORS_ORIGINS` | Full-stack | Comma-separated allowed frontend origins |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth client secret; server-side only |
| `NEXTAUTH_SECRET` | Optional | Secret used by NextAuth; server-side only |

Use [.env.example](.env.example) as the template. Never place a real API key directly in source code or commit a `.env` file.

## GitHub Pages deployment

The workflow in `.github/workflows/deploy-pages.yml` publishes the static showcase from `frontend/`. In repository settings, select **GitHub Actions** as the Pages source. The full backend must be deployed separately to a service that supports Python processes and persistent storage.

## Status and limitations

- This repository is a demo, not production software.
- Supplier results may use fallback data when a source blocks automated requests.
- Prices, stock, compatibility, and safety details must be independently verified before purchasing or building.
- The database reset route is intended for local development only.

## License

Released under the [MIT License](LICENSE).
