import React, { useState } from 'react';
import api, { errorMessage } from '../api';

/**
 * Formulaire d'ajout de tâche.
 *
 * Refuse un titre vide ou fait d'espaces avant tout appel réseau, puis appelle
 * POST /api/tasks. En cas de succès, la tâche renvoyée par l'API est transmise
 * au parent via `addTask` pour qu'elle s'affiche immédiatement, sans recharger
 * la page. En cas d'échec, le message de l'API est affiché sous le champ.
 *
 * @param {{ addTask: (task: object) => void }} props
 */
const TaskForm = ({ addTask }) => {
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Le titre est obligatoire.');
      return;
    }
    try {
      const res = await api.post('/tasks', { title });
      addTask(res.data);
      setTitle('');
      setError('');
    } catch (err) {
      setError(errorMessage(err, "Impossible d'ajouter la tâche."));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form-group">
      <input
        type="text"
        placeholder="Ajouter une tâche ..."
        aria-label="Titre de la tâche"
        required
        maxLength={200}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn" style={{ marginTop: '10px' }}>
        Ajouter Tâche
      </button>
    </form>
  );
};

export default TaskForm;
