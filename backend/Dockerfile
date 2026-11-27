FROM node:22-alpine
LABEL org.opencontainers.image.source=https://github.com/mamy1310/cc-task-management
# En production, les logs ne vont que sur la sortie standard (voir logger.js).
ENV NODE_ENV=production
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
USER node
EXPOSE 5000
CMD ["node", "server.js"]
