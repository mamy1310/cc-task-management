import React, { useState } from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
} from "react-router-dom";
import "./App.css";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Tasks from "./pages/Tasks";
import Header from "./components/Header";
import Footer from "./components/Footer";

/**
 * Composant racine : garde l'état de connexion et protège la route /tasks.
 * Quand l'utilisateur se déconnecte, isAuthenticated passe à false et la route
 * /tasks redirige d'elle-même vers /login.
 */
function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    !!localStorage.getItem("token")
  );

  const handleLogin = (token) => {
    localStorage.setItem("token", token);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsAuthenticated(false);
  };

  return (
    <Router>
      <div className="App">
        <Header isAuthenticated={isAuthenticated} onLogout={handleLogout} />
        <main>
          <Routes>
            <Route
              path="/"
              element={<Navigate to={isAuthenticated ? "/tasks" : "/login"} />}
            />
            <Route
              path="/login"
              element={
                isAuthenticated ? <Navigate to="/tasks" /> : <Login onLogin={handleLogin} />
              }
            />
            <Route
              path="/register"
              element={
                isAuthenticated ? <Navigate to="/tasks" /> : <Register onLogin={handleLogin} />
              }
            />
            <Route
              path="/tasks"
              element={
                isAuthenticated ? <Tasks onLogout={handleLogout} /> : <Navigate to="/login" />
              }
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
