import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout, updateUser } from '../store/slices/authSlice';
import './Header.css';

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const toggleDarkMode = () => {
    const newPreferences = {
      ...user.preferences,
      darkMode: !user.preferences?.darkMode
    };
    dispatch(updateUser({ preferences: newPreferences }));
  };

  return (
    <header className="header" role="banner">
      <div className="header-container">
        <Link to="/dashboard" className="header-logo">
          <h1>ServiceDesk AI</h1>
        </Link>

        <nav className="header-nav" aria-label="Main navigation">
          <Link to="/dashboard" className="nav-link">Dashboard</Link>
          <Link to="/tickets" className="nav-link">Tickets</Link>
          <Link to="/create-ticket" className="nav-link">New Ticket</Link>
          {user?.role === 'admin' && (
            <Link to="/admin" className="nav-link">Admin</Link>
          )}
        </nav>

        <div className="header-actions">
          <button
            onClick={toggleDarkMode}
            className="btn-icon"
            aria-label="Toggle dark mode"
            title="Toggle dark mode"
          >
            {user?.preferences?.darkMode ? '☀️' : '🌙'}
          </button>
          
          <Link to="/profile" className="profile-link" aria-label="Profile">
            <div className="profile-avatar">
              {user?.profilePhoto ? (
                <img src={user.profilePhoto} alt={`${user.firstName} ${user.lastName}`} />
              ) : (
                <span>{user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}</span>
              )}
            </div>
            <span className="profile-name">{user?.firstName} {user?.lastName}</span>
          </Link>

          <button onClick={handleLogout} className="btn btn-outline">
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
