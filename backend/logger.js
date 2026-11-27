/**
 * Journal applicatif (winston) : une ligne JSON horodatée par événement.
 * En production (NODE_ENV=production), sortie console uniquement : l'hébergeur (Render) collecte stdout.
 * En local, aussi dans logs/error.log (erreurs) et logs/combined.log (tout).
 * Ne jamais y écrire de mot de passe ni de jeton.
 * @module logger
 */
const path = require('path');
const winston = require('winston');

const transports = [new winston.transports.Console()];

if (process.env.NODE_ENV !== 'production') {
  const dir = path.join(__dirname, 'logs');
  transports.push(
    new winston.transports.File({ filename: path.join(dir, 'error.log'), level: 'error' }),
    new winston.transports.File({ filename: path.join(dir, 'combined.log') }),
  );
}

module.exports = winston.createLogger({
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports,
});
