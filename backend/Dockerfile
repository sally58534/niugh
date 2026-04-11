FROM node:22-alpine

RUN apk add --no-cache bash openssl openjdk17-jre

WORKDIR /app/backend

COPY backend/package*.json ./
COPY scripts ../scripts
COPY openapi ../openapi

RUN npm install --no-fund --no-audit

COPY backend ./

RUN npm run build

EXPOSE 4000

CMD ["sh", "-c", "npx prisma generate && npx prisma db push && npm run start"]
