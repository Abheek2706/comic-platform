/**
 * Navigation Bar Component
 * User-facing navigation with auth status
 */

import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiBook, FiUser, FiLogOut, FiLogIn, FiMenu, FiX } from 'react-icons/fi';
import { useState } from 'react';
import './Navbar.css';

const Navbar = () => {
    const { user, isAuthenticated, logout, hasActiveSubscription } = useAuth();
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/');
        setMobileMenuOpen(false);
    };

    return (
        <nav className="navbar">
            <div className="navbar-container">
                {/* Logo */}
                <Link to="/" className="navbar-logo">
                    <FiBook className="logo-icon" />
                    <span className="logo-text">ComicVerse</span>
                </Link>

                {/* Desktop Navigation */}
                <div className="navbar-links">
                    <Link to="/" className="nav-link">Home</Link>
                    <Link to="/comics" className="nav-link">Comics</Link>
                    {isAuthenticated && (
                        <Link to="/profile" className="nav-link">My Library</Link>
                    )}
                </div>

                {/* Auth Section */}
                <div className="navbar-auth">
                    {isAuthenticated ? (
                        <>
                            {hasActiveSubscription() && (
                                <span className="subscription-badge">
                                    ✨ Premium
                                </span>
                            )}
                            <div className="user-menu">
                                <button className="user-menu-btn">
                                    <FiUser />
                                    <span>{user?.name}</span>
                                </button>
                                <div className="user-dropdown">
                                    <Link to="/profile" className="dropdown-item">
                                        <FiUser /> Profile
                                    </Link>
                                    <Link to="/payments" className="dropdown-item">
                                        <FiBook /> Payment History
                                    </Link>
                                    <button onClick={handleLogout} className="dropdown-item logout">
                                        <FiLogOut /> Logout
                                    </button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="auth-buttons">
                            <Link to="/login" className="btn btn-secondary btn-sm">
                                <FiLogIn /> Login
                            </Link>
                            <Link to="/register" className="btn btn-primary btn-sm">
                                Get Started
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Menu Toggle */}
                <button
                    className="mobile-menu-btn"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                    {mobileMenuOpen ? <FiX /> : <FiMenu />}
                </button>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div className="mobile-menu">
                    <Link to="/" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                        Home
                    </Link>
                    <Link to="/comics" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                        Comics
                    </Link>
                    {isAuthenticated ? (
                        <>
                            <Link to="/profile" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                                My Library
                            </Link>
                            <Link to="/payments" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                                Payments
                            </Link>
                            <button onClick={handleLogout} className="mobile-link logout">
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                                Login
                            </Link>
                            <Link to="/register" className="mobile-link" onClick={() => setMobileMenuOpen(false)}>
                                Register
                            </Link>
                        </>
                    )}
                </div>
            )}
        </nav>
    );
};

export default Navbar;
