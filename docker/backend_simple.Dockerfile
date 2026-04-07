FROM node:18-alpine
RUN apk add --no-cache openssl libc6-compat
WORKDIR /app
COPY . .
RUN npm install
# Ensure prisma generate runs before build
RUN cd apps/backend && npx prisma generate
RUN npx turbo run build --filter=@repo/shared-types && npx turbo run build --filter=backend... --no-cache
EXPOSE 3000
CMD ["node", "apps/backend/dist/main"]
