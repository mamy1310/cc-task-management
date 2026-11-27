import axios from 'axios';

/**
 * Client HTTP de l'API.
 * L'URL vient de REACT_APP_API_URL, fixée au moment du build pour chaque environnement
 * (développement, préproduction, production). Valeur par défaut : le backend local.
 */
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

// Ajoute le jeton de session à chaque requête, au lieu de le répéter dans chaque composant.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers['x-auth-token'] = token;
  return config;
});

/**
 * Extrait un message lisible d'une erreur axios.
 * @param {Error} err Erreur renvoyée par axios.
 * @param {string} fallback Message affiché si l'API n'en fournit pas (ex. serveur injoignable).
 * @returns {string}
 */
export const errorMessage = (err, fallback) => err.response?.data?.msg || fallback;

export default api;
