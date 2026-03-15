# ── Build stage ───────────────────────────────────────
FROM node:20-alpine AS base

WORKDIR /app

# Copy package files first (better layer caching)
COPY package*.json ./

# Install production deps only
RUN npm ci --omit=dev

# Copy source
COPY . .

# ── Runtime ───────────────────────────────────────────
EXPOSE 5000

# Use node directly (not nodemon) in production
CMD ["node", "server.js"]