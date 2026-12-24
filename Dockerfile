# syntax=docker/dockerfile:1

# Source is cloned from the public repository, so the build needs no local source tree.
ARG REPO_URL=https://github.com/ahashrafi6/pardis.git
ARG REPO_REF=main

FROM node:24-bookworm-slim AS base

ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# Fetch application source from git.
FROM base AS source

ARG REPO_URL
ARG REPO_REF

RUN apt-get update \
  && apt-get install -y --no-install-recommends git \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /src
RUN git clone --depth 1 --branch "${REPO_REF}" "${REPO_URL}" . \
  && rm -rf .git

# Install dependencies and generate the Prisma client for the Linux runtime.
FROM base AS deps

COPY --from=source /src/package.json /src/package-lock.json ./
COPY --from=source /src/prisma ./prisma
RUN npm ci && npx prisma generate

# Build the Next.js standalone server.
FROM base AS builder

COPY --from=deps /app/node_modules ./node_modules
COPY --from=source /src/. .

ARG NEXT_PUBLIC_SITE_URL=https://pardis-service.ir
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
# next build does not query the database, but Prisma needs a syntactically valid URL.
ENV DATABASE_URL="mysql://build:build@127.0.0.1:3306/pardis"

RUN npm run build

# One-shot service: apply migrations, then seed only when the database is empty.
FROM base AS migrator

ENV NODE_ENV=production

COPY --from=deps /app/node_modules ./node_modules
COPY --from=source /src/package.json /src/package-lock.json ./
COPY --from=source /src/prisma ./prisma
COPY --from=source /src/docker/migrate.sh /usr/local/bin/migrate.sh
RUN chmod +x /usr/local/bin/migrate.sh

CMD ["/usr/local/bin/migrate.sh"]

# Production runtime image (Next.js standalone server).
FROM base AS runner

ENV NODE_ENV=production \
  PORT=3000 \
  HOSTNAME=0.0.0.0

RUN groupadd --system --gid 1001 nodejs \
  && useradd --system --uid 1001 --gid nodejs --home-dir /app nextjs

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Prisma's query engine and generated client live outside Next's trace.
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/@prisma/client ./node_modules/@prisma/client

RUN mkdir -p public/uploads && chown -R nextjs:nodejs public/uploads

USER nextjs
EXPOSE 3000

CMD ["node", "server.js"]
