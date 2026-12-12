FROM node:24.24.0-bookworm-slim AS workspace
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/* \
 && npm install -g pnpm@11.25.0
WORKDIR /app
COPY --chown=node:node . .
USER node
RUN pnpm install --frozen-lockfile
FROM workspace AS web
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm --filter @creatorhub/web build
CMD ["pnpm","--filter","@creatorhub/web","start","--hostname","0.0.0.0"]
FROM workspace AS api
CMD ["pnpm","--filter","@creatorhub/api","start"]
