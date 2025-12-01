import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './Header.css';

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, isAdmin, isVet, isClient } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = () => {
    logout();
    toast.success('Sesión cerrada exitosamente');
    navigate('/');
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    // Aquí puedes implementar la lógica de búsqueda
    console.log('Búsqueda:', searchQuery);
  };

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      setIsScrolled(scrollTop > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Debug: mostrar información del usuario en consola
  console.log('Header - Usuario actual:', user);
  console.log('Header - isAdmin():', isAdmin());
  console.log('Header - isVet():', isVet());
  console.log('Header - tipoPermiso:', user?.tipoPermiso);
  console.log('Header - isAuthenticated():', isAuthenticated());
  console.log('Header - Condición Panel Admin:', (isAdmin() || isVet()));

  return (
    <header className={`header ${isScrolled ? 'scrolled' : ''}`}>
      <div className="container">
        <div className="header-content">
          <Link to="/" className="logo" onClick={closeMenu}>
            <img src="/logo-vive-barf.png" alt="Vive Barf" className="logo-image" />
            <span className="logo-text">Vive Barf</span>
          </Link>

          {/* Barra de búsqueda - Solo visible en desktop */}
          <div className="search-container">
            <form onSubmit={handleSearch} className="search-form">
              <input
                type="text"
                placeholder="¿Qué estás buscando?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
              <button type="submit" className="search-button">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"></circle>
                  <path d="m21 21-4.35-4.35"></path>
                </svg>
              </button>
            </form>
          </div>

          {/* Iconos de usuario y carrito - Solo visible en desktop */}
          <div className="desktop-icons">
            <Link to="/login" className="icon-link">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </Link>
            <Link to="/carrito" className="icon-link">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
              <span className="cart-count">0</span>
            </Link>
          </div>

          {/* Hamburger Menu Button - Solo visible en móvil */}
          <button 
            className={`hamburger ${isMenuOpen ? 'active' : ''}`}
            onClick={toggleMenu}
            aria-label="Toggle menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          <nav className={`nav ${isMenuOpen ? 'nav-open' : ''}`}>
            <Link 
              to="/" 
              className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Inicio
            </Link>
            <Link 
              to="/pedido" 
              className={`nav-link ${location.pathname === '/pedido' ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Hacer Pedido
            </Link>
            <Link 
              to="/turno" 
              className={`nav-link ${location.pathname === '/turno' ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Solicitar Turno
            </Link>
            <Link 
              to="/veterinarias" 
              className={`nav-link ${location.pathname === '/veterinarias' ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Veterinarias
            </Link>
            
            {/* Enlaces para usuarios autenticados - Simplificado */}
            {isAuthenticated() && user && user.tipoPermiso === 'Administrador' && (
              <Link 
                to="/admin" 
                className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`}
                onClick={closeMenu}
              >
                Panel Admin
              </Link>
            )}
            
            {isAuthenticated() && user && user.tipoPermiso === 'Veterinario Asociado' && (
              <Link 
                to="/admin" 
                className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`}
                onClick={closeMenu}
              >
                Panel Veterinario
              </Link>
            )}
            {isAuthenticated() && user && isClient() && (
              <Link
                to="/mis-historias"
                className={`nav-link ${location.pathname === '/mis-historias' ? 'active' : ''}`}
                onClick={closeMenu}
              >
                Mis Historias Clínicas
  </Link>
)}
            {/* Sección de autenticación */}
            <div className="auth-section">
              {isAuthenticated() ? (
                <div className="user-menu">
                  <span className="user-greeting">
                    👋 Hola, {user?.nombreCompleto?.split(' ')[0]}
                    {user?.tipoPermiso && (
                      <span className="user-role"> ({user.tipoPermiso})</span>
                    )}
                  </span>
                  <button 
                    onClick={handleLogout}
                    className="btn btn-outline"
                  >
                    Cerrar Sesión
                  </button>
                </div>
              ) : (
                <Link 
                  to="/login" 
                  className={`btn btn-primary ${location.pathname === '/login' ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  Iniciar Sesión
                </Link>
              )}
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
