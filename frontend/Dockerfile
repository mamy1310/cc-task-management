# Étape 1 : build de l'application React. L'URL de l'API est figée dans le bundle à ce moment-là.
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG REACT_APP_API_URL
RUN npm run build

# Étape 2 : fichiers statiques servis par nginx.
FROM nginx:alpine
LABEL org.opencontainers.image.source=https://github.com/mamy1310/cc-task-management
# Port d'écoute : 80 par défaut, remplacé par la variable PORT fournie par l'hébergeur (Render).
ENV PORT=80
# L'image nginx officielle remplace ${PORT} dans les fichiers de /etc/nginx/templates au démarrage.
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/build /usr/share/nginx/html
