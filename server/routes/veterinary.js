const express = require('express');
const { body, validationResult } = require('express-validator');
const Veterinaria = require('../models/Veterinaria');

const router = express.Router();

// GET /api/veterinarias - Get all active veterinary clinics
router.get('/', async (req, res) => {
  try {
    const veterinarias = await Veterinaria.find({ activa: true })
      .sort({ nombre: 1 });

    res.json(veterinarias);

  } catch (error) {
    console.error('Error fetching veterinarias:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// GET /api/veterinarias/:id - Get a specific veterinary clinic
router.get('/:id', async (req, res) => {
  try {
    const veterinaria = await Veterinaria.findById(req.params.id);
    
    if (!veterinaria) {
      return res.status(404).json({
        message: 'Veterinaria no encontrada'
      });
    }

    if (!veterinaria.activa) {
      return res.status(404).json({
        message: 'Veterinaria no disponible'
      });
    }

    res.json(veterinaria);

  } catch (error) {
    console.error('Error fetching veterinaria:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// POST /api/veterinarias - Create a new veterinary clinic (admin only)
const veterinariaValidation = [
  body('nombre').notEmpty().withMessage('El nombre es requerido'),
  body('direccion').notEmpty().withMessage('La dirección es requerida'),
  body('telefono').notEmpty().withMessage('El teléfono es requerido'),
  body('email').isEmail().withMessage('Email inválido')
];

router.post('/', veterinariaValidation, async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Errores de validación',
        errors: errors.array()
      });
    }

    // Create new veterinaria
    const veterinaria = new Veterinaria(req.body);
    await veterinaria.save();

    res.status(201).json({
      message: 'Veterinaria creada exitosamente',
      veterinaria
    });

  } catch (error) {
    console.error('Error creating veterinaria:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// PUT /api/veterinarias/:id - Update a veterinary clinic (admin only)
router.put('/:id', veterinariaValidation, async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Errores de validación',
        errors: errors.array()
      });
    }

    const veterinaria = await Veterinaria.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!veterinaria) {
      return res.status(404).json({
        message: 'Veterinaria no encontrada'
      });
    }

    res.json({
      message: 'Veterinaria actualizada exitosamente',
      veterinaria
    });

  } catch (error) {
    console.error('Error updating veterinaria:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// DELETE /api/veterinarias/:id - Deactivate a veterinary clinic (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const veterinaria = await Veterinaria.findByIdAndUpdate(
      req.params.id,
      { activa: false },
      { new: true }
    );

    if (!veterinaria) {
      return res.status(404).json({
        message: 'Veterinaria no encontrada'
      });
    }

    res.json({
      message: 'Veterinaria desactivada exitosamente'
    });

  } catch (error) {
    console.error('Error deactivating veterinaria:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

module.exports = router;
