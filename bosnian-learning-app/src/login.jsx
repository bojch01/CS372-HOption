import { useState } from 'react';
import { BookOpen, User, ArrowRight } from 'lucide-react';
import './auth.css'; // or paste auth.css into your main CSS file
import { API_URL } from './config';

function Login() {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);
    const [loading, setLoading] = useState(false);

    function handleChange(e) {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage('');
        setIsError(false);
        setLoading(true);

        try {
            const response = await fetch(
                `${API_URL}/auth/login`, 
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    credentials: 'include',
                    body: JSON.stringify(formData)
                }
            );
            const data = await response.json();

            if (!response.ok) {
                setMessage(data.error);
                setIsError(true);
                setLoading(false);
                return;
            }

            localStorage.setItem('user', JSON.stringify(data.user));

            setMessage('Login successful!');

            window.location.href = '/overview';

        } catch (error) {
            setMessage('Something went wrong. Please try again.');
            setIsError(true);
            setLoading(false);
        }
    }

    return (
        <div className="auth-page">
            <header className="auth-topbar">
                <a href="/" className="auth-brand">
                     <span> Učimo!</span>
                </a>
            </header>

            <main className="auth-main">
                <div className="auth-card">
                    <aside className="auth-side">
                        <span className="auth-pill">Beginner Bosnian</span>
                        <h2>Small lessons.<br />Real words.</h2>
                        <p>Start with a hello and build the vocabulary to keep the conversation going.</p>
                        <span className="auth-tag green">Hvala!</span>
                        <span className="auth-tag yellow">Zdravo!</span>
                    </aside>

                    <section className="auth-form-panel">
                        <div className="auth-form-icon"><User size={26} /></div>
                        <h1>Log in</h1>
                        <p className="auth-subtitle">
                            Welcome back. Log in to pick up where you left off.
                        </p>

                        <form onSubmit={handleSubmit}>
                            <div className="auth-field">
                                <label htmlFor="email">Email</label>
                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    placeholder="learner@example.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="auth-field">
                                <label htmlFor="password">Password</label>
                                <input
                                    id="password"
                                    type="password"
                                    name="password"
                                    placeholder="At least 8 characters"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            {message && (
                                <p className={isError ? 'auth-error' : 'auth-success'}>
                                    {message}
                                </p>
                            )}

                            <button type="submit" className="auth-submit" disabled={loading}>
                                {loading ? 'Logging in…' : 'Log in'} <ArrowRight size={18} />
                            </button>
                        </form>

                        <a href="/register" className="auth-switch">Create an account</a>
                    </section>
                </div>
            </main>
        </div>
    );
}

export default Login;