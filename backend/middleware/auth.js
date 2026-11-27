const jwt = require('jsonwebtoken');

/**
 * Middleware d'authentification Express.
 *
 * Lit le JWT dans l'en-tête `x-auth-token`, le vérifie avec `JWT_SECRET`
 * et place l'utilisateur décodé (`{ id }`) dans `req.user`.
 *
 * @module middleware/auth
 * @param {object} req Requête Express entrante.
 * @param {object} res Réponse Express : 401 si le jeton est absent, invalide ou expiré.
 * @param {Function} next Appelé seulement si le jeton est valide.
 * @returns {void}
 */
module.exports = function (req, res, next) {
  const token = req.header('x-auth-token');

  if (!token) {
    return res.status(401).json({ msg: 'Authentification requise' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Session expirée ou jeton invalide' });
  }
};
