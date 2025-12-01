const express = require('express');
const { body, validationResult } = require('express-validator');
const VeterinaryAssociate = require('../models/VeterinaryAssociate');
const User = require('../models/User');
const { authenticateToken, requireAdmin } = require('./auth');

const router = express.Router();

// Validaciones para veterinario asociado
const veterinaryAssociateValidation = [
  body('nombreApellido').notEmpty().withMessage('El nombre y apellido es requerido'),
  body('direccion').notEmpty().withMessage('La dirección es requerida'),
  body('ciudad').notEmpty().withMessage('La ciudad es requerida'),
  body('provincia').notEmpty().withMessage('La provincia es requerida'),
  body('telefono').notEmpty().withMessage('El teléfono es requerido'),
  body('codigoPostal').notEmpty().withMessage('El código postal es requerido'),
  body('horarioAtencion').notEmpty().withMessage('El horario de atención es requerido')
];

// GET /api/veterinary-associates - Obtener todos los veterinarios asociados
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { search, ciudad, provincia, atencionDomiciliaria, envioADomicilio, page = 1, limit = 20 } = req.query;
    
    // Construir query de búsqueda
    const query = { activo: true };
    
    if (search) {
      query.$or = [
        { nombreApellido: { $regex: search, $options: 'i' } },
        { ciudad: { $regex: search, $options: 'i' } },
        { provincia: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (ciudad) {
      query.ciudad = { $regex: ciudad, $options: 'i' };
    }
    
    if (provincia) {
      query.provincia = { $regex: provincia, $options: 'i' };
    }
    
    if (atencionDomiciliaria !== undefined) {
      query.atencionDomiciliaria = atencionDomiciliaria === 'true';
    }
    
    if (envioADomicilio !== undefined) {
      query.envioADomicilio = envioADomicilio === 'true';
    }

    // Paginación
    const skip = (page - 1) * limit;
    
    const veterinaryAssociates = await VeterinaryAssociate.find(query)
      .sort({ nombreApellido: 1 })
      .limit(parseInt(limit))
      .skip(skip)
      .populate('userId', 'nombreCompleto email activo');

    const total = await VeterinaryAssociate.countDocuments(query);

    res.json({
      success: true,
      veterinaryAssociates,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error obteniendo veterinarios asociados:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/veterinary-associates/:id - Obtener veterinario asociado por ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const veterinaryAssociate = await VeterinaryAssociate.findById(req.params.id)
      .populate('userId', 'nombreCompleto email telefono activo');
    
    if (!veterinaryAssociate || !veterinaryAssociate.activo) {
      return res.status(404).json({
        success: false,
        message: 'Veterinario asociado no encontrado'
      });
    }

    res.json({
      success: true,
      veterinaryAssociate
    });

  } catch (error) {
    console.error('Error obteniendo veterinario asociado:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// POST /api/veterinary-associates - Crear nuevo veterinario asociado
router.post('/', authenticateToken, requireAdmin, veterinaryAssociateValidation, async (req, res) => {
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

    // Si se proporciona userId, verificar que el usuario existe y es veterinario
    if (req.body.userId) {
      const user = await User.findById(req.body.userId);
      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'Usuario no encontrado'
        });
      }
      
      if (user.tipoPermiso !== 'Veterinario Asociado') {
        return res.status(400).json({
          success: false,
          message: 'El usuario debe tener permisos de Veterinario Asociado'
        });
      }
    }

    const veterinaryAssociate = new VeterinaryAssociate(req.body);
    await veterinaryAssociate.save();

    // Poblar la información del usuario si existe
    if (veterinaryAssociate.userId) {
      await veterinaryAssociate.populate('userId', 'nombreCompleto email telefono');
    }

    res.status(201).json({
      success: true,
      message: 'Veterinario asociado creado exitosamente',
      veterinaryAssociate
    });

  } catch (error) {
    console.error('Error creando veterinario asociado:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// PUT /api/veterinary-associates/:id - Actualizar veterinario asociado
router.put('/:id', authenticateToken, requireAdmin, veterinaryAssociateValidation, async (req, res) => {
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

    // Si se proporciona userId, verificar que el usuario existe y es veterinario
    if (req.body.userId) {
      const user = await User.findById(req.body.userId);
      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'Usuario no encontrado'
        });
      }
      
      if (user.tipoPermiso !== 'Veterinario Asociado') {
        return res.status(400).json({
          success: false,
          message: 'El usuario debe tener permisos de Veterinario Asociado'
        });
      }
    }

    const veterinaryAssociate = await VeterinaryAssociate.findByIdAndUpdate(
      req.params.id,
      { 
        ...req.body,
        updatedAt: new Date()
      },
      { new: true }
    ).populate('userId', 'nombreCompleto email telefono');

    if (!veterinaryAssociate) {
      return res.status(404).json({
        success: false,
        message: 'Veterinario asociado no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Veterinario asociado actualizado exitosamente',
      veterinaryAssociate
    });

  } catch (error) {
    console.error('Error actualizando veterinario asociado:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// DELETE /api/veterinary-associates/:id - Eliminar veterinario asociado (soft delete)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const veterinaryAssociate = await VeterinaryAssociate.findById(req.params.id);
    
    if (!veterinaryAssociate) {
      return res.status(404).json({
        success: false,
        message: 'Veterinario asociado no encontrado'
      });
    }

    // Soft delete - marcar como inactivo
    veterinaryAssociate.activo = false;
    veterinaryAssociate.updatedAt = new Date();
    await veterinaryAssociate.save();

    res.json({
      success: true,
      message: 'Veterinario asociado eliminado exitosamente'
    });

  } catch (error) {
    console.error('Error eliminando veterinario asociado:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/veterinary-associates/by-city/:ciudad - Obtener veterinarios por ciudad
router.get('/by-city/:ciudad', async (req, res) => {
  try {
    const veterinaryAssociates = await VeterinaryAssociate.find({
      ciudad: { $regex: req.params.ciudad, $options: 'i' },
      activo: true
    }).sort({ nombreApellido: 1 });

    res.json({
      success: true,
      veterinaryAssociates
    });

  } catch (error) {
    console.error('Error obteniendo veterinarios por ciudad:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/veterinary-associates/available-slots/:id - Obtener horarios disponibles
router.get('/available-slots/:id', async (req, res) => {
  try {
    const { fecha } = req.query;
    
    const veterinaryAssociate = await VeterinaryAssociate.findById(req.params.id);
    
    if (!veterinaryAssociate || !veterinaryAssociate.activo) {
      return res.status(404).json({
        success: false,
        message: 'Veterinario asociado no encontrado'
      });
    }

    // Aquí se implementaría la lógica para obtener horarios disponibles
    // basándose en el horarioAtencion y las citas ya programadas
    
    // Por ahora, devolvemos horarios de ejemplo
    const horarios = [
      '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
      '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
      '17:00', '17:30', '18:00'
    ];

    res.json({
      success: true,
      veterinaryAssociate: {
        id: veterinaryAssociate._id,
        nombreApellido: veterinaryAssociate.nombreApellido,
        horarioAtencion: veterinaryAssociate.horarioAtencion,
        atencionDomiciliaria: veterinaryAssociate.atencionDomiciliaria
      },
      horariosDisponibles: horarios
    });

  } catch (error) {
    console.error('Error obteniendo horarios disponibles:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

module.exports = router;
