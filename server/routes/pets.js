const express = require('express');
const { body, validationResult } = require('express-validator');
const Pet = require('../models/Pet');
const Client = require('../models/Client');
const { authenticateToken, requireAdmin } = require('./auth');

const router = express.Router();

// Validaciones para mascota
const petValidation = [
  body('nombreMascota').notEmpty().withMessage('El nombre de la mascota es requerido'),
  body('nombreCliente').notEmpty().withMessage('El nombre del cliente es requerido'),
  body('clienteId').isMongoId().withMessage('ID de cliente inválido'),
  body('especie').isIn(['Perro', 'Gato', 'Otro']).withMessage('Especie inválida'),
  body('raza').notEmpty().withMessage('La raza es requerida'),
  body('edad').notEmpty().withMessage('La edad es requerida'),
  body('peso').isFloat({ min: 0.1 }).withMessage('El peso debe ser mayor a 0'),
  body('tamano').isIn(['Pequeño', 'Mediano', 'Grande', 'Gigante']).withMessage('Tamaño inválido'),
  body('condicionFisica').isIn(['Excelente', 'Buena', 'Regular', 'Necesita atención especial', 'En tratamiento veterinario']).withMessage('Condición física inválida'),
  body('condicionCorporal').isIn(['Anoréxico', 'Delgado', 'Óptimo', 'Sobrepeso', 'Obeso']).withMessage('Condición corporal inválida')
];

// GET /api/pets - Obtener todas las mascotas (con filtros opcionales)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { search, especie, clienteId, condicionFisica, page = 1, limit = 20 } = req.query;
    
    // Construir query de búsqueda
    const query = { activo: true };
    
    if (search) {
      query.$or = [
        { nombreMascota: { $regex: search, $options: 'i' } },
        { nombreCliente: { $regex: search, $options: 'i' } },
        { raza: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (especie) {
      query.especie = especie;
    }
    
    if (clienteId) {
      query.clienteId = clienteId;
    }
    
    if (condicionFisica) {
      query.condicionFisica = condicionFisica;
    }

    // Paginación
    const skip = (page - 1) * limit;
    
    const pets = await Pet.find(query)
      .sort({ nombreMascota: 1 })
      .limit(parseInt(limit))
      .skip(skip)
      .populate('clienteId', 'nombreApellido telefono email ciudad');

    const total = await Pet.countDocuments(query);

    res.json({
      success: true,
      pets,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error obteniendo mascotas:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/pets/:id - Obtener mascota por ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id)
      .populate('clienteId', 'nombreApellido telefono email direccion ciudad provincia');
    
    if (!pet) {
      return res.status(404).json({
        success: false,
        message: 'Mascota no encontrada'
      });
    }

    // Calcular peso por vianda sugerida
    const calculoPeso = pet.calcularPesoPorVianda();

    res.json({
      success: true,
      pet,
      calculoPeso
    });

  } catch (error) {
    console.error('Error obteniendo mascota:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// POST /api/pets - Crear nueva mascota
router.post('/', authenticateToken, requireAdmin, petValidation, async (req, res) => {
  try {
    // Verificar errores de validación
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Errores de validación',
        errors: errors.array()
      });
    }

    // Verificar que el cliente existe
    const client = await Client.findById(req.body.clienteId);
    if (!client) {
      return res.status(400).json({
        success: false,
        message: 'Cliente no encontrado'
      });
    }

    const pet = new Pet(req.body);
    await pet.save();

    // Poblar la información del cliente
    await pet.populate('clienteId', 'nombreApellido telefono email ciudad');

    res.status(201).json({
      success: true,
      message: 'Mascota creada exitosamente',
      pet
    });

  } catch (error) {
    console.error('Error creando mascota:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// PUT /api/pets/:id - Actualizar mascota
router.put('/:id', authenticateToken, requireAdmin, petValidation, async (req, res) => {
  try {
    // Verificar errores de validación
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Errores de validación',
        errors: errors.array()
      });
    }

    // Verificar que el cliente existe
    const client = await Client.findById(req.body.clienteId);
    if (!client) {
      return res.status(400).json({
        success: false,
        message: 'Cliente no encontrado'
      });
    }

    const pet = await Pet.findByIdAndUpdate(
      req.params.id,
      { 
        ...req.body,
        updatedAt: new Date()
      },
      { new: true }
    ).populate('clienteId', 'nombreApellido telefono email ciudad');

    if (!pet) {
      return res.status(404).json({
        success: false,
        message: 'Mascota no encontrada'
      });
    }

    res.json({
      success: true,
      message: 'Mascota actualizada exitosamente',
      pet
    });

  } catch (error) {
    console.error('Error actualizando mascota:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// DELETE /api/pets/:id - Eliminar mascota (soft delete)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    
    if (!pet) {
      return res.status(404).json({
        success: false,
        message: 'Mascota no encontrada'
      });
    }

    // Soft delete - marcar como inactivo
    pet.activo = false;
    pet.updatedAt = new Date();
    await pet.save();

    res.json({
      success: true,
      message: 'Mascota eliminada exitosamente'
    });

  } catch (error) {
    console.error('Error eliminando mascota:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/pets/:id/calculate-food - Calcular peso por vianda para una mascota
router.get('/:id/calculate-food', authenticateToken, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    
    if (!pet) {
      return res.status(404).json({
        success: false,
        message: 'Mascota no encontrada'
      });
    }

    const calculoPeso = pet.calcularPesoPorVianda();

    res.json({
      success: true,
      mascota: {
        nombre: pet.nombreMascota,
        peso: pet.peso,
        edad: pet.edad,
        condicionCorporal: pet.condicionCorporal
      },
      calculo: calculoPeso
    });

  } catch (error) {
    console.error('Error calculando peso por vianda:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/pets/by-client/:clientId - Obtener mascotas de un cliente específico
router.get('/by-client/:clientId', authenticateToken, async (req, res) => {
  try {
    const pets = await Pet.find({ 
      clienteId: req.params.clientId, 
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
