# Build context = repository root. No host ports; reverse-proxy later.
FROM node:20-bookworm-slim AS deps
WORKDIR /app
COPY web/package.json ./
RUN npm install

FROM node:20-bookworm-slim AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY web ./
# Keep root data/ as canonical — refresh into web/data during image build
COPY data ./data
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:20-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV OWNER_AUTH_FILE=/var/lib/arte-groups/owner-auth.json

RUN groupadd -r arte && useradd -r -g arte arte \
  && mkdir -p /var/lib/arte-groups \
  && chown -R arte:arte /var/lib/arte-groups

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY web/docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh \
  && chown -R arte:arte /app

# Start as root so entrypoint can chown the auth volume, then drop to arte.
USER root
EXPOSE 3000
ENTRYPOINT ["/app/docker-entrypoint.sh"]
