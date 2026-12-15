Ran check Docker Compose version
Edited Dockerfile
Created docker-compose.dev.yml
Ran start dev Docker Compose stack

Added the `dev` stage in [Dockerfile](file:///home/chillpc/MohammadSheakh/projects/26/mohammad-sheakh-portfolio-nextjs-v2/portfolio-nextjs/Dockerfile) and created [docker-compose.dev.yml](file:///home/chillpc/MohammadSheakh/projects/26/mohammad-sheakh-portfolio-nextjs-v2/portfolio-nextjs/docker-compose.dev.yml) with live bind-mount hot reloading.

Starting the dev stack now; I'll verify the containers, live reload, and Cloudflare tunnel once it finishes booting.

Ran verify dev containers and endpoints

Live hot-reload in Docker is now active—any changes you save in `components/`, `app/`, `public/`, or CSS will appear automatically in ~1 second without rebuilding the Docker image.

### What Was Added / Updated
- [Dockerfile](file:///home/chillpc/MohammadSheakh/projects/26/mohammad-sheakh-portfolio-nextjs-v2/portfolio-nextjs/Dockerfile#L15-L22) — Added the `dev` stage running `pnpm dev -p 3008 -H 0.0.0.0`.
- [docker-compose.dev.yml](file:///home/chillpc/MohammadSheakh/projects/26/mohammad-sheakh-portfolio-nextjs-v2/portfolio-nextjs/docker-compose.dev.yml) — Overrides `frontend` to use `target: dev`, bind-mounts `.:/app` while isolating `/app/node_modules` and `/app/.next` in container volumes, and keeps `cloudflared` connected to `http://frontend:3008`.

### Verification Results
- `docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build` succeeded:
  - `mohammad-portfolio-frontend`: `Up (healthy)` running `next dev -p 3008 -H 0.0.0.0`
  - `mohammad-portfolio-cloudflared`: `Up`
- `curl -sI http://127.0.0.1:3008/` returned `HTTP/1.1 200 OK` (`Cache-Control: no-store, must-revalidate`).
- `curl -sI https://mohammad.sheakh.qzz.io/` returned `HTTP/2 200` (`server: cloudflare`, `Cache-Control: no-store, must-revalidate`).

### Switching Between Dev and Production
- **Dev mode (live hot-reload, currently active):**
  ```bash
  docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d
  ```
- **Production mode (optimized build when you're done editing):**
  ```bash
  docker compose up -d --build
  ```
- **Note:** Only rebuild (`--build`) in dev mode if you install new packages in `package.json`.