import { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { AuthContext } from '../context/authContext';

import './login.css';

export default function Login() {
    const { login } = useContext(AuthContext);
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await apiClient.post('/auth/login', { identifier, password });
            login(res.data.token);
        } catch (error) {
            console.error('Login error:', error);
        }
    };

    return (
        <main className="login-screen">
            
            <div className="login-card">
                <section className="login-aside" aria-label="Taskflow introduction">
                    <div className="login-brand">
                        <span className="brand-mark" aria-hidden="true">✓</span>
                        <span>Taskflow</span>
                    </div>
                    <div className="aside-copy">
                        <p className="aside-eyebrow">YOUR SPACE, IN ORDER</p>
                        <h1>Make room for what matters.</h1>
                        <p>Bring your tasks together, stay focused, and make steady progress on the things that count.</p>
                    </div>
                    <div className="preview-card" aria-hidden="true">
                        <div className="preview-label">A LITTLE PROGRESS, EVERY DAY</div>
                        <div className="preview-task"><span className="preview-check complete">✓</span><span>Make a plan for the week</span></div>
                        <div className="preview-task"><span className="preview-check"></span><span>Focus on the next important thing</span></div>
                    </div>
                    <p className="aside-footer">Simple tasks. Clear progress.</p>
                </section>

                <section className="login-form-panel" aria-labelledby="login-title">
                    <div className="mobile-brand">
                        <span className="brand-mark" aria-hidden="true">✓</span>
                        <span>Taskflow</span>
                    </div>
                    <div className="form-heading">
                        <p className="form-eyebrow">WELCOME BACK</p>
                        <h2 id="login-title">Sign in</h2>
                        <p>Pick up where you left off.</p>
                    </div>
                    <form className="login-form" onSubmit={handleSubmit}>
                        <label className="login-field">
                            Email or username
                            <input
                                type="text"
                                placeholder="you@example.com"
                                autoComplete="username"
                                value={identifier}
                                onChange={(e) => setIdentifier(e.target.value)}
                                required
                            />
                        </label>
                        <label className="login-field">
                            Password
                            <input
                                type="password"
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </label>
                        <button className="login-submit" type="submit">
                            Sign in to your workspace <span className="arrow" aria-hidden="true">→</span>
                        </button>
                    </form>
                    <p className="signup-prompt">
                        Don’t have an account? <Link to="/signup">Create an account</Link>
                    </p>
                    <div className="privacy-note"><span className="privacy-icon" aria-hidden="true">●</span> Your workspace is private and secure</div>
                </section>
            </div>
        </main>
    );
}
