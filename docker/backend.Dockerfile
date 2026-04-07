FROM --platform=linux/arm64 node:20-slim AS builder
WORKDIR /app
COPY . .
RUN apt-get update && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*
RUN npm install
RUN cd apps/backend && npx prisma generate
RUN npx turbo run build --filter=@repo/shared-types && npx turbo run build --filter=backend... --no-cache

FROM --platform=linux/arm64 node:20-slim AS runner
WORKDIR /app
COPY --from=builder /app .
RUN apt-get update && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*
EXPOSE 3000
CMD ["sh", "-c", "cd apps/backend && npx prisma migrate deploy && npx prisma db seed && exec node dist/main"]
