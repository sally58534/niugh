FROM node:22-alpine

RUN apk add --no-cache bash openjdk17-jre

WORKDIR /app/ui

COPY ui/package*.json ./
COPY scripts ../scripts
COPY openapi ../openapi

RUN npm install --no-fund --no-audit

COPY ui ./

ARG NEXT_PUBLIC_API_URL=http://localhost:4000/api
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start", "--", "--hostname", "0.0.0.0", "--port", "3000"]
