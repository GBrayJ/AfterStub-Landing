# Stage 1: Build static bundle with locally bundled fonts and assets
FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY index.html privacy.html terms.html child-safety.html sms-opt-in.html vite.config.js ./
COPY public ./public
COPY src ./src

RUN npm run build

# Stage 2: Minimal static web server on 0.0.0.0:8080
FROM nginx:1.27-alpine

LABEL org.opencontainers.image.source="https://github.com/GBrayJ/AfterStub-Landing"

RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
