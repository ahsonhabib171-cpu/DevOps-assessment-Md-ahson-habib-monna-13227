# =============================================================================
# CloudScale SaaS API — hardened multi-stage image
# Stage 1 resolves dependencies; stage 2 ships only the runtime closure.
# Rationale: build toolchain (python3/make/g++) needed for native modules never
# reaches production, cutting image size and CVE surface.
# =============================================================================
FROM node:20-alpine AS builder

WORKDIR /usr/src/app

# Toolchain required to compile native addons (e.g. pg native bindings).
RUN apk add --no-cache python3 make g++

# Copy manifests first so this layer is cached until dependencies change.
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

COPY src ./src

# Drop devDependencies from the production node_modules tree.
RUN npm prune --omit=dev

# =============================================================================
# Stage 2: minimal hardened runtime
# =============================================================================
FROM node:20-alpine AS runtime

LABEL org.opencontainers.image.title="cloudscale-saas-api" \
      org.opencontainers.image.description="CloudScale SaaS reference microservice" \
      org.opencontainers.image.licenses="MIT"

ENV NODE_ENV=production \
    PORT=8080 \
    NPM_CONFIG_LOGLEVEL=warn

WORKDIR /usr/src/app

# Patch base-image packages, then discard the package index.
RUN apk update && apk upgrade --no-cache && rm -rf /var/cache/apk/*

COPY --chown=node:node --from=builder /usr/src/app/package.json ./
COPY --chown=node:node --from=builder /usr/src/app/node_modules ./node_modules
COPY --chown=node:node --from=builder /usr/src/app/src ./src

# Least privilege: the node base image ships an unprivileged uid 1000.
USER node

EXPOSE 8080

HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:8080/healthz || exit 1

# Exec form: node becomes PID 1 and receives SIGTERM directly, which is what
# allows the graceful-shutdown handler in src/server.js to drain connections.
CMD ["node", "src/server.js"]
