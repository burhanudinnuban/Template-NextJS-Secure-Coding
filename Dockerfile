# syntax=docker/dockerfile:1.7
# Multi-stage build producing a minimal, non-root image with the Next.js standalone server.

ARG NODE_IMAGE=node:24-alpine

# ---------- 1. Dependencies ----------
FROM ${NODE_IMAGE} AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# ---------- 2. Build ----------
FROM deps AS build
COPY . .
# NEXT_PUBLIC_* values are embedded into the browser bundle at build time (never secrets).
ARG NEXT_PUBLIC_APP_NAME="Secure App"
ARG NEXT_PUBLIC_API_BASE_PATH=/api/v1
ARG NEXT_PUBLIC_MAX_UPLOAD_MB=10
ARG NEXT_PUBLIC_ALLOWED_UPLOAD_TYPES=image/png,image/jpeg,image/webp,application/pdf
ENV NEXT_TELEMETRY_DISABLED=1 \
    NEXT_OUTPUT_STANDALONE=true \
    NEXT_PUBLIC_APP_NAME=${NEXT_PUBLIC_APP_NAME} \
    NEXT_PUBLIC_API_BASE_PATH=${NEXT_PUBLIC_API_BASE_PATH} \
    NEXT_PUBLIC_MAX_UPLOAD_MB=${NEXT_PUBLIC_MAX_UPLOAD_MB} \
    NEXT_PUBLIC_ALLOWED_UPLOAD_TYPES=${NEXT_PUBLIC_ALLOWED_UPLOAD_TYPES}
RUN npm run build

# ---------- 3. Runtime ----------
FROM ${NODE_IMAGE} AS runtime
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
WORKDIR /app
# The runtime only needs `node`: remove the package managers bundled with the base image
# (smaller attack surface; their own dependencies are a common source of CVEs).
RUN apk add --no-cache tini \
 && rm -rf /usr/local/lib/node_modules /opt/yarn-* \
    /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /usr/local/bin/yarn /usr/local/bin/yarnpkg

COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static

USER node
EXPOSE 3000

# Server-only settings are read at runtime, e.g.:
#   docker run -e BACKEND_INTERNAL_URL=http://backend:4000 secure-frontend
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/healthz || exit 1

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "server.js"]
