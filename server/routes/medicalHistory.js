const express = require('express');
const { body, validationResult } = require('express-validator');
const MedicalHistory = require('../models/MedicalHistory');
const { authenticateToken, requireAdmin } = require('./auth');

const router = express.Router();

// Validation rules
const medicalHistoryValidation = [
  body('mascotaNombre').notEmpty().withMessage('El nombre de la mascota es requerido'),
  body('propietarioNombre').notEmpty().withMessage('El nombre del propietario es requerido'),
  body('tipoConsulta').notEmpty().withMessage('El tipo de consulta es requerido'),
  body('diagnostico').notEmpty().withMessage('El diagnóstico es requerido')
];

// POST /api/medical-history - Create new medical history record
router.post('/', authenticateToken, requireAdmin, medicalHistoryValidation, async (req, res) => {
  try {
    console.log('📋 Medical history request received:', JSON.stringify(req.body, null, 2));
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Errores de validación',
        errors: errors.array()
      });
    }

    const medicalHistory = new MedicalHistory({
      // Datos de la mascota
      mascotaNombre: req.body.mascotaNombre,
      mascotaEspecie: req.body.mascotaEspecie,
      mascotaRaza: req.body.mascotaRaza || '',
      mascotaEdad: req.body.mascotaEdad || '',
      mascotaPeso: req.body.mascotaPeso || '',
      
      // Datos del propietario
      propietarioNombre: req.body.propietarioNombre,
      propietarioEmail: req.body.propietarioEmail || '',
      propietarioTelefono: req.body.propietarioTelefono || '',
      
      // Información de la consulta
      fechaConsulta: req.body.fechaConsulta || new Date(),
      tipoConsulta: req.body.tipoConsulta,
      motivoConsulta: req.body.motivoConsulta || '',
      
      // Examen clínico
      temperatura: req.body.temperatura || '',
      frecuenciaCardiaca: req.body.frecuenciaCardiaca || '',
      frecuenciaRespiratoria: req.body.frecuenciaRespiratoria || '',
      condicionCorporal: req.body.condicionCorporal || '',
      
      // Diagnóstico y tratamiento
      diagnostico: req.body.diagnostico,
      tratamiento: req.body.tratamiento || '',
      
      // Medicamentos
      medicamentos: req.body.medicamentos || [],
      
      // Observaciones
      observaciones: req.body.observaciones || '',
      proximaCita: req.body.proximaCita || null,
      
      // Veterinario
      veterinarioNombre: req.body.veterinarioNombre || req.user.nombre
    });

    await medicalHistory.save();
    console.log('✅ Medical history created successfully:', medicalHistory._id);

    res.status(201).json({
      message: 'Historia clínica creada exitosamente',
      medicalHistory: medicalHistory
    });

  } catch (error) {
    console.error('❌ Error creating medical history:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// GET /api/medical-history - Get all medical histories with search
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { search, limit = 50, page = 1 } = req.query;
    
    const query = {};
    
    // Búsqueda por nombre de mascota o propietario
    if (search && search.trim() !== '') {
      query.$or = [
        { mascotaNombre: { $regex: search, $options: 'i' } },
        { propietarioNombre: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;

    const histories = await MedicalHistory.find(query)
      .sort({ fechaConsulta: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await MedicalHistory.countDocuments(query);

    res.json({
      histories,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching medical histories:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// GET /api/medical-history/:id - Get specific medical history
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const history = await MedicalHistory.findById(req.params.id);
    
    if (!history) {
      return res.status(404).json({
        message: 'Historia clínica no encontrada'
      });
    }

    res.json(history);

  } catch (error) {
    console.error('Error fetching medical history:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// PUT /api/medical-history/:id - Update medical history
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const history = await MedicalHistory.findById(req.params.id);
    
    if (!history) {
      return res.status(404).json({
        message: 'Historia clínica no encontrada'
      });
    }

    // Update fields
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        history[key] = req.body[key];
      }
    });

    await history.save();

    res.json({
      message: 'Historia clínica actualizada exitosamente',
      history: history
    });

  } catch (error) {
    console.error('Error updating medical history:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// DELETE /api/medical-history/:id - Delete medical history
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const history = await MedicalHistory.findByIdAndDelete(req.params.id);
    
    if (!history) {
      return res.status(404).json({
        message: 'Historia clínica no encontrada'
      });
    }

    res.json({
      message: 'Historia clínica eliminada exitosamente'
    });

  } catch (error) {
    console.error('Error deleting medical history:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

module.exports = router;