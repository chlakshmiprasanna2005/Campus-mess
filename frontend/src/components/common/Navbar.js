import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import '../../styles/Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        🍽️ MessQueue
      </Link>

      <div className="navbar-links">
        {!user && (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="btn-nav-primary">
              Sign up
            </Link>
          </>
        )}

        {user?.role === 'student' && (
          <>
            <Link to="/dashboard">Menu</Link>
            <Link to="/my-orders">My Orders</Link>
            <span className="navbar-user">Hi, {user.name.split(' ')[0]}</span>
            <button className="btn-nav-ghost" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}

        {user?.role === 'admin' && (
          <>
            <Link to="/admin">Kitchen Board</Link>
            <Link to="/admin/analytics">Analytics</Link>
            <span className="navbar-user">{user.name}</span>
            <button className="btn-nav-ghost" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
