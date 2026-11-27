import React, { useState, useEffect } from "react";
import api, { errorMessage } from "../api";
import TaskForm from "../components/TaskForm";

/**
 * Page « Mes Tâches » : liste, ajoute, coche/décoche et supprime les tâches
 * de l'utilisateur connecté. Chaque action met la liste à jour immédiatement.
 *
 * Si l'API répond 401 (jeton expiré ou invalide), `onLogout` est appelé :
 * App efface le jeton et redirige vers /login.
 *
 * @param {{ onLogout: () => void }} props
 */
const Tasks = ({ onLogout }) => {
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/tasks")
      .then((res) => setTasks(res.data))
      .catch((err) =>
        err.response?.status === 401
          ? onLogout()
          : setError(errorMessage(err, "Impossible de charger les tâches."))
      );
  }, [onLogout]);

  const handleError = (err, fallback) =>
    err.response?.status === 401 ? onLogout() : setError(errorMessage(err, fallback));

  const addTask = (task) => setTasks((prev) => [task, ...prev]);

  const toggleTask = async (task) => {
    try {
      const res = await api.put(`/tasks/${task._id}`, { isCompleted: !task.isCompleted });
      setTasks((prev) => prev.map((t) => (t._id === task._id ? res.data : t)));
    } catch (err) {
      handleError(err, "Impossible de modifier la tâche.");
    }
  };

  const deleteTask = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((task) => task._id !== id));
    } catch (err) {
      handleError(err, "Impossible de supprimer la tâche.");
    }
  };

  return (
    <div className="container">
      <h1>Mes Tâches</h1>
      <TaskForm addTask={addTask} />
      {error && <p className="error" role="alert">{error}</p>}
      {tasks.length === 0 && <p className="empty">Aucune tâche pour le moment.</p>}
      <ul className="task-list">
        {tasks.map((task) => (
          <li
            key={task._id}
            className={`task-item ${task.isCompleted ? "completed" : ""}`}
          >
            <label>
              <input
                type="checkbox"
                checked={task.isCompleted}
                onChange={() => toggleTask(task)}
              />
              <span>{task.title}</span>
            </label>
            <button onClick={() => deleteTask(task._id)}>Supprimer</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Tasks;
