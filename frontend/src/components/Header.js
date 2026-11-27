import React from "react";
import { Link } from "react-router-dom";
import "./Header.css";

/**
 * Barre de navigation.
 * Connecté : « Mes Tâches » et « Déconnexion ». Déconnecté : « Connexion » et « Inscription ».
 * @param {{ isAuthenticated: boolean, onLogout: () => void }} props
 */
const Header = ({ isAuthenticated, onLogout }) => {
  return (
    <header className="header">
      <nav>
        <ul className="nav-list">
          {isAuthenticated ? (
            <>
              <li className="nav-item">
                <Link to="/tasks" className="nav-link">
                  Mes Tâches
                </Link>
              </li>
              <li className="nav-item">
                <button type="button" onClick={onLogout} className="nav-link">
                  Déconnexion
                </button>
              </li>
            </>
          ) : (
            <>
              <li className="nav-item">
                <Link to="/login" className="nav-link">
                  Connexion
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/register" className="nav-link">
                  Inscription
                </Link>
              </li>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
};

export default Header;
