const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Importar servicios
const emailService = require('./services/emailService');
const whatsappService = require('./services/whatsappService');

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'vive-barf-secret-key';

// Configuración de notificaciones
const NOTIFICATION_CONFIG = {
  email: {
    adminEmail: 'lorenadalvarez25@gmail.com',
    enabled: true
  },
  whatsapp: {
    adminPhone: '+5493541330284',
    enabled: true
  }
};

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000','http://localhost:3001', 'http://127.0.0.1:3001'],
  credentials: true
}));
app.use(express.json());

// Usuario admin para pruebas
const adminUser = {
  _id: 'admin-001',
  nombreCompleto: 'Lorena Alvarez',
  email: 'lorenadalvarez25@gmail.com',
  password: 'Admin01',
  tipoPermiso: 'Administrador',
  activo: true
};

// Función para enviar todas las notificaciones usando servicios reales
const sendOrderNotifications = async (orderData, type = 'new') => {
  const results = [];
  
  try {
    // Enviar email
    const emailResult = await emailService.sendOrderNotification(orderData, type);
    results.push({ type: 'email', ...emailResult });
    
    // Enviar WhatsApp
    const whatsappResult = await whatsappService.sendOrderNotification(orderData, type);
    results.push({ type: 'whatsapp', ...whatsappResult });
    
  } catch (error) {
    console.error('❌ Error enviando notificaciones:', error);
    results.push({ type: 'error', success: false, error: error.message });
  }
  
  return results;
};

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    port: PORT,
    env: 'development'
  });
});

// Login endpoint
app.post('/api/auth/login', (req, res) => {
  try {
    console.log('🔐 Login attempt:', req.body);
    
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email y contraseña son requeridos'
      });
    }

    if (email.toLowerCase() !== adminUser.email.toLowerCase()) {
      console.log('❌ Email incorrecto:', email);
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    if (password !== adminUser.password) {
      console.log('❌ Contraseña incorrecta');
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    const token = jwt.sign(
      { 
        userId: adminUser._id, 
        email: adminUser.email, 
        tipoPermiso: adminUser.tipoPermiso 
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log('✅ Login exitoso para:', email);
    res.json({
      success: true,
      message: 'Login exitoso',
      token,
      user: {
        _id: adminUser._id,
        nombreCompleto: adminUser.nombreCompleto,
        email: adminUser.email,
        tipoPermiso: adminUser.tipoPermiso,
        activo: adminUser.activo
      }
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

// Register endpoint
app.post('/api/auth/register', (req, res) => {
  try {
    console.log('📝 Register attempt:', req.body);
    
    const { nombreCompleto, email, password, telefono } = req.body;
    
    if (!nombreCompleto || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Nombre, email y contraseña son requeridos'
      });
    }

    // Verificar si el email ya existe (solo admin por ahora)
    if (email.toLowerCase() === adminUser.email.toLowerCase()) {
      return res.status(400).json({
        success: false,
        message: 'Este email ya está registrado'
      });
    }

    // Simular creación de usuario (en memoria)
    const newUser = {
      _id: `user-${Date.now()}`,
      nombreCompleto,
      email: email.toLowerCase(),
      password, // En producción debería estar hasheado
      telefono: telefono || '',
      tipoPermiso: 'Cliente',
      activo: true,
      fechaRegistro: new Date()
    };

    console.log('✅ Usuario registrado:', newUser.email);
    
    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente',
      user: {
        _id: newUser._id,
        nombreCompleto: newUser.nombreCompleto,
        email: newUser.email,
        tipoPermiso: newUser.tipoPermiso,
        activo: newUser.activo
      }
    });
  } catch (error) {
    console.error('❌ Error en registro:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Verify token endpoint
app.get('/api/auth/verify', (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token no proporcionado'
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    
    res.json({
      success: true,
      user: {
        _id: adminUser._id,
        nombreCompleto: adminUser.nombreCompleto,
        email: adminUser.email,
        tipoPermiso: adminUser.tipoPermiso,
        activo: adminUser.activo
      }
    });

  } catch (error) {
    console.error('Error verificando token:', error);
    res.status(401).json({
      success: false,
      message: 'Token inválido'
    });
  }
});

// Orders storage
let orders = [];
let orderCounter = 1;

// Create order endpoint
app.post('/api/orders', async (req, res) => {
  try {
    console.log('📦 Creating order:', req.body);
    
    const orderData = {
      _id: `order-${orderCounter++}`,
      nombreMascota: req.body.nombreMascota,
      peso: parseFloat(req.body.peso),
      edad: req.body.edad,
      condicionFisica: req.body.condicionFisica,
      condicionCorporal: req.body.condicionCorporal,
      cantidadViandas: parseInt(req.body.cantidadViandas),
      deliveryMethod: req.body.deliveryMethod,
      nombreCompleto: req.body.nombreCompleto,
      telefono: req.body.telefono,
      email: req.body.email,
      direccion: req.body.direccion || '',
      comentario: req.body.comentario || '',
      fechaPedido: new Date(),
      estado: 'pendiente'
    };
    
    orders.push(orderData);
    
    console.log('✅ Order created:', orderData._id);
    
    const notifications = await sendOrderNotifications(orderData);
    console.log('Notificaciones:', notifications);
    
    res.status(201).json({
      success: true,
      message: 'Pedido creado exitosamente',
      order: orderData
    });

  } catch (error) {
    console.error('❌ Error creating order:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

// Get orders endpoint
app.get('/api/orders', (req, res) => {
  try {
    res.json({
      success: true,
      orders: orders.sort((a, b) => new Date(b.fechaPedido) - new Date(a.fechaPedido))
    });
  } catch (error) {
    console.error('❌ Error getting orders:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Get specific order
app.get('/api/orders/:id', (req, res) => {
  try {
    const order = orders.find(o => o._id === req.params.id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Pedido no encontrado'
      });
    }

    res.json({
      success: true,
      order
    });
  } catch (error) {
    console.error('❌ Error getting order:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// Confirm order endpoint
app.put('/api/admin/orders/:id/confirm', async (req, res) => {
  try {
    console.log('✅ Confirming order:', req.params.id);
    
    const order = orders.find(o => o._id === req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Pedido no encontrado'
      });
    }
    
    order.estado = 'confirmado';
    order.fechaConfirmacion = new Date();
    
    // Enviar notificaciones de confirmación
    const notifications = await sendOrderNotifications(order, 'confirmed');
    console.log('Notificaciones de confirmación:', notifications);
    
    console.log('✅ Order confirmed:', order._id);
    res.json({
      success: true,
      message: 'Pedido confirmado exitosamente',
      order,
      notifications
    });
  } catch (error) {
    console.error('❌ Error confirming order:', error);
    res.status(500).json({
      success: false,
      message: 'Error confirmando pedido',
      error: error.message
    });
  }
});

// Error handler
app.use((err, req, res, next) => {
  console.error('❌ Unhandled error:', err);
  res.status(500).json({ 
    success: false,
    message: 'Error interno del servidor',
    error: err.message
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    success: false,
    message: 'Endpoint no encontrado' 
  });
});

// Start server
app.listen(PORT, () => {
  console.log('🚀 Servidor simplificado iniciado');
  console.log(`🌐 API disponible en http://localhost:${PORT}`);
  console.log('🏥 Health check: http://localhost:' + PORT + '/api/health');
  console.log('👤 Admin: lorenadalvarez25@gmail.com / Admin01');
});
