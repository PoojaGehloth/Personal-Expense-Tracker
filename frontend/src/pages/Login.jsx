
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../App.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/login",
        { email, password }
      );

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-visual">
        <div className="visual-brand">
          <div className="brand-logo">₹</div>
          <span>Expense Manager</span>
        </div>

        <div className="visual-content">
          <span className="visual-tag">SMART FINANCIAL MANAGEMENT</span>
          <h1>Take control of your money. Build your future.</h1>
          <p>
            Track your expenses, understand your spending habits,
            and make smarter financial decisions every day.
          </p>

          <div className="visual-features">
            <div>✓ &nbsp; Track your daily expenses</div>
            <div>✓ &nbsp; Analyze spending patterns</div>
            <div>✓ &nbsp; Manage your personal finances</div>
          </div>
        </div>

        <div className="visual-footer">
          Personal Finance Management System
        </div>
      </div>

      <div className="auth-form-section">
        <div className="auth-card">
          <div className="mobile-brand">₹ Expense Manager</div>

          <div className="auth-icon">↗</div>

          <span className="auth-subtitle">WELCOME BACK</span>
          <h2>Sign in to your account</h2>
          <p className="auth-description">
            Enter your details to access your personal dashboard.
          </p>

          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="auth-input-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="auth-input-group">
              <label>Password</label>
              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In →"}
            </button>
          </form>

          <div className="auth-divider">
            <span>NEW TO EXPENSE MANAGER?</span>
          </div>

          <p className="auth-link">
            Don't have an account? <Link to="/register">Create Account</Link>
          </p>

          <p className="auth-security">
            🔒 Your financial information is protected.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
