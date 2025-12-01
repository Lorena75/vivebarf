const express = require('express');
const { body, validationResult } = require('express-validator');
const Product = require('../models/Product');
const { authenticateToken, requireAdmin } = require('./auth');

const router = express.Router();

// Validaciones para producto
const productValidation = [
  body('descripcion').notEmpty().withMessage('La descripción es requerida'),
  body('precio').isFloat({ min: 0 }).withMessage('El precio debe ser mayor o igual a 0'),
  body('laboratorio').notEmpty().withMessage('El laboratorio es requerido')
];

// GET /api/products - Obtener todos los productos (con filtros opcionales)
router.get('/', async (req, res) => {
  try {
    const { search, laboratorio, page = 1, limit = 20 } = req.query;
    
    // Construir query de búsqueda
    const query = { activo: true };
    
    if (search) {
      query.$or = [
        { descripcion: { $regex: search, $options: 'i' } },
        { codigo: { $regex: search, $options: 'i' } },
        { laboratorio: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (laboratorio) {
      query.laboratorio = { $regex: laboratorio, $options: 'i' };
    }

    // Paginación
    const skip = (page - 1) * limit;
    
    const products = await Product.find(query)
      .sort({ descripcion: 1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Product.countDocuments(query);

    res.json({
      success: true,
      products,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error obteniendo productos:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/products/:id - Obtener producto por ID
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product || !product.activo) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    res.json({
      success: true,
      product
    });

  } catch (error) {
    console.error('Error obteniendo producto:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/products/by-code/:codigo - Obtener producto por código
router.get('/by-code/:codigo', async (req, res) => {
  try {
    const product = await Product.findOne({ 
      codigo: req.params.codigo,
      activo: true 
    });
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    res.json({
      success: true,
      product
    });

  } catch (error) {
    console.error('Error obteniendo producto por código:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// POST /api/products - Crear nuevo producto
router.post('/', authenticateToken, requireAdmin, productValidation, async (req, res) => {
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

    const product = new Product(req.body);
    await product.save();

    res.status(201).json({
      success: true,
      message: 'Producto creado exitosamente',
      product
    });

  } catch (error) {
    console.error('Error creando producto:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// PUT /api/products/:id - Actualizar producto
router.put('/:id', authenticateToken, requireAdmin, productValidation, async (req, res) => {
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

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { 
        ...req.body,
        updatedAt: new Date()
      },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Producto actualizado exitosamente',
      product
    });

  } catch (error) {
    console.error('Error actualizando producto:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// DELETE /api/products/:id - Eliminar producto (soft delete)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    // Soft delete - marcar como inactivo
    product.activo = false;
    product.updatedAt = new Date();
    await product.save();

    res.json({
      success: true,
      message: 'Producto eliminado exitosamente'
    });

  } catch (error) {
    console.error('Error eliminando producto:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/products/laboratorios/list - Obtener lista de laboratorios únicos
router.get('/laboratorios/list', async (req, res) => {
  try {
    const laboratorios = await Product.distinct('laboratorio', { activo: true });
    
    res.json({
      success: true,
      laboratorios: laboratorios.sort()
    });

  } catch (error) {
    console.error('Error obteniendo laboratorios:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

module.exports = router;
