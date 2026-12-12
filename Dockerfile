# syntax=docker/dockerfile:1

# =============================================================================
# Dockerfile for Render.com (Docker Web Service)
# Node.js 24 LTS — Next.js 16 + Prisma 7 + bcrypt
# Render injects PORT (default 10000); we forward it to `next start`.
# =============================================================================

# ---------- 1. Base ----------
FROM node:24-bookworm-slim AS base
WORKDIR /app

# ---------- 2. Install dependencies ----------
# prisma CLI is a devDependency and `postinstall` runs `prisma generate`,
# so we install the full dependency tree here (including devDependencies).
FROM base AS deps
RUN apt-get update && apt-get install -y --no-install-recommends \
      openssl \
      ca-certificates \
      python3 \
      make \
      g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
COPY prisma.config.ts ./
COPY prisma ./prisma

RUN npm ci

# ---------- 3. Build ----------
FROM deps AS builder
ENV NEXT_TELEMETRY_DISABLED=1

COPY . .

RUN npm run build

# ---------- 4. Runtime ----------
FROM base AS runner
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1

RUN apt-get update && apt-get install -y --no-install-recommends \
      openssl \
      ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Keep the full node_modules so the `prisma` CLI remains available for
# running `prisma migrate deploy` as a Render Release Command.
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/next.config.mjs ./next.config.mjs
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./prisma.config.ts
COPY --from=builder /app/tsconfig.json ./tsconfig.json

# Render's default port for Docker web services is 10000.
EXPOSE 10000

# `$PORT` is set by Render. Fallback to 10000 for local `docker run`.
# Use `exec` so SIGTERM from Render reaches Next.js directly for graceful shutdown.
CMD ["sh", "-c", "exec ./node_modules/.bin/next start -p \"${PORT:-10000}\""]
