import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "../api";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("/auth/login", {
        email,
        password,
      });

      onLogin(res.data.token);
      navigate("/");
    } catch (err) {
      setError("Invalid email or password");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-split">
        <div
          className="auth-visual"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(36, 54, 44, 0) 40%, rgba(36, 54, 44, 0.75) 100%), url(${process.env.PUBLIC_URL}/images/auth.webp), radial-gradient(circle at 30% 25%, #dbe7d5 0%, #c6dcc1 48%, #f2d4be 100%)`,
            backgroundPosition: "center",
            backgroundSize: "cover",
            backgroundRepeat: "no-repeat",
          }}
        >
          <div className="auth-visual-copy">
            <h3>Calm focus, steady growth.</h3>
            <p>
              Track your study sessions, notice how mood shapes your focus, and
              build gentle daily habits.
            </p>
          </div>
        </div>

        <div className="auth-card">
          <span className="auth-eyebrow">Welcome back</span>
          <h2>Sign in to MindBloom</h2>
          <p className="auth-subtitle">
            Pick up your focus streak right where you left off.
          </p>

          {error && <p className="error">{error}</p>}

          <form onSubmit={handleLogin}>
            <div>
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn-primary">
              Sign in
            </button>
          </form>

          <p className="auth-footer">
            New to MindBloom? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
