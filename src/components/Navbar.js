import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const AUTH_ROUTES = ['/login', '/register'];

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setShowUserMenu(false);
  }, [location.pathname]);

  useEffect(() => {
    setAvatarError(false);
  }, [user?.avatar]);

  // Close menus on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.navbar-user') && !event.target.closest('.navbar-menu')) {
        setShowUserMenu(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setShowUserMenu(false);
        setIsMobileMenuOpen(false);
      }
    };

    if (showUserMenu || isMobileMenuOpen) {
      document.addEventListener('click', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
      return () => {
        document.removeEventListener('click', handleClickOutside);
        document.removeEventListener('keydown', handleEscape);
      };
    }
  }, [showUserMenu, isMobileMenuOpen]);

  // Never display navbar on login/register pages or while unauthenticated
  if (!isAuthenticated || AUTH_ROUTES.includes(location.pathname)) {
    return null;
  }

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    navigate('/login');
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  const toggleUserMenu = (e) => {
    e.stopPropagation();
    setShowUserMenu((prev) => !prev);
  };

  const isActiveLink = (path) => {
    return location.pathname === path;
  };

  const getUserInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .filter(Boolean)
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getCategoryBadge = (category) => {
    const badges = {
      children: { emoji: '👶', label: 'Child' },
      students: { emoji: '🎓', label: 'Student' },
      senior_citizens: { emoji: '👴', label: 'Senior' },
    };
    return badges[category] || { emoji: '👤', label: 'User' };
  };

  const hasAvatar = Boolean(user?.avatar && !avatarError);

  return (
    <header>
      <nav className={`navbar ${isScrolled ? 'navbar-scrolled' : ''}`} aria-label="Primary navigation">
        <div className="navbar-container">
          {/* Logo */}
          <Link to="/dashboard" className="navbar-logo">
            <span className="navbar-logo-icon" aria-hidden="true">🎓</span>
            <span className="navbar-logo-text">Skill Enhancement</span>
          </Link>

          {/* Desktop & Mobile Menu */}
          <div id="primary-nav-menu" className={`navbar-menu ${isMobileMenuOpen ? 'navbar-menu-open' : ''}`}>
            <Link
              to="/dashboard"
              className={`navbar-link ${isActiveLink('/dashboard') ? 'navbar-link-active' : ''}`}
              aria-current={isActiveLink('/dashboard') ? 'page' : undefined}
            >
              <span className="navbar-link-icon" aria-hidden="true">📊</span>
              <span>Dashboard</span>
            </Link>

            <Link
              to="/bookmarks"
              className={`navbar-link ${isActiveLink('/bookmarks') ? 'navbar-link-active' : ''}`}
              aria-current={isActiveLink('/bookmarks') ? 'page' : undefined}
            >
              <span className="navbar-link-icon" aria-hidden="true">🔖</span>
              <span>Bookmarks</span>
            </Link>

            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className={`navbar-link navbar-link-admin ${isActiveLink('/admin') ? 'navbar-link-active' : ''}`}
                aria-current={isActiveLink('/admin') ? 'page' : undefined}
              >
                <span className="navbar-link-icon" aria-hidden="true">⚙️</span>
                <span>Admin Panel</span>
              </Link>
            )}

            {/* User Menu */}
            <div className="navbar-user">
              <button
                type="button"
                className="navbar-user-button"
                onClick={toggleUserMenu}
                aria-expanded={showUserMenu}
                aria-controls="navbar-user-dropdown"
                aria-label="User menu"
              >
                <div className="navbar-user-avatar">
                  {hasAvatar ? (
                    <img
                      src={user.avatar}
                      alt={user?.name || 'User avatar'}
                      onError={() => setAvatarError(true)}
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    getUserInitials(user?.name)
                  )}
                </div>
                <div className="navbar-user-info">
                  <span className="navbar-username">{user?.name}</span>
                  <span className="navbar-user-category">
                    {getCategoryBadge(user?.category).emoji} {getCategoryBadge(user?.category).label}
                  </span>
                </div>
                <span className={`navbar-user-arrow ${showUserMenu ? 'navbar-user-arrow-open' : ''}`} aria-hidden="true">
                  ▼
                </span>
              </button>

              {/* Dropdown Menu */}
              {showUserMenu && (
                <div id="navbar-user-dropdown" className="navbar-dropdown">
                  <div className="navbar-dropdown-header">
                    <div className="navbar-dropdown-avatar">
                      {hasAvatar ? (
                        <img
                          src={user.avatar}
                          alt={user?.name || 'User avatar'}
                          onError={() => setAvatarError(true)}
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        getUserInitials(user?.name)
                      )}
                    </div>
                    <div className="navbar-dropdown-info">
                      <div className="navbar-dropdown-name">{user?.name}</div>
                      <div className="navbar-dropdown-email">{user?.email}</div>
                    </div>
                  </div>

                  <div className="navbar-dropdown-divider"></div>

                  <Link to="/dashboard" className="navbar-dropdown-item">
                    <span className="navbar-dropdown-icon" aria-hidden="true">📊</span>
                    <span>Dashboard</span>
                  </Link>

                  <Link to="/bookmarks" className="navbar-dropdown-item">
                    <span className="navbar-dropdown-icon" aria-hidden="true">🔖</span>
                    <span>My Bookmarks</span>
                  </Link>

                  {user?.role === 'admin' && (
                    <Link to="/admin" className="navbar-dropdown-item">
                      <span className="navbar-dropdown-icon" aria-hidden="true">⚙️</span>
                      <span>Admin Panel</span>
                    </Link>
                  )}

                  <div className="navbar-dropdown-divider"></div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="navbar-dropdown-item navbar-dropdown-logout"
                  >
                    <span className="navbar-dropdown-icon" aria-hidden="true">🚪</span>
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className={`navbar-mobile-toggle ${isMobileMenuOpen ? 'navbar-mobile-toggle-open' : ''}`}
            onClick={toggleMobileMenu}
            aria-label="Toggle menu"
            aria-controls="primary-nav-menu"
            aria-expanded={isMobileMenuOpen}
          >
            <span className="navbar-mobile-toggle-bar"></span>
            <span className="navbar-mobile-toggle-bar"></span>
            <span className="navbar-mobile-toggle-bar"></span>
          </button>
        </div>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div
            className="navbar-overlay"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}
      </nav>
    </header>
  );
};

export default Navbar;
