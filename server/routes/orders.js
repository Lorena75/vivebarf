const express = require('express');
const { body, validationResult } = require('express-validator');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const { sendOrderNotification } = require('../services/notificationService');

const router = express.Router();

// Check if MongoDB is connected
const isMongoConnected = () => {
  return mongoose.connection.readyState === 1;
};

// Fallback orders storage
let fallbackOrders = [];
let orderCounter = 1;

// Validation rules for creating an order
const orderValidation = [
  body('nombreCompleto').notEmpty().withMessage('El nombre completo es requerido'),
  body('email').isEmail().withMessage('Email inválido'),
  body('nombreMascota').notEmpty().withMessage('El nombre de la mascota es requerido'),
  body('especie').isIn(['Canino', 'Felino', 'Otro']).withMessage('Especie inválida'),
  body('raza').notEmpty().withMessage('La raza es requerida'),
  body('peso').isFloat({ min: 0.1 }).withMessage('El peso debe ser mayor a 0'),
  body('edad').notEmpty().withMessage('La edad es requerida'),
  body('condicionCorporal').optional().isIn(['Muy Delgado', 'Delgado', 'Óptimo', 'Sobrepeso', 'Obeso']).withMessage('Condición corporal inválida'),
  body('cantidadViandas').isInt({ min: 1 }).withMessage('La cantidad de viandas debe ser mayor a 0'),
  body('deliveryMethod').isIn(['domicilio', 'sucursal']).withMessage('Método de entrega inválido'),
  
  // Conditional validations for home delivery
  body('direccion').if(body('deliveryMethod').equals('domicilio')).notEmpty().withMessage('La dirección es requerida para envío a domicilio'),
  body('ciudad').if(body('deliveryMethod').equals('domicilio')).notEmpty().withMessage('La ciudad es requerida para envío a domicilio'),
  body('codigoPostal').if(body('deliveryMethod').equals('domicilio')).notEmpty().withMessage('El código postal es requerido para envío a domicilio'),
  body('telefono').if(body('deliveryMethod').equals('domicilio')).notEmpty().withMessage('El teléfono es requerido para envío a domicilio'),
  
  // Conditional validations for branch pickup
  body('sucursal').if(body('deliveryMethod').equals('sucursal')).notEmpty().withMessage('La sucursal es requerida para retiro en sucursal'),
  body('telefonoContacto').if(body('deliveryMethod').equals('sucursal')).notEmpty().withMessage('El teléfono de contacto es requerido para retiro en sucursal')
];

// POST /api/orders - Create a new order
router.post('/', orderValidation, async (req, res) => {
  try {
    console.log('📦 Order request received:', JSON.stringify(req.body, null, 2));
    
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('❌ Validation errors:', errors.array());
      return res.status(400).json({
        message: 'Errores de validación',
        errors: errors.array()
      });
    }

    const orderData = {
      datosCliente: {
        nombreCompleto: req.body.nombreCompleto,
        email: req.body.email,
        telefono: req.body.telefono || '',
        direccion: req.body.direccion || '',
        ciudad: req.body.ciudad || '',
        codigoPostal: req.body.codigoPostal || ''
      },
      datosMascota: {
        nombre: req.body.nombre || req.body.nombreMascota,
        especie: req.body.especie,
        raza: req.body.raza,
        peso: parseFloat(req.body.peso),
        edad: req.body.edad
      },
      condicionFisica: req.body.condicionFisica || 'Buena',
      ...(req.body.condicionCorporal && req.body.condicionCorporal.trim() !== '' && {
        condicionCorporal: req.body.condicionCorporal
      }),
      cantidadViandas: parseInt(req.body.cantidadViandas),
      costoTotal: parseFloat(req.body.costoTotal) || 0,
      deliveryMethod: req.body.deliveryMethod,
      sucursal: req.body.sucursal || '',
      telefonoContacto: req.body.telefonoContacto || '',
      comentario: req.body.comentario || '',
      estado: 'pendiente'
    };

    if (isMongoConnected()) {
      try {
        const newOrder = new Order(orderData);
        
        // Cálculos automáticos eliminados - ahora manual
        
        await newOrder.save();
        
        // Send notifications to administrators
        try {
          await sendOrderNotification(newOrder);
        } catch (notificationError) {
          console.error('Error sending notifications:', notificationError);
          // Don't fail the order creation if notifications fail
        }

        res.status(201).json({
          message: 'Pedido creado exitosamente',
          order: {
            id: newOrder._id,
            estado: newOrder.estado,
            createdAt: newOrder.createdAt
          }
        });
        return;
      } catch (error) {
        console.error('❌ MongoDB save failed:', error.message);
        console.error('Error details:', error);
        console.log('📝 Using fallback storage');
      }
    }

    // Fallback storage
    const newOrder = {
      _id: `order-${orderCounter++}`,
      ...orderData,
      createdAt: new Date()
    };
    
    fallbackOrders.push(newOrder);
    
    res.status(201).json({
      message: 'Pedido creado exitosamente (modo simplificado)',
      order: newOrder
    });

  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// GET /api/orders/:id - Get a specific order
router.get('/:id', async (req, res) => {
  try {
    let order = null;

    if (isMongoConnected()) {
      try {
        order = await Order.findById(req.params.id);
      } catch (error) {
        console.log('MongoDB query failed, using fallback storage');
        order = fallbackOrders.find(o => o._id === req.params.id);
      }
    } else {
      order = fallbackOrders.find(o => o._id === req.params.id);
    }

    if (!order) {
      return res.status(404).json({
        message: 'Pedido no encontrado'
      });
    }

    res.json(order);

  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// GET /api/orders - Get orders (with optional filtering)
router.get('/', async (req, res) => {
  try {
    let orders = [];

    if (isMongoConnected()) {
      try {
        const { status, email, limit = 50, page = 1 } = req.query;
        
        // Build query
        const query = {};
        if (status) query.estado = status;
        if (email) query['datosCliente.email'] = email;

        // Calculate pagination
        const skip = (page - 1) * limit;

        orders = await Order.find(query)
          .sort({ createdAt: -1 })
          .limit(parseInt(limit))
          .skip(skip);

        const total = await Order.countDocuments(query);

        res.json({
          orders,
          pagination: {
            total,
            page: parseInt(page),
            limit: parseInt(limit),
            totalPages: Math.ceil(total / limit)
          }
        });
        return;
      } catch (error) {
        console.log('MongoDB query failed, using fallback storage');
      }
    }

    // Fallback storage
    const { status, email, limit = 50, page = 1 } = req.query;
    
    // Build query
    const query = {};
    if (status) query.estado = status;
    if (email) query['datosCliente.email'] = email;

    orders = fallbackOrders.filter(o => {
      let match = true;
      if (query.estado && o.estado !== query.estado) match = false;
      if (query['datosCliente.email'] && query['datosCliente.email'] !== o.datosCliente.email) match = false;
      return match;
    }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const total = orders.length;

    // Calculate pagination
    const skip = (page - 1) * limit;
    orders = orders.slice(skip, skip + limit);

    res.json({
      orders,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

module.exports = router;
