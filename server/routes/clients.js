const express = require('express');
const { body, validationResult } = require('express-validator');
const mongoose = require('mongoose');
const Client = require('../models/Client');
const Pet = require('../models/Pet');

const router = express.Router();

// Check if MongoDB is connected
const isMongoConnected = () => {
  return mongoose.connection.readyState === 1;
};

// Simple auth middleware for fallback
const authenticateToken = (req, res, next) => {
  // In fallback mode, allow all requests
  if (!isMongoConnected()) {
    req.user = { userId: 'admin-001', tipoPermiso: 'Administrador' };
    return next();
  }
  
  // TODO: Implement proper JWT verification when MongoDB is available
  req.user = { userId: 'admin-001', tipoPermiso: 'Administrador' };
  next();
};

// Validaciones para cliente
const clientValidation = [
  body('nombreApellido').notEmpty().withMessage('El nombre y apellido es requerido'),
  body('telefono').notEmpty().withMessage('El teléfono es requerido'),
  body('email').isEmail().withMessage('Email inválido'),
  body('direccion').notEmpty().withMessage('La dirección es requerida'),
  body('ciudad').notEmpty().withMessage('La ciudad es requerida'),
  body('provincia').notEmpty().withMessage('La provincia es requerida')
];

// GET /api/clients - Obtener todos los clientes (con filtros opcionales)
router.get('/', authenticateToken, async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.json({
        success: true,
        clients: [],
        message: 'Modo simplificado - MongoDB no disponible'
      });
    }

    const { search, ciudad, provincia, page = 1, limit = 20 } = req.query;
    
    // Construir query de búsqueda
    const query = { activo: true };
    
    if (search) {
      query.$or = [
        { nombreApellido: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { telefono: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (ciudad) {
      query.ciudad = { $regex: ciudad, $options: 'i' };
    }
    
    if (provincia) {
      query.provincia = { $regex: provincia, $options: 'i' };
    }

    // Paginación
    const skip = (page - 1) * limit;
    
    const clients = await Client.find(query)
      .sort({ nombreApellido: 1 })
      .limit(parseInt(limit))
      .skip(skip)
      .populate('userId', 'nombreCompleto email tipoPermiso');

    const total = await Client.countDocuments(query);

    res.json({
      success: true,
      clients,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error obteniendo clientes:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/clients/:id - Obtener cliente por ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.json({
        success: true,
        client: {},
        message: 'Modo simplificado - MongoDB no disponible'
      });
    }

    const client = await Client.findById(req.params.id)
      .populate('userId', 'nombreCompleto email tipoPermiso');
    
    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Cliente no encontrado'
      });
    }

    // Obtener mascotas del cliente
    const pets = await Pet.find({ clienteId: req.params.id, activo: true });

    res.json({
      success: true,
      client,
      pets
    });

  } catch (error) {
    console.error('Error obteniendo cliente:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// POST /api/clients - Crear nuevo cliente
router.post('/', authenticateToken, clientValidation, async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.json({
        success: true,
        client: {},
        message: 'Modo simplificado - MongoDB no disponible'
      });
    }

    // Verificar errores de validación
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Errores de validación',
        errors: errors.array()
      });
    }

    // Verificar si ya existe un cliente con el mismo email
    const existingClient = await Client.findOne({ 
      email: req.body.email.toLowerCase(),
      activo: true 
    });
    
    if (existingClient) {
      return res.status(400).json({
        success: false,
        message: 'Ya existe un cliente con este email'
      });
    }

    const client = new Client({
      ...req.body,
      email: req.body.email.toLowerCase()
    });

    await client.save();

    res.status(201).json({
      success: true,
      message: 'Cliente creado exitosamente',
      client
    });

  } catch (error) {
    console.error('Error creando cliente:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// PUT /api/clients/:id - Actualizar cliente
router.put('/:id', authenticateToken, clientValidation, async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.json({
        success: true,
        client: {},
        message: 'Modo simplificado - MongoDB no disponible'
      });
    }

    // Verificar errores de validación
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Errores de validación',
        errors: errors.array()
      });
    }

    // Verificar si existe otro cliente con el mismo email
    const existingClient = await Client.findOne({ 
      email: req.body.email.toLowerCase(),
      _id: { $ne: req.params.id },
      activo: true 
    });
    
    if (existingClient) {
      return res.status(400).json({
        success: false,
        message: 'Ya existe otro cliente con este email'
      });
    }

    const client = await Client.findByIdAndUpdate(
      req.params.id,
      { 
        ...req.body,
        email: req.body.email.toLowerCase(),
        updatedAt: new Date()
      },
      { new: true }
    );

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Cliente no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Cliente actualizado exitosamente',
      client
    });

  } catch (error) {
    console.error('Error actualizando cliente:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// DELETE /api/clients/:id - Eliminar cliente (soft delete)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.json({
        success: true,
        message: 'Modo simplificado - MongoDB no disponible'
      });
    }

    const client = await Client.findById(req.params.id);
    
    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Cliente no encontrado'
      });
    }

    // Soft delete - marcar como inactivo
    client.activo = false;
    client.updatedAt = new Date();
    await client.save();

    // También desactivar las mascotas del cliente
    await Pet.updateMany(
      { clienteId: req.params.id },
      { activo: false, updatedAt: new Date() }
    );

    res.json({
      success: true,
      message: 'Cliente eliminado exitosamente'
    });

  } catch (error) {
    console.error('Error eliminando cliente:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/clients/:id/pets - Obtener mascotas de un cliente
router.get('/:id/pets', authenticateToken, async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.json({
        success: true,
        pets: [],
        message: 'Modo simplificado - MongoDB no disponible'
      });
    }

    const pets = await Pet.find({ 
      clienteId: req.params.id, 
      activo: true 
    }).sort({ nombreMascota: 1 });

    res.json({
      success: true,
      pets
    });

  } catch (error) {
    console.error('Error obteniendo mascotas del cliente:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

module.exports = router;
