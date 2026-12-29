# Stage 1: Install all dependencies for dev and frontend build
FROM oven/bun:1-slim AS deps
WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Stage 2: Install production-only dependencies (react / react-dom for Bun SSR)
FROM oven/bun:1-slim AS prod-deps
WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production

# Stage 3: Development runtime with hot reload (used with bind-mount volumes in docker-compose.yml)
FROM deps AS dev

ENV NODE_ENV=development
ENV PORT=3000

COPY bun-env.d.ts bunfig.toml tsconfig.json build.ts ./
COPY src ./src
COPY public ./public

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD bun -e "const r = await fetch('http://127.0.0.1:' + (process.env.PORT ?? 3000) + '/health'); if (!r.ok) process.exit(1);"

CMD ["bun", "--hot", "src/index.ts"]

# Stage 4: Build the frontend bundle with Bun + Tailwind v4
FROM deps AS builder

COPY build.ts bun-env.d.ts bunfig.toml tsconfig.json ./
COPY src ./src
RUN bun run build

# Stage 5: Lean production runtime serving SSR HTML, dist/, public/, API & discovery routes
FROM oven/bun:1-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY public ./public
COPY src ./src
COPY package.json tsconfig.json ./

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD bun -e "const r = await fetch('http://127.0.0.1:' + (process.env.PORT ?? 3000) + '/health'); if (!r.ok) process.exit(1);"

CMD ["bun", "src/prod-server.ts"]
