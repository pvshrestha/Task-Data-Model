import { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { AuthContext } from '../context/authContext';

import './signup.css';

export default function Signup() {
  const { login } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiClient.post('/auth/signup', formData);
      const res = await apiClient.post('/auth/login', {
        identifier: formData.email,
        password: formData.password,
      });

      login(res.data.token);
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert('Signup failed');
    }
  };

  return (
    <main className="signup-screen">
      
      <div className="signup-card">
        <section className="signup-aside" aria-label="Taskflow introduction">
          <div className="signup-brand">
            <span className="brand-mark" aria-hidden="true">✓</span>
            <span>Taskflow</span>
          </div>
          <div className="signup-copy">
            <p className="aside-eyebrow">A FRESH START</p>
            <h1>Small steps make big things happen.</h1>
            <p>Create a calm space for your tasks and build momentum, one day at a time.</p>
          </div>
          <div className="signup-preview" aria-hidden="true">
            <div className="preview-label">YOUR NEXT CHAPTER</div>
            <div className="preview-line"><span className="preview-dot"></span><span>Set your priorities</span></div>
            <div className="preview-line"><span className="preview-dot"></span><span>Celebrate every little win</span></div>
          </div>
          <p className="signup-aside-footer">A clearer day starts here.</p>
        </section>

        <section className="signup-form-panel" aria-labelledby="signup-title">
          <div className="mobile-brand">
            <span className="brand-mark" aria-hidden="true">✓</span>
            <span>Taskflow</span>
          </div>
          <div className="form-heading">
            <p className="form-eyebrow">GET STARTED</p>
            <h2 id="signup-title">Create your account</h2>
            <p>Your personal space for getting things done.</p>
          </div>
          <form className="signup-form" onSubmit={handleSubmit}>
            <label className="signup-field">
              Username
              <input
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Choose a username"
                autoComplete="username"
                required
              />
            </label>
            <label className="signup-field">
              Email address
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </label>
            <label className="signup-field">
              Password
              <input
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a password"
                autoComplete="new-password"
                required
              />
            </label>
            <button className="signup-submit" type="submit">
              Create account <span aria-hidden="true">→</span>
            </button>
          </form>
          <p className="signup-prompt">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
          <div className="privacy-note"><span className="privacy-icon" aria-hidden="true">●</span> Your workspace is private and secure</div>
        </section>
      </div>
    </main>
  );
}
