# Creator AI Studio

An AI-assisted UGC and product-video workspace. Upload a product reference, brief the creative assistant, refine a storyboard, and prepare a vertical video.

## Current build
- Mobile-first creative workspace with product-reference upload and preview.
- Prompt/chat panel and editable scene plan.
- Product consistency checklist and 9:16 video brief.
- Clear integration boundary: live AI chat, online visual research, and video rendering require provider credentials and a secure backend. This repository does not pretend to render a finished video until a video provider is connected.

## Run locally

```bash
npm install
npm run dev
```

## Next integrations
1. Secure AI chat endpoint (Gemini/OpenAI) with image input.
2. Licensed visual search (e.g. Unsplash/Pexels APIs) and source attribution.
3. Video generation provider endpoint, job polling, preview and export.

Never put private API keys in frontend source code or commit them to GitHub. Use server-side environment secrets for production.


## Deployment

The site is deployed to GitHub Pages using the Actions workflow in `.github/workflows/deploy.yml`.
