
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../App.css";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/register",
        formData
      );

      alert(response.data.message);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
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
          <span className="visual-tag">START YOUR FINANCIAL JOURNEY</span>
          <h1>Every smart financial decision starts here.</h1>
          <p>
            Create your account and take the first step towards
            better expense tracking and financial awareness.
          </p>

          <div className="visual-features">
            <div>✓ &nbsp; Simple expense management</div>
            <div>✓ &nbsp; Personalized financial dashboard</div>
            <div>✓ &nbsp; Detailed spending analytics</div>
          </div>
        </div>

        <div className="visual-footer">
          Your money. Your decisions. Your future.
        </div>
      </div>

      <div className="auth-form-section">
        <div className="auth-card">
          <div className="mobile-brand">₹ Expense Manager</div>

          <div className="auth-icon">+</div>

          <span className="auth-subtitle">GET STARTED</span>
          <h2>Create your account</h2>
          <p className="auth-description">
            Register to start managing your personal finances.
          </p>

          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="auth-input-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-input-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="name@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-input-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                placeholder="Minimum 6 characters"
                value={formData.password}
                onChange={handleChange}
                minLength={6}
                required
              />
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account →"}
            </button>
          </form>

          <div className="auth-divider">
            <span>ALREADY REGISTERED?</span>
          </div>

          <p className="auth-link">
            Already have an account? <Link to="/login">Sign In</Link>
          </p>

          <p className="auth-security">
            🔒 Your account details are securely stored.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
