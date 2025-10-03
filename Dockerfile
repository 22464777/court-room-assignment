FROM node:20-alpine
RUN apk add --no-cache openssl
WORKDIR /app

# Install deps (better cache)
COPY package*.json ./
RUN npm ci

# Prisma client
COPY prisma ./prisma
RUN npx prisma generate

# App code
COPY . .

# Build Next
ENV NODE_ENV=production
RUN npm run build

# Port
ENV PORT=3000
EXPOSE 3000

# Migrate then start
CMD sh -c "npx prisma migrate deploy && npm start"
