const express = require('express');
const Veterinaria = require('../models/Veterinaria');

const router = express.Router();

// Simple middleware placeholders for when auth is not available
const authenticateToken = (req, res, next) => {
  // Skip authentication for now
  next();
};

const requireAdmin = (req, res, next) => {
  // Skip admin check for now
  next();
};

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

// GET /api/veterinarias/:id - Get specific veterinary clinic
router.get('/:id', async (req, res) => {
  try {
    const veterinaria = await Veterinaria.findById(req.params.id);
    
    if (!veterinaria) {
      return res.status(404).json({
        message: 'Veterinaria no encontrada'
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

// POST /api/veterinarias - Create new veterinary clinic (admin only)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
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

// PUT /api/veterinarias/:id - Update veterinary clinic (admin only)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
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

// DELETE /api/veterinarias/:id - Deactivate veterinary clinic (admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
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
      message: 'Veterinaria desactivada exitosamente',
      veterinaria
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
