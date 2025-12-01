const express = require('express');
const { body, validationResult } = require('express-validator');
const Appointment = require('../models/Appointment');
const { authenticateToken, requireAdmin } = require('./auth');

const router = express.Router();


// Validation rules for creating an appointment
const appointmentValidation = [
  body('datosCliente.nombreCompleto').notEmpty().withMessage('El nombre del propietario es requerido'),
  body('datosCliente.telefono').notEmpty().withMessage('El teléfono es requerido'),
  body('datosCliente.email').isEmail().withMessage('Email inválido'),
  body('datosMascota.nombre').notEmpty().withMessage('El nombre de la mascota es requerido'),
  body('datosMascota.especie').notEmpty().withMessage('La especie es requerida'),
  body('tipoConsulta').notEmpty().withMessage('El tipo de consulta es requerido'),
  body('motivoConsulta').notEmpty().withMessage('El motivo de la consulta es requerido')
];

// POST /api/appointments - Create a new appointment request
router.post('/', appointmentValidation, async (req, res) => {
  try {
    console.log('📅 Appointment request received:', JSON.stringify(req.body, null, 2));
    
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('❌ Validation errors:', errors.array());
      return res.status(400).json({
        message: 'Errores de validación',
        errors: errors.array()
      });
    }

    // Create new appointment
    const appointment = new Appointment({
      datosCliente: {
        nombreCompleto: req.body.datosCliente.nombreCompleto,
        telefono: req.body.datosCliente.telefono,
        email: req.body.datosCliente.email
      },
      datosMascota: {
        nombre: req.body.datosMascota.nombre,
        especie: req.body.datosMascota.especie,
        raza: req.body.datosMascota.raza || '',
        edad: req.body.datosMascota.edad || '',
        peso: req.body.datosMascota.peso || ''
      },
      tipoConsulta: req.body.tipoConsulta,
      motivoConsulta: req.body.motivoConsulta,
      fechaPreferida: req.body.fechaPreferida,
      horarioPreferido: req.body.horarioPreferido || 'Cualquier horario',
      urgencia: req.body.urgencia || 'Normal',
      observaciones: req.body.observaciones || '',
      veterinariaId: req.body.veterinariaId || null,
      veterinarioAsociadoId: req.body.veterinarioAsociadoId || null,
      tipoAtencion: req.body.tipoAtencion || 'veterinaria',
      estado: 'pendiente',
      fechaSolicitud: new Date()
    });
    
    await appointment.save();
    console.log('✅ Appointment created successfully:', appointment._id);

    res.status(201).json({
      message: 'Solicitud de turno enviada exitosamente',
      appointment: {
        id: appointment._id,
        estado: appointment.estado,
        fechaSolicitud: appointment.fechaSolicitud
      }
    });

  } catch (error) {
    console.error('❌ Error creating appointment:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// GET /api/appointments - Get appointments (with optional filtering)
router.get('/', async (req, res) => {
  try {
    const { estado, fecha, limit = 50, page = 1 } = req.query;
    
    // Build query
    const query = {};
    if (estado) query.estado = estado;
    if (fecha) {
      const startDate = new Date(fecha);
      const endDate = new Date(fecha);
      endDate.setDate(endDate.getDate() + 1);
      query.fechaSolicitud = { $gte: startDate, $lt: endDate };
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    const appointments = await Appointment.find(query)
      .sort({ fechaSolicitud: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Appointment.countDocuments(query);

    res.json(appointments);

  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// GET /api/appointments/:id - Get a specific appointment



// PUT /api/admin/appointments/:id/complete - Mark appointment as completed
router.put('/admin/:id/complete', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { notasInternas } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    
    if (!appointment) {
      return res.status(404).json({
        message: 'Turno no encontrado'
      });
    }

    if (appointment.estado !== 'confirmado') {
      return res.status(400).json({
        message: 'Solo se pueden completar turnos confirmados'
      });
    }

    appointment.estado = 'completado';
    if (notasInternas) appointment.notasInternas = notasInternas;
    await appointment.save();

    res.json({
      message: 'Turno marcado como completado',
      appointment: {
        id: appointment._id,
        estado: appointment.estado
      }
    });

  } catch (error) {
    console.error('Error completing appointment:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// PUT /api/admin/appointments/:id/cancel - Cancel an appointment
router.put('/admin/:id/cancel', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { motivo } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    
    if (!appointment) {
      return res.status(404).json({
        message: 'Turno no encontrado'
      });
    }

    if (appointment.estado === 'completado') {
      return res.status(400).json({
        message: 'No se pueden cancelar turnos completados'
      });
    }

    appointment.estado = 'cancelado';
    if (motivo) appointment.motivoCancelacion = motivo;
    await appointment.save();

    res.json({
      message: 'Turno cancelado exitosamente',
      appointment: {
        id: appointment._id,
        estado: appointment.estado
      }
    });

  } catch (error) {
    console.error('Error canceling appointment:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

module.exports = router;
