import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Login.css';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const loginForm = useForm();
  const registerForm = useForm();
  const [loading, setLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

  const onSubmitLogin = async (data) => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, {
        email: data.email,
        password: data.password
      });
      const { token, user } = response.data;
      
      // Usar el contexto de autenticación
      login(user, token);
      
      toast.success(`¡Bienvenido/a ${user.nombreCompleto}!`);
      
      // Redirigir según el tipo de usuario
      if (user.tipoPermiso === 'Administrador') {
        navigate('/admin');
      } else {
        navigate('/');
      }
      
    } catch (error) {
      const message = error.response?.data?.message || 'Error al iniciar sesión';
      toast.error(message);
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmitRegister = async (data) => {
    if (data.password !== data.confirmPassword) {
      toast.error('Las contraseñas no coinciden');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/register`, {
        nombreCompleto: data.nombreApellido,
        email: data.email,
        password: data.password,
        telefono: data.telefono
      });
      
      toast.success('¡Registro exitoso! Ahora puedes iniciar sesión.');
      setIsRegistering(false);
      registerForm.reset();
      
    } catch (error) {
      const message = error.response?.data?.message || 'Error al registrarse';
      toast.error(message);
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsRegistering(!isRegistering);
    // Reset both forms when switching
    loginForm.reset();
    registerForm.reset();
  };

  return (
    <div className="login-page">
      <div className="container">
        <div className="login-container">
          <div className="login-header">
            <h1>🐕 {isRegistering ? 'Crear Cuenta' : 'Iniciar Sesión'}</h1>
            <p>
              {isRegistering 
                ? 'Crea tu cuenta para acceder a funciones personalizadas' 
                : 'Accede a tu cuenta para gestionar tus pedidos y mascotas'
              }
            </p>
          </div>

          {/* LOGIN FORM */}
          {!isRegistering && (
            <form 
              onSubmit={loginForm.handleSubmit(onSubmitLogin)} 
              className="login-form"
            >
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input 
                  type="email" 
                  className="form-control"
                  placeholder="tu@email.com"
                  {...loginForm.register('email', { 
                    required: 'El email es requerido',
                    pattern: {
                      value: /^\S+@\S+$/i,
                      message: 'Email inválido'
                    }
                  })}
                />
                {loginForm.formState.errors.email && (
                  <span className="error">{loginForm.formState.errors.email.message}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Contraseña *</label>
                <input 
                  type="password" 
                  className="form-control"
                  placeholder="••••••••"
                  {...loginForm.register('password', { 
                    required: 'La contraseña es requerida'
                  })}
                />
                {loginForm.formState.errors.password && (
                  <span className="error">{loginForm.formState.errors.password.message}</span>
                )}
                <div className="form-helper">
                  <Link to="/olvide-password" className="link-button small">
                    ¿Olvidaste tu contraseña?
                  </Link>
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary btn-full"
                disabled={loading}
              >
                {loading ? 'Procesando...' : 'Iniciar Sesión'}
              </button>
            </form>
          )}

          {/* REGISTER FORM */}
          {isRegistering && (
            <form 
              onSubmit={registerForm.handleSubmit(onSubmitRegister)} 
              className="login-form"
            >
              <div className="form-group">
                <label className="form-label">Nombre y Apellido *</label>
                <input 
                  type="text" 
                  className="form-control"
                  placeholder="Ej: Juan Pérez"
                  {...registerForm.register('nombreApellido', { 
                    required: 'El nombre y apellido son requeridos' 
                  })}
                />
                {registerForm.formState.errors.nombreApellido && (
                  <span className="error">{registerForm.formState.errors.nombreApellido.message}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Email *</label>
                <input 
                  type="email" 
                  className="form-control"
                  placeholder="tu@email.com"
                  {...registerForm.register('email', { 
                    required: 'El email es requerido',
                    pattern: {
                      value: /^\S+@\S+$/i,
                      message: 'Email inválido'
                    }
                  })}
                />
                {registerForm.formState.errors.email && (
                  <span className="error">{registerForm.formState.errors.email.message}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Teléfono</label>
                <input 
                  type="tel" 
                  className="form-control"
                  placeholder="Ej: +54 11 1234-5678"
                  {...registerForm.register('telefono')}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Contraseña *</label>
                <input 
                  type="password" 
                  className="form-control"
                  placeholder="••••••••"
                  {...registerForm.register('password', { 
                    required: 'La contraseña es requerida',
                    minLength: {
                      value: 6,
                      message: 'La contraseña debe tener al menos 6 caracteres'
                    }
                  })}
                />
                {registerForm.formState.errors.password && (
                  <span className="error">{registerForm.formState.errors.password.message}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Confirmar Contraseña *</label>
                <input 
                  type="password" 
                  className="form-control"
                  placeholder="••••••••"
                  {...registerForm.register('confirmPassword', { 
                    required: 'Confirma tu contraseña' 
                  })}
                />
                {registerForm.formState.errors.confirmPassword && (
                  <span className="error">{registerForm.formState.errors.confirmPassword.message}</span>
                )}
              </div>

              <button 
                type="submit" 
                className="btn btn-primary btn-full"
                disabled={loading}
              >
                {loading ? 'Procesando...' : 'Crear Cuenta'}
              </button>
            </form>
          )}

          <div className="login-footer">
            <p>
              {isRegistering ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'}{' '}
              <button 
                type="button"
                className="link-button"
                onClick={toggleMode}
              >
                {isRegistering ? 'Iniciar Sesión' : 'Crear Cuenta'}
              </button>
            </p>
          </div>

          <div className="login-note">
            <small>
              <strong>Nota:</strong> Puedes realizar pedidos sin crear cuenta, 
              pero con una cuenta podrás gestionar tus mascotas y ver el historial de pedidos.
            </small>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
