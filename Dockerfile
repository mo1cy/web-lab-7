FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY src ./src
COPY forms ./forms
COPY openapi.yaml ./
CMD ["node", "src/server.js"]