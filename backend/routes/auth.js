/**
 * Routes d'authentification : inscription et connexion.
 * Montées sur `/api/auth` dans `server.js`.
 * @module routes/auth
 */
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../logger');

/** Lettres sans accent, chiffres, `_`, `.` et `-`, de 3 à 30 caractères. */
const USERNAME_PATTERN = /^[\w.-]{3,30}$/;

/**
 * Signe un JWT valable une heure pour l'utilisateur donné.
 * Version synchrone : une erreur de signature remonte dans le try/catch
 * de la route au lieu de faire planter le processus.
 * @param {string} userId Identifiant MongoDB de l'utilisateur.
 * @returns {string} Le jeton signé.
 */
const signToken = (userId) =>
  jwt.sign({ user: { id: userId } }, process.env.JWT_SECRET, { expiresIn: '1h' });

/**
 * Inscrit un nouvel utilisateur et renvoie directement un jeton de session.
 *
 * @name POST /api/auth/register
 * @function
 * @memberof module:routes/auth
 * @param {string} req.body.username 3 à 30 caractères : lettres sans accent, chiffres, `_`, `.`, `-`.
 * @param {string} req.body.password 8 à 72 caractères (72 = limite de bcrypt).
 * @returns {object} 200 `{ token }` ; 400 `{ msg }` si les données sont invalides ou si le nom est déjà pris ; 500 en cas d'erreur serveur.
 */
router.post('/register', async (req, res) => {
  const { username, password } = req.body;

  // typeof bloque aussi les objets du type { "$ne": null } (injection NoSQL).
  if (typeof username !== 'string' || !USERNAME_PATTERN.test(username)) {
    return res.status(400).json({
      msg: "Nom d'utilisateur invalide : 3 à 30 caractères (lettres sans accent, chiffres, _ . -)",
    });
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 72) {
    return res.status(400).json({ msg: 'Le mot de passe doit contenir entre 8 et 72 caractères' });
  }

  try {
    if (await User.findOne({ username })) {
      return res.status(400).json({ msg: "Ce nom d'utilisateur est déjà pris" });
    }

    const user = new User({ username, password: await bcrypt.hash(password, 10) });
    await user.save();
    logger.info('audit: register', { username, ip: req.ip });

    res.json({ token: signToken(user.id) });
  } catch (err) {
    logger.error(err.message);
    res.status(500).json({ msg: 'Erreur serveur' });
  }
});

/**
 * Authentifie un utilisateur et renvoie un jeton de session.
 *
 * @name POST /api/auth/login
 * @function
 * @memberof module:routes/auth
 * @param {string} req.body.username Nom d'utilisateur.
 * @param {string} req.body.password Mot de passe.
 * @returns {object} 200 `{ token }` ; 400 `{ msg }` si les identifiants sont absents ou incorrects
 * (même message dans les deux cas, pour ne pas révéler quels comptes existent).
 */
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
    return res.status(400).json({ msg: "Nom d'utilisateur et mot de passe requis" });
  }

  try {
    const user = await User.findOne({ username });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      logger.warn('audit: login failed', { username, ip: req.ip });
      return res.status(400).json({ msg: "Nom d'utilisateur ou mot de passe incorrect" });
    }
    logger.info('audit: login success', { username, ip: req.ip });

    res.json({ token: signToken(user.id) });
  } catch (err) {
    logger.error(err.message);
    res.status(500).json({ msg: 'Erreur serveur' });
  }
});

module.exports = router;
