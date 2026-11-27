import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api';

/**
 * Page d'inscription. Les contraintes HTML reprennent celles de l'API ;
 * l'API reste la seule vérification qui fait foi. En cas de succès,
 * l'utilisateur est connecté directement avec le jeton renvoyé.
 * @param {{ onLogin: (token: string) => void }} props
 */
const Register = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/register', { username, password });
      onLogin(res.data.token);
    } catch (err) {
      setError(errorMessage(err, 'Serveur injoignable, réessayez plus tard.'));
    }
  };

  return (
    <div className="container">
      <h1>Inscription</h1>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="username">Nom d'utilisateur</label>
          <input
            id="username"
            type="text"
            autoComplete="username"
            required
            minLength={3}
            maxLength={30}
            pattern="[A-Za-z0-9_.\-]+"
            title="Lettres sans accent, chiffres, _ . -"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="password">Mot de passe (8 caractères minimum)</label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={72}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn">
          Créer mon compte
        </button>
      </form>
      <p className="switch-link">
        Déjà inscrit ? <Link to="/login">Se connecter</Link>
      </p>
    </div>
  );
};

export default Register;
