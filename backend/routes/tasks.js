/**
 * Routes CRUD des tâches. Toutes exigent un JWT valide (middleware `auth`)
 * et ne touchent qu'aux tâches de l'utilisateur connecté (`req.user.id`).
 * Montées sur `/api/tasks` dans `server.js`.
 * @module routes/tasks
 */
const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const auth = require('../middleware/auth');
const Task = require('../models/Task');
const logger = require('../logger');

const TITLE_MAX = 200;
const DESCRIPTION_MAX = 1000;

/**
 * Valide le corps d'une requête de création ou de modification de tâche
 * et ne garde que les champs autorisés, avec le bon type.
 * @param {object} body Corps de la requête.
 * @param {boolean} titleRequired `true` à la création, `false` pour une modification partielle.
 * @returns {object} `{ fields }` avec les champs à enregistrer, ou `{ error }` avec un message d'erreur.
 */
const parseTaskFields = (body, titleRequired) => {
  const fields = {};

  if (titleRequired || body.title !== undefined) {
    if (typeof body.title !== 'string' || !body.title.trim()) {
      return { error: 'Le titre est obligatoire' };
    }
    if (body.title.trim().length > TITLE_MAX) {
      return { error: `Le titre ne doit pas dépasser ${TITLE_MAX} caractères` };
    }
    fields.title = body.title.trim();
  }
  if (body.description !== undefined) {
    if (typeof body.description !== 'string' || body.description.length > DESCRIPTION_MAX) {
      return {
        error: `La description doit être un texte de ${DESCRIPTION_MAX} caractères maximum`,
      };
    }
    fields.description = body.description.trim();
  }
  if (body.isCompleted !== undefined) {
    if (typeof body.isCompleted !== 'boolean') {
      return { error: 'isCompleted doit valoir true ou false' };
    }
    fields.isCompleted = body.isCompleted;
  }

  return { fields };
};

/**
 * Répond 404 et journalise la tentative (audit) : la tâche n'existe pas
 * ou appartient à un autre utilisateur.
 * @param {object} req Requête Express (`req.params.id`, `req.user.id`).
 * @param {object} res Réponse Express.
 * @returns {void}
 */
const notFound = (req, res) => {
  logger.warn('audit: task not found', {
    method: req.method,
    taskId: req.params.id,
    userId: req.user.id,
    ip: req.ip,
  });
  res.status(404).json({ msg: 'Tâche introuvable' });
};

/**
 * Liste les tâches de l'utilisateur connecté, les plus récentes d'abord.
 *
 * @name GET /api/tasks
 * @function
 * @memberof module:routes/tasks
 * @param {string} req.header.x-auth-token JWT obtenu à la connexion.
 * @returns {object[]} 200 : tableau de tâches ; 401 si le jeton est absent ou invalide.
 */
router.get('/', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    logger.error(err.message);
    res.status(500).json({ msg: 'Erreur serveur' });
  }
});

/**
 * Crée une tâche pour l'utilisateur connecté.
 *
 * @name POST /api/tasks
 * @function
 * @memberof module:routes/tasks
 * @param {string} req.header.x-auth-token JWT obtenu à la connexion.
 * @param {string} req.body.title Titre obligatoire, espaces retirés, 200 caractères maximum.
 * @param {string} [req.body.description] Description facultative, 1000 caractères maximum.
 * @returns {object} 200 : la tâche créée ; 400 `{ msg }` si les données sont invalides ; 401 sans jeton valide.
 */
router.post('/', auth, async (req, res) => {
  const { fields, error } = parseTaskFields(req.body, true);
  if (error) return res.status(400).json({ msg: error });

  try {
    const task = await Task.create({ ...fields, user: req.user.id });
    res.json(task);
  } catch (err) {
    logger.error(err.message);
    res.status(500).json({ msg: 'Erreur serveur' });
  }
});

/**
 * Modifie une tâche (titre, description ou état terminé).
 * La recherche filtre sur l'identifiant ET sur le propriétaire : la tâche
 * d'un autre utilisateur est introuvable (correction de la faille IDOR).
 *
 * @name PUT /api/tasks/:id
 * @function
 * @memberof module:routes/tasks
 * @param {string} req.params.id Identifiant de la tâche.
 * @param {string} [req.body.title] Nouveau titre.
 * @param {string} [req.body.description] Nouvelle description.
 * @param {boolean} [req.body.isCompleted] Nouvel état.
 * @returns {object} 200 : la tâche modifiée ; 400 si les données sont invalides ; 404 si la tâche n'existe pas ou appartient à quelqu'un d'autre.
 */
router.put('/:id', auth, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return notFound(req, res);
  }
  const { fields, error } = parseTaskFields(req.body, false);
  if (error) return res.status(400).json({ msg: error });

  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { $set: fields },
      { new: true, runValidators: true },
    );
    if (!task) return notFound(req, res);
    res.json(task);
  } catch (err) {
    logger.error(err.message);
    res.status(500).json({ msg: 'Erreur serveur' });
  }
});

/**
 * Supprime une tâche de l'utilisateur connecté.
 *
 * @name DELETE /api/tasks/:id
 * @function
 * @memberof module:routes/tasks
 * @param {string} req.params.id Identifiant de la tâche.
 * @returns {object} 200 `{ msg }` ; 404 si la tâche n'existe pas ou appartient à quelqu'un d'autre.
 */
router.delete('/:id', auth, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return notFound(req, res);
  }

  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!task) return notFound(req, res);
    res.json({ msg: 'Tâche supprimée' });
  } catch (err) {
    logger.error(err.message);
    res.status(500).json({ msg: 'Erreur serveur' });
  }
});

module.exports = router;
