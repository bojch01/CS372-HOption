import { useState } from 'react';
import { BookOpen, UserPlus, ArrowRight } from 'lucide-react';
import './auth.css'; 
import { API_URL } from './config';

function Register() {
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        password: ''
    });

    const [message, setMessage] = useState('');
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
        setLoading(true);

        try {
            const response = await fetch(
                `${API_URL}/auth/register`,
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
                setLoading(false);
                return;
            }

            localStorage.setItem('user', JSON.stringify(data.user));

            window.location.href = '/overview';

        } catch (error) {
            setMessage('Something went wrong. Please try again.');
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
                        <div className="auth-form-icon"><UserPlus size={26} /></div>
                        <h1>Create an account</h1>
                        <p className="auth-subtitle">
                            Sign up to save your progress and keep learning.
                        </p>

                        <form onSubmit={handleSubmit}>
                            <div className="auth-row">
                                <div className="auth-field">
                                    <label htmlFor="first_name">First name</label>
                                    <input
                                        id="first_name"
                                        type="text"
                                        name="first_name"
                                        placeholder="First name"
                                        value={formData.first_name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="auth-field">
                                    <label htmlFor="last_name">Last name</label>
                                    <input
                                        id="last_name"
                                        type="text"
                                        name="last_name"
                                        placeholder="Last name"
                                        value={formData.last_name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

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

                            {message && <p className="auth-error">{message}</p>}

                            <button type="submit" className="auth-submit" disabled={loading}>
                                {loading ? 'Creating account…' : 'Create account'} <ArrowRight size={18} />
                            </button>
                        </form>

                        <a href="/login" className="auth-switch">I already have an account</a>
                    </section>
                </div>
            </main>
        </div>
    );
}

export default Register;