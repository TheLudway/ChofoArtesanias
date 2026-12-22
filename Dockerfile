# Stage 1: Build the frontend bundle with Bun + Tailwind v4
FROM oven/bun:1-slim AS builder
WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY build.ts bun-env.d.ts bunfig.toml tsconfig.json ./
COPY src ./src
RUN bun run build

# Stage 2: Lean production runtime serving dist/, public/, and API routes
FROM oven/bun:1-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY --from=builder /app/dist ./dist
COPY public ./public
COPY src/prod-server.ts ./src/prod-server.ts
COPY src/server ./src/server
COPY src/domain ./src/domain
COPY src/data ./src/data
COPY package.json tsconfig.json ./

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD bun -e "const r = await fetch('http://127.0.0.1:' + (process.env.PORT ?? 3000) + '/health'); if (!r.ok) process.exit(1);"

CMD ["bun", "src/prod-server.ts"]
