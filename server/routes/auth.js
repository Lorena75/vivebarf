const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const mongoose = require('mongoose');

const router = express.Router();

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'vive-barf-secret-key';

// Fallback users for when MongoDB is not available
const fallbackUsers = [
  {
    _id: 'admin-001',
    nombreCompleto: 'Lorena Alvarez',
    email: 'lorenadalvarez25@gmail.com',
    password: 'Admin01', // Simplified for fallback
    tipoPermiso: 'Administrador',
    activo: true,
    toPublicJSON: function() {
      return {
        _id: this._id,
        nombreCompleto: this.nombreCompleto,
        email: this.email,
        tipoPermiso: this.tipoPermiso,
        activo: this.activo
      };
    },
    comparePassword: function(password) {
      return password === 'Admin01';
    }
  }
];

// Check if MongoDB is connected
const isMongoConnected = () => {
  return mongoose.connection.readyState === 1;
};

// Middleware de validación para login
const loginValidation = [
  body('email').isEmail().withMessage('Email inválido'),
  body('password').notEmpty().withMessage('La contraseña es requerida'),
];

// Middleware de validación para registro
const registerValidation = [
  body('nombreCompleto').notEmpty().withMessage('El nombre completo es requerido'),
  body('email').isEmail().withMessage('Email inválido'),
  body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('telefono').optional().isMobilePhone().withMessage('Teléfono inválido')
];

// POST /api/auth/login - Iniciar sesión
router.post('/login', loginValidation, async (req, res) => {
  try {
    console.log('🔐 Login attempt:', req.body.email);
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('❌ Validation errors:', errors.array());
      return res.status(400).json({
        success: false,
        message: 'Errores de validación',
        errors: errors.array()
      });
    }

    const { email, password } = req.body;
    let user = null;

    console.log('🔍 Searching for user:', email);

    // Si Mongo está conectado, buscamos primero en la colección User
    if (isMongoConnected()) {
      const User = require('../models/User');
      user = await User.findOne({ email: email.toLowerCase() });

      if (!user) {
        console.log('❌ User not found in MongoDB, trying fallback:', email);
        user = fallbackUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      }
    } else {
      // Sin Mongo, usar solo fallback
      user = fallbackUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    }

    if (!user) {
      console.log('❌ User not found:', email);
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Verificar contraseña
    console.log('🔑 Checking password...');
    const isPasswordValid = typeof user.comparePassword === 'function'
      ? await user.comparePassword(password)
      : (password === user.password);
    if (!isPasswordValid) {
      console.log('❌ Invalid password for:', email);
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Verificar que el usuario esté activo
    if (!user.activo) {
      console.log('❌ User inactive:', email);
      return res.status(401).json({
        success: false,
        message: 'Usuario desactivado. Contacte al administrador'
      });
    }

    // Generar JWT token
    console.log('✅ Generating token for:', user.email);
    const token = jwt.sign(
      { 
        userId: user._id, 
        email: user.email, 
        tipoPermiso: user.tipoPermiso 
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log('✅ Login successful for:', user.email);
    res.json({
      success: true,
      message: 'Login exitoso',
      token,
      user: user.toPublicJSON()
    });

  } catch (error) {
    console.error('❌ Error en login:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

// POST /api/auth/register - Registrar nuevo usuario
router.post('/register', registerValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Errores de validación',
        errors: errors.array()
      });
    }

    if (!isMongoConnected()) {
      return res.status(503).json({
        success: false,
        message: 'Registro no disponible en modo simplificado. Use las credenciales de admin existentes.'
      });
    }

    // Continue with normal registration if MongoDB is available
    const { nombreCompleto, email, password, telefono, direccion, ciudad, provincia, observacion } = req.body;
    
    const User = require('../models/User');
    const Client = require('../models/Client');

    // Verificar si el usuario ya existe
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'El email ya está registrado'
      });
    }

    // Crear nuevo usuario
    const newUser = new User({
      nombreCompleto,
      email: email.toLowerCase(),
      password,
      tipoPermiso: 'cliente'
    });

    await newUser.save();

    // Crear cliente asociado
    const newClient = new Client({
      nombreCompleto,
      email: email.toLowerCase(),
      telefono: telefono || '',
      direccion: direccion || '',
      ciudad: ciudad || '',
      provincia: provincia || '',
      observacion: observacion || '',
      userId: newUser._id
    });

    await newClient.save();

    // Generar JWT token
    const token = jwt.sign(
      { 
        userId: newUser._id, 
        email: newUser.email, 
        tipoPermiso: newUser.tipoPermiso 
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente',
      token,
      user: newUser.toPublicJSON()
    });

  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// POST /api/auth/forgot-password - Solicitar recuperación de contraseña
router.post('/forgot-password', [body('email').isEmail().withMessage('Email inválido')], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Errores de validación',
        errors: errors.array()
      });
    }

    const { email } = req.body;

    if (!isMongoConnected()) {
      return res.status(503).json({
        success: false,
        message: 'Recuperación de contraseña no disponible en modo simplificado.'
      });
    }

    const User = require('../models/User');
    const user = await User.findOne({ email: email.toLowerCase() });

    // Para no filtrar si un email existe o no, devolvemos siempre éxito
    if (!user) {
      return res.json({
        success: true,
        message: 'Si el email existe en el sistema, se ha enviado un enlace de recuperación.'
      });
    }

    const resetToken = jwt.sign(
      {
        userId: user._id,
        email: user.email,
        type: 'password-reset'
      },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    // En un entorno real enviaríamos un email. Por ahora lo dejamos en logs.
    const resetLink = `http://localhost:3000/reset-password?token=${resetToken}`;
    console.log('🔗 Password reset link for', user.email, ':', resetLink);

    res.json({
      success: true,
      message: 'Si el email existe en el sistema, se ha enviado un enlace de recuperación.',
      // Opcional: devolver el token/enlace en entorno de desarrollo
      token: resetToken
    });
  } catch (error) {
    console.error('Error en forgot-password:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// POST /api/auth/reset-password - Restablecer contraseña usando token
router.post('/reset-password', [
  body('token').notEmpty().withMessage('Token requerido'),
  body('newPassword').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Errores de validación',
        errors: errors.array()
      });
    }

    const { token, newPassword } = req.body;

    if (!isMongoConnected()) {
      return res.status(503).json({
        success: false,
        message: 'Recuperación de contraseña no disponible en modo simplificado.'
      });
    }

    let payload;
    try {
      payload = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return res.status(400).json({
        success: false,
        message: 'Token inválido o expirado'
      });
    }

    if (payload.type !== 'password-reset') {
      return res.status(400).json({
        success: false,
        message: 'Token inválido para recuperación de contraseña'
      });
    }

    const User = require('../models/User');
    const user = await User.findById(payload.userId);

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Contraseña actualizada correctamente'
    });
  } catch (error) {
    console.error('Error en reset-password:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/auth/verify - Verificar token
router.get('/verify', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token no proporcionado'
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = fallbackUsers.find(u => u._id === decoded.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Token inválido'
      });
    }

    res.json({
      success: true,
      user: user.toPublicJSON()
    });

  } catch (error) {
    console.error('Error verificando token:', error);
    res.status(401).json({
      success: false,
      message: 'Token inválido'
    });
  }
});

// Middleware para autenticar token JWT
const authenticateToken = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Token no proporcionado'
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Token inválido'
    });
  }
};

// Middleware para requerir permisos de administrador
const requireAdmin = (req, res, next) => {
  // Log para depuración
  console.log('🛡️ Verificando permiso Admin:');
  console.log('   Usuario:', req.user?.email || 'No disponible');
  console.log('   Rol:', req.user?.tipoPermiso || 'No disponible');
  console.log('   User completo:', JSON.stringify(req.user, null, 2));

  if (req.user && (req.user.tipoPermiso === 'Admin' || req.user.tipoPermiso === 'Administrador')) {
    console.log('✅ Acceso concedido - Usuario es Admin');
    next();
  } else {
    console.log('🚫 Acceso denegado - Se requiere rol Admin');
    res.status(403).json({ message: 'Acceso denegado. Se requiere rol de administrador.' });
  }
};

module.exports = { 
  router, 
  authenticateToken, 
  requireAdmin 
};
