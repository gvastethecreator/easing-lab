# Deployment

Easing Lab deploys to GitHub Pages from `.github/workflows/pages.yml` after the full application and Chromium smoke gates pass.

Build the Pages artifact locally:

```bash
pnpm install --frozen-lockfile
pnpm run verify
pnpm run smoke:ui
pnpm run build:pages
pnpm exec vite preview --host 127.0.0.1 --base=/easing-lab/
```

The public URL is `https://gvastethecreator.github.io/easing-lab/`. The workflow must be pushed to `main` before GitHub can publish it.
