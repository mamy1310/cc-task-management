// Point d'entrée du serveur backend
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const logger = require('./logger');

// Refuse de démarrer avec un secret absent ou devinable : sans lui, n'importe qui pourrait forger un JWT.
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  logger.error('JWT_SECRET manquant ou trop court (32 caractères minimum). Voir .env.example.');
  process.exit(1);
}

connectDB();

const app = express();
app.disable('x-powered-by');
// Derrière le proxy de l'hébergeur (Render), req.ip = IP du client lue dans X-Forwarded-For.
app.set('trust proxy', 1);

// Une ligne par requête : méthode, chemin, statut, durée. Jamais le corps ni les en-têtes (jeton).
app.use((req, res, next) => {
  const start = Date.now();
  const { method, path } = req;
  res.on('finish', () => {
    logger.info('request', {
      method,
      path,
      status: res.statusCode,
      durationMs: Date.now() - start,
    });
  });
  next();
});

// Seules les origines listées dans CORS_ORIGIN (séparées par des virgules) peuvent appeler l'API depuis un navigateur.
app.use(cors({ origin: (process.env.CORS_ORIGIN || 'http://localhost:3000').split(',') }));
app.use(express.json({ limit: '10kb' }));

/**
 * État de santé de l'API, sans authentification : utilisé par la supervision (Uptime Kuma, Render).
 *
 * @name GET /api/health
 * @function
 * @returns {object} 200 `{ status: "ok", db: "up" }` si MongoDB est connecté ;
 * 503 `{ status: "error", db: "down" }` sinon.
 */
app.get('/api/health', (req, res) => {
  if (mongoose.connection.readyState === 1) {
    return res.json({ status: 'ok', db: 'up' });
  }
  res.status(503).json({ status: 'error', db: 'down' });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/tasks', require('./routes/tasks'));

// Erreurs remontées par Express (ex. JSON mal formé) : réponse JSON, sans pile d'appels côté client.
app.use((err, req, res, _next) => {
  logger.error(err.stack);
  const status = err.status && err.status < 500 ? err.status : 500;
  res.status(status).json({ msg: status === 500 ? 'Erreur serveur' : 'Requête invalide' });
});

const PORT = process.env.PORT || 5000;

// Écoute seulement si le fichier est lancé directement (node server.js) : les tests importent `app`.
if (require.main === module) {
  app.listen(PORT, () => logger.info(`Server running on port ${PORT}`));
}

module.exports = app;
