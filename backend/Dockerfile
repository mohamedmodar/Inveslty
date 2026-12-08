# syntax=docker/dockerfile:1

# ---- Stage 1: install dependencies and compile TypeScript ----
FROM node:22-bookworm-slim AS build
WORKDIR /app

# python3/make/g++ are only needed if bcrypt has no prebuilt binary for this Node version.
RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# Drop dev dependencies, but keep the already-compiled native modules.
RUN npm prune --omit=dev && npm cache clean --force

# ---- Stage 2: runtime ----
FROM node:22-bookworm-slim AS runtime
WORKDIR /app

ENV NODE_ENV=production \
    PORT=9000

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
COPY data ./data

# Run as the unprivileged user that ships with the official Node image.
USER node

EXPOSE 9000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:9000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "dist/index.js"]
