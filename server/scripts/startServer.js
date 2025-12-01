const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const { connectDB } = require('../config/database');
require('dotenv').config();

console.log('🚀 Iniciando servidor Vive Barf...');

const app = express();
const PORT = process.env.PORT || 5001;

// Security middleware
app.use(helmet());
app.use(compression());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Demasiadas solicitudes desde esta IP, intenta nuevamente más tarde.'
});
app.use('/api/', limiter);

// CORS configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://your-frontend-domain.com'] 
    : ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
app.use(morgan('combined'));

// Database connection
connectDB();

// Import routes
console.log('📂 Cargando rutas...');
const orderRoutes = require('../routes/orders');
const adminRoutes = require('../routes/admin');
const veterinaryRoutes = require('../routes/veterinary');
const appointmentRoutes = require('../routes/appointments');
const notificationRoutes = require('../routes/notifications');
const authRoutes = require('../routes/auth');
const clientRoutes = require('../routes/clients');
const petRoutes = require('../routes/pets');
const productRoutes = require('../routes/products');
const veterinaryAssociateRoutes = require('../routes/veterinaryAssociates');
const medicalHistoryRoutes = require('../routes/medicalHistory');
const statisticsRoutes = require('../routes/statistics');

// Use routes
console.log('🔗 Registrando rutas...');
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/veterinarias', veterinaryRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/pets', petRoutes);
app.use('/api/products', productRoutes);
app.use('/api/veterinary-associates', veterinaryAssociateRoutes);
app.use('/api/medical-history', medicalHistoryRoutes);
app.use('/api/statistics', statisticsRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Vive Barf API funcionando correctamente',
    timestamp: new Date().toISOString(),
    port: PORT
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: '🐕 Bienvenido a la API de Vive Barf',
    version: '2.0.0',
    endpoints: {
      orders: '/api/orders',
      admin: '/api/admin',
      veterinarias: '/api/veterinarias',
      appointments: '/api/appointments',
      auth: '/api/auth',
      clients: '/api/clients',
      pets: '/api/pets',
      products: '/api/products',
      veterinaryAssociates: '/api/veterinary-associates',
      medicalHistory: '/api/medical-history',
      statistics: '/api/statistics',
      health: '/api/health'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  res.status(500).json({ 
    message: 'Error interno del servidor',
    error: process.env.NODE_ENV === 'production' ? {} : err.message
  });
});

// 404 handler
app.use('*', (req, res) => {
  console.log('❌ 404 - Ruta no encontrada:', req.originalUrl);
  res.status(404).json({ 
    message: 'Endpoint no encontrado',
    path: req.originalUrl
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en puerto ${PORT}`);
  console.log(`🌐 API disponible en http://localhost:${PORT}`);
  console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📋 Endpoints: http://localhost:${PORT}/`);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err);
  process.exit(1);
});
