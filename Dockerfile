FROM node:20-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@9.15.9 --activate

# Stage 1: Install dependencies
FROM base AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Stage 1b: Development runner (used by docker-compose.dev.yml)
FROM deps AS dev
WORKDIR /app
ENV NODE_ENV=development
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3008
ENV HOSTNAME="0.0.0.0"
EXPOSE 3008
CMD ["pnpm", "dev", "-p", "3008", "-H", "0.0.0.0"]

# Stage 2: Build application
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG NEXT_PUBLIC_FEEDBACK_API_URL=
ARG NEXT_PUBLIC_PROJECTS_API_URL=
ARG NEXT_PUBLIC_AUTH_ME_URL=
ARG NEXT_PUBLIC_ADMIN_PREVIEW=false
ARG NEXT_PUBLIC_ARTICLES_API_URL=
ARG NEXT_PUBLIC_TIMELINE_API_URL=

ENV NEXT_PUBLIC_FEEDBACK_API_URL=$NEXT_PUBLIC_FEEDBACK_API_URL
ENV NEXT_PUBLIC_PROJECTS_API_URL=$NEXT_PUBLIC_PROJECTS_API_URL
ENV NEXT_PUBLIC_AUTH_ME_URL=$NEXT_PUBLIC_AUTH_ME_URL
ENV NEXT_PUBLIC_ADMIN_PREVIEW=$NEXT_PUBLIC_ADMIN_PREVIEW
ENV NEXT_PUBLIC_ARTICLES_API_URL=$NEXT_PUBLIC_ARTICLES_API_URL
ENV NEXT_PUBLIC_TIMELINE_API_URL=$NEXT_PUBLIC_TIMELINE_API_URL
ENV NEXT_TELEMETRY_DISABLED=1

RUN pnpm build

# Stage 3: Production runner
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3008
ENV HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3008

CMD ["node", "server.js"]

