FROM --platform=linux/arm64 node:20-slim AS builder
WORKDIR /app
COPY . .
RUN npm install
RUN npx turbo run build --filter=frontend... --no-cache

FROM --platform=linux/arm64 nginx:alpine AS runner
COPY --from=builder /app/apps/frontend/dist /usr/share/nginx/html
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
