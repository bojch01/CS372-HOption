//TOP BAR
import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { API_URL } from '../config';

function Navigation() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [logoutError, setLogoutError] = useState('');

    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem('user') || 'null');

    async function handleLogout() {
        setLogoutError('');

        try {
            const response = await fetch(
                `${API_URL}/auth/logout`,
                {
                    method: 'POST',
                    credentials: 'include'
                }
            );

            if (!response.ok) {
                throw new Error('Could not log out. Please try again.');
            }

            localStorage.removeItem('user');
            localStorage.removeItem('token');

            navigate('/login');
        } catch (error) {
            setLogoutError(error.message);
        }
    }

    return (
        <nav className="navbar">
            <NavLink to="/home" className="logo">
                Učimo!
            </NavLink>

            <div className="nav-links">
                <NavLink to="/overview">Overview</NavLink>
                <NavLink to="/lessons">Lessons</NavLink>
                <NavLink to="/progress">My Progress</NavLink>
            </div>

            <div className="profile-container">
                <button
                    className="profile-button"
                    onClick={() => setMenuOpen(!menuOpen)}
                >
                    <span className="profile-avatar">
                        {user?.first_name?.charAt(0).toUpperCase() || '?'}
                    </span>

                    <span>
                        {user
                            ? `${user.first_name} ${user.last_name}`
                            : 'Profile'}
                    </span>

                    <span className="dropdown-arrow">
                        {menuOpen ? '▲' : '▼'}
                    </span>
                </button>

                {menuOpen && (
                    <div className="profile-dropdown">
                        {user && (
                            <p className="profile-email">
                                {user.email}
                            </p>
                        )}

                        <button
                            className="logout-button"
                            onClick={handleLogout}
                        >
                            Log Out
                        </button>

                        {logoutError && (
                            <p className="logout-error">
                                {logoutError}
                            </p>
                        )}
                    </div>
                )}
            </div>
        </nav>
    );
}

export default Navigation;
