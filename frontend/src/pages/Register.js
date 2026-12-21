import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "../api";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await axios.post("/auth/register", {
        name,
        email,
        password,
      });

      navigate("/login");
    } catch (err) {
      setError("Registration failed. Try again.");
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
            <h3>Start your calm study space.</h3>
            <p>
              Pair Pomodoro focus sessions with mood check-ins and weekly
              insights built for students.
            </p>
          </div>
        </div>

        <div className="auth-card">
          <span className="auth-eyebrow">Get started</span>
          <h2>Create your account</h2>
          <p className="auth-subtitle">
            Free forever for your personal focus and wellness routine.
          </p>

          {error && <p className="error">{error}</p>}

          <form onSubmit={handleRegister}>
            <div>
              <label htmlFor="register-name">Name</label>
              <input
                id="register-name"
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="register-email">Email</label>
              <input
                id="register-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="register-password">Password</label>
              <input
                id="register-password"
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn-primary">
              Create account
            </button>
          </form>

          <p className="auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
