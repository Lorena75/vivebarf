const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { MongoMemoryServer } = require('mongodb-memory-server');
require('dotenv').config();

// Importar servicios
const emailService = require('./services/emailService');
const whatsappService = require('./services/whatsappService');

// Importar modelos
const User = require('./models/User');
const Order = require('./models/Order');
const Product = require('./models/Product');
const Appointment = require('./models/Appointment');
const Veterinaria = require('./models/Veterinaria');
const VeterinaryAssociate = require('./models/VeterinaryAssociate');
const MedicalHistory = require('./models/MedicalHistory');

const app = express();
const PORT = process.env.PORT || 5001;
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
  origin: ['http://localhost:3000', 'http://localhost:3001','http://localhost:3002', 'http://127.0.0.1:3000', 'http://127.0.0.1:3001','http://127.0.0.1:3002'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Import routes
const { router: authRoutes } = require('./routes/auth');
const veterinariasRoutes = require('./routes/veterinarias');
const ordersRoutes = require('./routes/orders');
const appointmentsRoutes = require('./routes/appointments');
const adminRoutes = require('./routes/admin');
const medicalHistoryRoutes = require('./routes/medicalHistory');
// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/veterinarias', veterinariasRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/appointments', appointmentsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/medical-history', medicalHistoryRoutes);
// Conectar a MongoDB
const connectToMongoDB = async () => {
  const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/vive-barf';
  
  try {
    // Intentar conectar a MongoDB local primero
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000 // 5 segundos timeout
    });
    console.log('✅ Conectado a MongoDB local');
    initializeData();
  } catch (error) {
    console.log('⚠️ MongoDB local no disponible, usando MongoDB en memoria...');
    
    try {
      // Usar MongoDB en memoria como fallback
      const mongod = await MongoMemoryServer.create();
      const uri = mongod.getUri();
      
      await mongoose.connect(uri, {
        useNewUrlParser: true,
        useUnifiedTopology: true
      });
      
      console.log('✅ Conectado a MongoDB en memoria');
      console.log('📝 Nota: Los datos se perderán al reiniciar el servidor');
      initializeData();
    } catch (memoryError) {
      console.error('❌ Error conectando a MongoDB:', memoryError);
      process.exit(1);
    }
  }
};

// Función para inicializar datos
async function initializeData() {
  try {
    console.log('🔄 Inicializando datos...');
    
    // Crear usuario admin si no existe
    const adminExists = await User.findOne({ email: 'lorenadalvarez25@gmail.com' });
    if (!adminExists) {
      console.log('👤 Creando usuario admin...');
      const adminUser = new User({
        nombreCompleto: 'Lorena Alvarez',
        email: 'lorenadalvarez25@gmail.com',
        password: 'Admin01',
        tipoPermiso: 'Administrador',
        telefono: '+5493541330284',
        activo: true
      });
      await adminUser.save();
      console.log('✅ Usuario admin creado exitosamente');
      console.log('📧 Email: lorenadalvarez25@gmail.com');
      console.log('🔑 Password: Admin01');
    } else {
      console.log('👤 Usuario admin ya existe');
    }

    // Verificar total de usuarios
    const userCount = await User.countDocuments();
    console.log(`👥 Total usuarios en DB: ${userCount}`);

    // Crear productos iniciales si no existen
    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      console.log('📦 Creando productos iniciales...');
      const initialProducts = [
        {
          nombre: 'Vianda BARF Pollo',
          descripcion: 'Vianda completa de pollo con vegetales y suplementos',
          categoria: 'Viandas',
          precio: 1200,
          stock: 50,
          unidadMedida: 'kg',
          activo: true,
          especificaciones: {
            pesoMinimo: 1,
            pesoMaximo: 50,
            edadMinima: 0.5,
            especies: ['Perro', 'Gato']
          }
        },
        {
          nombre: 'Vianda BARF Carne',
          descripcion: 'Vianda completa de carne vacuna con vegetales',
          categoria: 'Viandas',
          precio: 1400,
          stock: 30,
          unidadMedida: 'kg',
          activo: true,
          especificaciones: {
            pesoMinimo: 2,
            pesoMaximo: 60,
            edadMinima: 1,
            especies: ['Perro']
          }
        },
        {
          nombre: 'Suplemento Omega 3',
          descripcion: 'Aceite de salmón rico en omega 3',
          categoria: 'Suplementos',
          precio: 800,
          stock: 25,
          unidadMedida: 'ml',
          activo: true,
          especificaciones: {
            pesoMinimo: 0.5,
            pesoMaximo: 100,
            edadMinima: 0.2,
            especies: ['Perro', 'Gato']
          }
        }
      ];

      await Product.insertMany(initialProducts);
      console.log('✅ Productos iniciales creados');
    } else {
      console.log(`📦 ${productCount} productos ya existen en DB`);
    }
    
    console.log('✅ Inicialización completada');
  } catch (error) {
    console.error('❌ Error inicializando datos:', error);
  }
}

connectToMongoDB();

// Middleware de autenticación
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Token de acceso requerido' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);
    if (!user || !user.activo) {
      return res.status(401).json({ message: 'Usuario no válido' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Token no válido' });
  }
};

// Middleware para admin
const requireAdmin = (req, res, next) => {
  // Log para depuración
  console.log('🛡️ [server.js] Verificando permiso Admin:');
  console.log('   Usuario:', req.user?.email || 'No disponible');
  console.log('   Rol:', req.user?.tipoPermiso || 'No disponible');

  if (req.user && (req.user.tipoPermiso === 'Admin' || req.user.tipoPermiso === 'Administrador')) {
    console.log('✅ Acceso concedido - Usuario es Admin');
    next();
  } else {
    console.log('🚫 Acceso denegado - Se requiere rol Admin');
    return res.status(403).json({ message: 'Acceso denegado. Se requieren permisos de administrador.' });
  }
};

// Función para enviar notificaciones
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
    console.error('Error enviando notificaciones:', error);
    results.push({ type: 'error', success: false, message: error.message });
  }

  return results;
};

// Función para enviar notificaciones de turnos
const sendAppointmentNotifications = async (appointmentData, type = 'new') => {
  const results = [];
  
  try {
    // Enviar email
    const emailResult = await emailService.sendAppointmentNotification(appointmentData, type);
    results.push({ type: 'email', ...emailResult });

    // Enviar WhatsApp
    const whatsappResult = await whatsappService.sendAppointmentNotification(appointmentData, type);
    results.push({ type: 'whatsapp', ...whatsappResult });

  } catch (error) {
    console.error('Error enviando notificaciones de turno:', error);
    results.push({ type: 'error', success: false, message: error.message });
  }

  return results;
};

// RUTAS

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK',
    message: 'Servidor MongoDB funcionando correctamente',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'Conectado' : 'Desconectado'
  });
});

// Autenticación
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email, activo: true });
    if (!user) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    // Usar el método comparePassword del modelo User para bcrypt
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '24h' });
    
    res.json({
      message: 'Login exitoso',
      token,
      user: {
        id: user._id,
        nombreCompleto: user.nombreCompleto,
        email: user.email,
        tipoPermiso: user.tipoPermiso
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error en el servidor', error: error.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { nombreCompleto, email, password, telefono } = req.body;
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'El email ya está registrado' });
    }

    const newUser = new User({
      nombreCompleto,
      email,
      password,
      telefono,
      tipoPermiso: 'Cliente'
    });

    await newUser.save();
    
    res.status(201).json({ message: 'Usuario registrado exitosamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error registrando usuario', error: error.message });
  }
});

// Pedidos
app.post('/api/orders', async (req, res) => {
  try {
    const orderData = req.body;
    
    // Calcular cantidad de viandas basado en peso y condición corporal
    const peso = parseFloat(orderData.peso);
    const edad = parseFloat(orderData.edad);
    let porcentajePeso;
    
    if (edad <= 1.5) {
      porcentajePeso = 3.5;
    } else {
      switch (orderData.condicionCorporal) {
        case 'Delgado': porcentajePeso = 3.0; break;
        case 'Ideal': porcentajePeso = 2.5; break;
        case 'Sobrepeso': porcentajePeso = 2.0; break;
        default: porcentajePeso = 2.5;
      }
    }
    
    const cantidadViandas = Math.ceil((peso * porcentajePeso) / 100 * 30); // Para 30 días
    
    const newOrder = new Order({
      ...orderData,
      cantidadViandas,
      estado: 'pendiente',
      fechaPedido: new Date(),
      fechaEstimadaFinalizacion: new Date(Date.now() + (cantidadViandas * 24 * 60 * 60 * 1000))
    });

    await newOrder.save();

    // Enviar notificaciones
    const notifications = await sendOrderNotifications(newOrder.toObject(), 'new');

    res.status(201).json({
      message: 'Pedido creado exitosamente',
      order: newOrder,
      notifications
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creando pedido', error: error.message });
  }
});

app.get('/api/orders', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error obteniendo pedidos', error: error.message });
  }
});

app.get('/api/orders/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Pedido no encontrado' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Error obteniendo pedido', error: error.message });
  }
});

// Rutas de administración
//app.put('/api/admin/orders/:id/confirm', authenticateToken, requireAdmin, async (req, res) => {
//  try {
//    const order = await Order.findById(req.params.id);
//    if (!order) {
//      return res.status(404).json({ message: 'Pedido no encontrado' });
//    }
//
//    order.estado = 'confirmado';
//    order.fechaConfirmacion = new Date();
//    await order.save();

    // Enviar notificaciones de confirmación
//    const notifications = await sendOrderNotifications(order.toObject(), 'confirmed');

//    res.json({
//      message: 'Pedido confirmado exitosamente',
//      order,
//      notifications
//    });
//  } catch (error) {
//    res.status(500).json({ message: 'Error confirmando pedido', error: error.message });
//  }
//});

// RUTAS DE TURNOS

// Crear turno
app.post('/api/appointments', async (req, res) => {
  try {
    console.log('Received appointment data:', JSON.stringify(req.body, null, 2));
    
    const appointmentData = {
      datosCliente: {
        nombreCompleto: req.body.datosCliente?.nombreCompleto,
        telefono: req.body.datosCliente?.telefono,
        email: req.body.datosCliente?.email,
        direccion: req.body.datosCliente?.direccion
      },
      datosMascota: {
        nombre: req.body.datosMascota?.nombre,
        especie: req.body.datosMascota?.especie,
        raza: req.body.datosMascota?.raza,
        edad: req.body.datosMascota?.edad,
        peso: req.body.datosMascota?.peso,
        sexo: req.body.datosMascota?.sexo
      },
      tipoConsulta: req.body.tipoConsulta,
      motivoConsulta: req.body.motivoConsulta,
      fechaPreferida: req.body.fechaPreferida,
      horarioPreferido: req.body.horarioPreferido,
      esUrgente: req.body.esUrgente || false,
      estado: 'pendiente'
    };

    const appointment = new Appointment(appointmentData);
    await appointment.save();

    res.status(201).json({
      message: 'Solicitud de turno creada exitosamente',
      appointment: appointment
    });
  } catch (error) {
    console.error('Error creating appointment:', error);
    res.status(500).json({ 
      message: 'Error creando turno', 
      error: error.message,
      details: error.stack
    });
  }
});

app.get('/api/appointments', async (req, res) => {
  try {
    const { estado, fecha } = req.query;
    let filter = {};
    
    if (estado) filter.estado = estado;
    if (fecha) {
      const startDate = new Date(fecha);
      const endDate = new Date(fecha);
      endDate.setDate(endDate.getDate() + 1);
      filter.fechaAsignada = { $gte: startDate, $lt: endDate };
    }
    
    const appointments = await Appointment.find(filter).sort({ fechaSolicitud: -1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Error obteniendo turnos', error: error.message });
  }
});

// ================= CLIENT ENDPOINTS (mascotas e historia clínica) =================

// GET /api/client/pets - Mascotas del cliente autenticado
app.get('/api/client/pets', authenticateToken, async (req, res) => {
  try {
    const email = req.user.email;

    // Agrupamos por mascota para no repetir registros
    const pets = await MedicalHistory.aggregate([
      { $match: { propietarioEmail: email } },
      {
        $group: {
          _id: { nombre: '$mascotaNombre', especie: '$mascotaEspecie' },
          mascotaNombre: { $first: '$mascotaNombre' },
          mascotaEspecie: { $first: '$mascotaEspecie' },
          mascotaRaza: { $last: '$mascotaRaza' },
          mascotaEdad: { $last: '$mascotaEdad' },
          mascotaPeso: { $last: '$mascotaPeso' },
          ultimoRegistro: { $max: '$fechaConsulta' }
        }
      },
      { $sort: { mascotaNombre: 1 } }
    ]);

    const items = pets.map(p => ({
      id: `${p.mascotaNombre}-${p.mascotaEspecie}`,
      nombre: p.mascotaNombre,
      especie: p.mascotaEspecie,
      raza: p.mascotaRaza,
      edad: p.mascotaEdad,
      peso: p.mascotaPeso,
      ultimoRegistro: p.ultimoRegistro
    }));

    res.json(items);
  } catch (error) {
    console.error('Error obteniendo mascotas del cliente:', error);
    res.status(500).json({ message: 'Error obteniendo mascotas', error: error.message });
  }
});

// GET /api/client/medical-history - Historia clínica del cliente autenticado
app.get('/api/client/medical-history', authenticateToken, async (req, res) => {
  try {
    const email = req.user.email;
    const { mascota } = req.query;

    const query = { propietarioEmail: email };
    if (mascota) {
      query.mascotaNombre = mascota;
    }

    const histories = await MedicalHistory.find(query).sort({ fechaConsulta: -1 });
    res.json(histories);
  } catch (error) {
    console.error('Error obteniendo historia clínica del cliente:', error);
    res.status(500).json({ message: 'Error obteniendo historia clínica', error: error.message });
  }
});

//app.put('/api/admin/appointments/:id/confirm', authenticateToken, requireAdmin, async (req, res) => {
//  try {
//    const { fechaAsignada, notasInternas, precioEstimado } = req.body;
    
//    const appointment = await Appointment.findById(req.params.id);
//    if (!appointment) {
//      return res.status(404).json({ message: 'Turno no encontrado' });
//    }

//    appointment.estado = 'confirmado';
//    appointment.fechaAsignada = fechaAsignada;
//    appointment.notasInternas = notasInternas;
//    appointment.precioEstimado = precioEstimado;
//    appointment.fechaConfirmacion = new Date();

//    await appointment.save();

    // Enviar notificaciones de confirmación
//    const notifications = await sendAppointmentNotifications(appointment.toObject(), 'confirmed');

//    res.json({
//      message: 'Turno confirmado exitosamente',
//      appointment,
//      notifications
//    });
//  } catch (error) {
//    res.status(500).json({ message: 'Error confirmando turno', error: error.message });
//  }
//});

//app.put('/api/admin/appointments/:id/complete', authenticateToken, requireAdmin, async (req, res) => {
//  try {
//    const { notasInternas } = req.body;
    
//    const appointment = await Appointment.findById(req.params.id);
//    if (!appointment) {
//      return res.status(404).json({ message: 'Turno no encontrado' });
//    }

//    appointment.estado = 'completado';
//    appointment.notasInternas = notasInternas;
//    appointment.fechaCompletado = new Date();

//    await appointment.save();

//    res.json({
//      message: 'Turno completado exitosamente',
//      appointment
//    });
//  } catch (error) {
//    res.status(500).json({ message: 'Error completando turno', error: error.message });
//  }
//});

//app.put('/api/admin/appointments/:id/cancel', authenticateToken, requireAdmin, async (req, res) => {
//  try {
//    const { motivo } = req.body;
    
//    const appointment = await Appointment.findById(req.params.id);
//    if (!appointment) {
//      return res.status(404).json({ message: 'Turno no encontrado' });
//    }

//    appointment.estado = 'cancelado';
//    appointment.notasInternas = motivo;

//    await appointment.save();

    // Enviar notificación de cancelación
//    const notifications = await sendAppointmentNotifications(appointment.toObject(), 'cancelled');

//    res.json({
//      message: 'Turno cancelado exitosamente',
//      appointment,
//      notifications
//    });
//  } catch (error) {
//    res.status(500).json({ message: 'Error cancelando turno', error: error.message });
//  }
//});

// Gestión de productos
app.get('/api/products', async (req, res) => {
  try {
    const { categoria, activo } = req.query;
    let filter = {};
    
    if (categoria) filter.categoria = categoria;
    if (activo !== undefined) filter.activo = activo === 'true';
    
    const products = await Product.find(filter).sort({ fechaCreacion: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Error obteniendo productos', error: error.message });
  }
});

//app.post('/api/admin/products', authenticateToken, requireAdmin, async (req, res) => {
//  try {
//    const newProduct = new Product(req.body);
//    await newProduct.save();
//    res.status(201).json({
//      message: 'Producto creado exitosamente',
//      product: newProduct
//    });
//  } catch (error) {
//    res.status(500).json({ message: 'Error creando producto', error: error.message });
//  }
//});

//app.put('/api/admin/products/:id', authenticateToken, requireAdmin, async (req, res) => {
//  try {
//    const product = await Product.findByIdAndUpdate(
//      req.params.id,
//      { ...req.body, fechaActualizacion: new Date() },
//      { new: true, runValidators: true }
//    );
    
//    if (!product) {
//      return res.status(404).json({ message: 'Producto no encontrado' });
//    }
    
//    res.json({
//      message: 'Producto actualizado exitosamente',
//      product
//    });
//  } catch (error) {
//    res.status(500).json({ message: 'Error actualizando producto', error: error.message });
//  }
//});

//app.delete('/api/admin/products/:id', authenticateToken, requireAdmin, async (req, res) => {
//  try {
//    const product = await Product.findByIdAndUpdate(
//      req.params.id,
//      { activo: false },
//      { new: true }
//    );
    
//    if (!product) {
//      return res.status(404).json({ message: 'Producto no encontrado' });
//    }
    
//    res.json({
//      message: 'Producto desactivado exitosamente',
//      product
//    });
//  } catch (error) {
//    res.status(500).json({ message: 'Error desactivando producto', error: error.message });
//  }
//});

// Gestión de usuarios (solo admin)
//app.get('/api/admin/users', authenticateToken, requireAdmin, async (req, res) => {
//  try {
//    const users = await User.find().select('-password').sort({ fechaRegistro: -1 });
//    res.json(users);
//  } catch (error) {
//    res.status(500).json({ message: 'Error obteniendo usuarios', error: error.message });
//  }
//});

// Estadísticas del dashboard mejoradas
app.get('/api/admin/dashboard', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const pendingOrders = await Order.countDocuments({ estado: 'pendiente' });
    const confirmedOrders = await Order.countDocuments({ estado: 'confirmado' });
    const totalProducts = await Product.countDocuments({ activo: true });
    const totalUsers = await User.countDocuments({ activo: true });
    
    // Estadísticas de turnos
    const totalAppointments = await Appointment.countDocuments();
    const pendingAppointments = await Appointment.countDocuments({ estado: 'pendiente' });
    const confirmedAppointments = await Appointment.countDocuments({ estado: 'confirmado' });
    const completedAppointments = await Appointment.countDocuments({ estado: 'completado' });
    
    // Pedidos por mes (últimos 6 meses)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const monthlyOrders = await Order.aggregate([
      { $match: { fechaPedido: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$fechaPedido' },
            month: { $month: '$fechaPedido' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Turnos por mes
    const monthlyAppointments = await Appointment.aggregate([
      { $match: { fechaSolicitud: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$fechaSolicitud' },
            month: { $month: '$fechaSolicitud' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Productos más vendidos (simulado basado en pedidos)
    const topProducts = await Order.aggregate([
      { $match: { estado: { $in: ['confirmado', 'entregado'] } } },
      {
        $group: {
          _id: '$especie',
          count: { $sum: 1 },
          totalViandas: { $sum: '$cantidadViandas' }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Tipos de consulta más frecuentes
    const topConsultations = await Appointment.aggregate([
      {
        $group: {
          _id: '$tipoConsulta',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Tiempo promedio de respuesta a turnos
    const avgResponseTime = await Appointment.aggregate([
      {
        $match: {
          fechaConfirmacion: { $exists: true },
          fechaSolicitud: { $exists: true }
        }
      },
      {
        $project: {
          responseTime: {
            $divide: [
              { $subtract: ['$fechaConfirmacion', '$fechaSolicitud'] },
              1000 * 60 * 60 * 24 // Convertir a días
            ]
          }
        }
      },
      {
        $group: {
          _id: null,
          avgDays: { $avg: '$responseTime' }
        }
      }
    ]);

    res.json({
      summary: {
        totalOrders,
        pendingOrders,
        confirmedOrders,
        totalProducts,
        totalUsers,
        totalAppointments,
        pendingAppointments,
        confirmedAppointments,
        completedAppointments
      },
      charts: {
        monthlyOrders,
        monthlyAppointments,
        topProducts,
        topConsultations
      },
      metrics: {
        avgResponseTime: avgResponseTime[0]?.avgDays || 0
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error obteniendo estadísticas', error: error.message });
  }
});

// Manejo de rutas no encontradas
app.use('*', (req, res) => {
  res.status(404).json({
    message: 'Endpoint no encontrado'
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log('🚀 Servidor MongoDB iniciado');
  console.log(`🌐 API disponible en http://localhost:${PORT}`);
  console.log('🏥 Health check: http://localhost:' + PORT + '/api/health');
  console.log('👤 Admin: lorenadalvarez25@gmail.com / Admin01');
  console.log('📊 Dashboard: http://localhost:3000/admin');
  console.log('📅 Turnos: Disponible en /api/appointments');
});
