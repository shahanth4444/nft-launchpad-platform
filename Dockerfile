# Multi-stage Dockerfile for NFT Launchpad

# ============================================
# Stage 1: Contracts (Hardhat Node)
# ============================================
FROM node:20-alpine AS contracts

WORKDIR /app

# Install curl for healthcheck
RUN apk add --no-cache curl

# Copy package files
COPY package*.json ./

# Install all dependencies (including dev dependencies for Hardhat)
RUN npm ci --legacy-peer-deps

# Copy contract files and configuration
COPY hardhat.config.js ./
COPY contracts ./contracts
COPY scripts ./scripts
COPY test ./test
COPY allowlist.json ./

# Compile contracts
RUN npx hardhat compile

# Expose Hardhat node port
EXPOSE 8545

# Default command (can be overridden in docker-compose)
CMD ["npx", "hardhat", "node"]

# ============================================
# Stage 2: Frontend Dependencies
# ============================================
FROM node:20-alpine AS frontend-deps

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --legacy-peer-deps

# ============================================
# Stage 3: Frontend Builder
# ============================================
FROM node:20-alpine AS frontend-builder

WORKDIR /app

# Copy dependencies from previous stage
COPY --from=frontend-deps /app/node_modules ./node_modules

# Copy source files
COPY package*.json ./
COPY next.config.ts ./
COPY tsconfig.json ./
COPY postcss.config.mjs ./
COPY app ./app
COPY frontend ./frontend
COPY public ./public
COPY allowlist.json ./

# Set environment for build
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Build Next.js application
RUN npm run build

# ============================================
# Stage 4: Frontend Production
# ============================================
FROM node:20-alpine AS frontend

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Create non-root user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy necessary files from builder
COPY --from=frontend-builder /app/public ./public
COPY --from=frontend-builder /app/.next/standalone ./
COPY --from=frontend-builder /app/.next/static ./.next/static
COPY --from=frontend-builder /app/package.json ./

# Set ownership
RUN chown -R nextjs:nodejs /app

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]

