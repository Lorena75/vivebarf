const express = require('express');
const Order = require('../models/Order');
const Appointment = require('../models/Appointment');
const Client = require('../models/Client');
const Pet = require('../models/Pet');
const Veterinaria = require('../models/Veterinaria');
const VeterinaryAssociate = require('../models/VeterinaryAssociate');
const MedicalHistory = require('../models/MedicalHistory');
const { authenticateToken, requireVetOrAdmin } = require('./auth');

const router = express.Router();

// GET /api/statistics/orders - Estadísticas de pedidos
router.get('/orders', authenticateToken, requireVetOrAdmin, async (req, res) => {
  try {
    const { 
      fechaDesde, 
      fechaHasta, 
      veterinariaId, 
      veterinarioId, 
      ciudad, 
      clienteId, 
      mascotaId 
    } = req.query;

    // Construir filtros de fecha
    const dateFilter = {};
    if (fechaDesde) {
      dateFilter.$gte = new Date(fechaDesde);
    }
    if (fechaHasta) {
      dateFilter.$lte = new Date(fechaHasta);
    }

    // Pipeline de agregación base
    const pipeline = [];

    // Filtro por fechas
    if (Object.keys(dateFilter).length > 0) {
      pipeline.push({
        $match: { createdAt: dateFilter }
      });
    }

    // Filtros adicionales
    const matchFilters = {};
    if (ciudad) matchFilters.ciudad = ciudad;
    if (clienteId) matchFilters.clienteId = clienteId;
    if (mascotaId) matchFilters.mascotaId = mascotaId;

    if (Object.keys(matchFilters).length > 0) {
      pipeline.push({ $match: matchFilters });
    }

    // Estadísticas generales de pedidos
    const generalStats = await Order.aggregate([
      ...pipeline,
      {
        $group: {
          _id: null,
          totalPedidos: { $sum: 1 },
          totalViandas: { $sum: '$cantidadViandas' },
          totalIngresos: { $sum: '$precioTotal' },
          promedioViandas: { $avg: '$cantidadViandas' },
          promedioPrecio: { $avg: '$precioTotal' }
        }
      }
    ]);

    // Estadísticas por especie
    const speciesStats = await Order.aggregate([
      ...pipeline,
      {
        $group: {
          _id: '$especie',
          cantidad: { $sum: 1 },
          totalViandas: { $sum: '$cantidadViandas' },
          totalIngresos: { $sum: '$precioTotal' }
        }
      },
      { $sort: { cantidad: -1 } }
    ]);

    // Estadísticas por ciudad
    const cityStats = await Order.aggregate([
      ...pipeline,
      {
        $group: {
          _id: '$ciudad',
          cantidad: { $sum: 1 },
          totalViandas: { $sum: '$cantidadViandas' },
          totalIngresos: { $sum: '$precioTotal' }
        }
      },
      { $sort: { cantidad: -1 } }
    ]);

    // Estadísticas por mes (últimos 12 meses)
    const monthlyStats = await Order.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(new Date().setMonth(new Date().getMonth() - 12))
          }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          cantidad: { $sum: 1 },
          totalViandas: { $sum: '$cantidadViandas' },
          totalIngresos: { $sum: '$precioTotal' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Estadísticas por condición corporal
    const conditionStats = await Order.aggregate([
      ...pipeline,
      {
        $match: { condicionCorporal: { $exists: true, $ne: null } }
      },
      {
        $group: {
          _id: '$condicionCorporal',
          cantidad: { $sum: 1 },
          totalViandas: { $sum: '$cantidadViandas' },
          promedioViandas: { $avg: '$cantidadViandas' }
        }
      },
      { $sort: { cantidad: -1 } }
    ]);

    res.json({
      success: true,
      estadisticas: {
        general: generalStats[0] || {
          totalPedidos: 0,
          totalViandas: 0,
          totalIngresos: 0,
          promedioViandas: 0,
          promedioPrecio: 0
        },
        porEspecie: speciesStats,
        porCiudad: cityStats,
        porMes: monthlyStats,
        porCondicionCorporal: conditionStats
      }
    });

  } catch (error) {
    console.error('Error obteniendo estadísticas de pedidos:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/statistics/appointments - Estadísticas de turnos
router.get('/appointments', authenticateToken, requireVetOrAdmin, async (req, res) => {
  try {
    const { 
      fechaDesde, 
      fechaHasta, 
      veterinariaId, 
      veterinarioId, 
      ciudad, 
      status 
    } = req.query;

    // Construir filtros
    const matchFilters = {};
    
    if (fechaDesde || fechaHasta) {
      matchFilters.fechaSolicitada = {};
      if (fechaDesde) matchFilters.fechaSolicitada.$gte = new Date(fechaDesde);
      if (fechaHasta) matchFilters.fechaSolicitada.$lte = new Date(fechaHasta);
    }

    if (veterinariaId) matchFilters.veterinariaId = veterinariaId;
    if (veterinarioId) matchFilters.veterinarioId = veterinarioId;
    if (ciudad) matchFilters.ciudad = ciudad;
    if (status) matchFilters.status = status;

    // Pipeline base
    const pipeline = Object.keys(matchFilters).length > 0 ? [{ $match: matchFilters }] : [];

    // Estadísticas generales de turnos
    const generalStats = await Appointment.aggregate([
      ...pipeline,
      {
        $group: {
          _id: null,
          totalTurnos: { $sum: 1 },
          turnosPendientes: {
            $sum: { $cond: [{ $eq: ['$status', 'Pendiente'] }, 1, 0] }
          },
          turnosConfirmados: {
            $sum: { $cond: [{ $eq: ['$status', 'Confirmado'] }, 1, 0] }
          },
          turnosRechazados: {
            $sum: { $cond: [{ $eq: ['$status', 'Rechazado'] }, 1, 0] }
          },
          turnosCompletados: {
            $sum: { $cond: [{ $eq: ['$status', 'Completado'] }, 1, 0] }
          }
        }
      }
    ]);

    // Estadísticas por veterinaria
    const veterinariaStats = await Appointment.aggregate([
      ...pipeline,
      {
        $group: {
          _id: '$veterinariaId',
          veterinariaNombre: { $first: '$veterinariaNombre' },
          totalTurnos: { $sum: 1 },
          turnosConfirmados: {
            $sum: { $cond: [{ $eq: ['$status', 'Confirmado'] }, 1, 0] }
          }
        }
      },
      { $sort: { totalTurnos: -1 } }
    ]);

    // Estadísticas por tipo de atención
    const tipoAtencionStats = await Appointment.aggregate([
      ...pipeline,
      {
        $group: {
          _id: '$tipoAtencion',
          cantidad: { $sum: 1 }
        }
      },
      { $sort: { cantidad: -1 } }
    ]);

    // Estadísticas por especie
    const especieStats = await Appointment.aggregate([
      ...pipeline,
      {
        $group: {
          _id: '$especie',
          cantidad: { $sum: 1 }
        }
      },
      { $sort: { cantidad: -1 } }
    ]);

    res.json({
      success: true,
      estadisticas: {
        general: generalStats[0] || {
          totalTurnos: 0,
          turnosPendientes: 0,
          turnosConfirmados: 0,
          turnosRechazados: 0,
          turnosCompletados: 0
        },
        porVeterinaria: veterinariaStats,
        porTipoAtencion: tipoAtencionStats,
        porEspecie: especieStats
      }
    });

  } catch (error) {
    console.error('Error obteniendo estadísticas de turnos:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/statistics/clients - Estadísticas de clientes
router.get('/clients', authenticateToken, requireVetOrAdmin, async (req, res) => {
  try {
    const { ciudad, provincia, fechaDesde, fechaHasta } = req.query;

    // Construir filtros
    const matchFilters = {};
    if (ciudad) matchFilters.ciudad = ciudad;
    if (provincia) matchFilters.provincia = provincia;
    
    if (fechaDesde || fechaHasta) {
      matchFilters.createdAt = {};
      if (fechaDesde) matchFilters.createdAt.$gte = new Date(fechaDesde);
      if (fechaHasta) matchFilters.createdAt.$lte = new Date(fechaHasta);
    }

    const pipeline = Object.keys(matchFilters).length > 0 ? [{ $match: matchFilters }] : [];

    // Estadísticas generales de clientes
    const generalStats = await Client.aggregate([
      ...pipeline,
      {
        $group: {
          _id: null,
          totalClientes: { $sum: 1 },
          clientesActivos: {
            $sum: { $cond: [{ $eq: ['$activo', true] }, 1, 0] }
          }
        }
      }
    ]);

    // Estadísticas por ciudad
    const cityStats = await Client.aggregate([
      ...pipeline,
      {
        $group: {
          _id: '$ciudad',
          cantidad: { $sum: 1 }
        }
      },
      { $sort: { cantidad: -1 } }
    ]);

    // Estadísticas por provincia
    const provinceStats = await Client.aggregate([
      ...pipeline,
      {
        $group: {
          _id: '$provincia',
          cantidad: { $sum: 1 }
        }
      },
      { $sort: { cantidad: -1 } }
    ]);

    res.json({
      success: true,
      estadisticas: {
        general: generalStats[0] || {
          totalClientes: 0,
          clientesActivos: 0
        },
        porCiudad: cityStats,
        porProvincia: provinceStats
      }
    });

  } catch (error) {
    console.error('Error obteniendo estadísticas de clientes:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/statistics/pets - Estadísticas de mascotas
router.get('/pets', authenticateToken, requireVetOrAdmin, async (req, res) => {
  try {
    const { especie, raza, condicionCorporal, ciudad } = req.query;

    // Construir filtros
    const matchFilters = {};
    if (especie) matchFilters.especie = especie;
    if (raza) matchFilters.raza = raza;
    if (condicionCorporal) matchFilters.condicionCorporal = condicionCorporal;

    let pipeline = Object.keys(matchFilters).length > 0 ? [{ $match: matchFilters }] : [];

    // Si se filtra por ciudad, necesitamos hacer lookup con clientes
    if (ciudad) {
      pipeline = [
        {
          $lookup: {
            from: 'clients',
            localField: 'clienteId',
            foreignField: '_id',
            as: 'cliente'
          }
        },
        {
          $match: {
            'cliente.ciudad': ciudad,
            ...matchFilters
          }
        }
      ];
    }

    // Estadísticas generales de mascotas
    const generalStats = await Pet.aggregate([
      ...pipeline,
      {
        $group: {
          _id: null,
          totalMascotas: { $sum: 1 },
          pesoPromedio: { $avg: '$peso' },
          edadPromedio: { $avg: '$edad' }
        }
      }
    ]);

    // Estadísticas por especie
    const especieStats = await Pet.aggregate([
      ...pipeline,
      {
        $group: {
          _id: '$especie',
          cantidad: { $sum: 1 },
          pesoPromedio: { $avg: '$peso' }
        }
      },
      { $sort: { cantidad: -1 } }
    ]);

    // Estadísticas por condición corporal
    const condicionStats = await Pet.aggregate([
      ...pipeline,
      {
        $match: { condicionCorporal: { $exists: true, $ne: null } }
      },
      {
        $group: {
          _id: '$condicionCorporal',
          cantidad: { $sum: 1 },
          pesoPromedio: { $avg: '$peso' }
        }
      },
      { $sort: { cantidad: -1 } }
    ]);

    // Estadísticas por rango de edad
    const edadStats = await Pet.aggregate([
      ...pipeline,
      {
        $bucket: {
          groupBy: '$edad',
          boundaries: [0, 1, 3, 7, 12, 100],
          default: 'Sin especificar',
          output: {
            cantidad: { $sum: 1 },
            pesoPromedio: { $avg: '$peso' }
          }
        }
      }
    ]);

    res.json({
      success: true,
      estadisticas: {
        general: generalStats[0] || {
          totalMascotas: 0,
          pesoPromedio: 0,
          edadPromedio: 0
        },
        porEspecie: especieStats,
        porCondicionCorporal: condicionStats,
        porRangoEdad: edadStats
      }
    });

  } catch (error) {
    console.error('Error obteniendo estadísticas de mascotas:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/statistics/dashboard - Dashboard con estadísticas generales
router.get('/dashboard', authenticateToken, requireVetOrAdmin, async (req, res) => {
  try {
    // Obtener estadísticas rápidas para el dashboard
    const [
      totalOrders,
      totalAppointments,
      totalClients,
      totalPets,
      recentOrders,
      pendingAppointments
    ] = await Promise.all([
      Order.countDocuments(),
      Appointment.countDocuments(),
      Client.countDocuments({ activo: true }),
      Pet.countDocuments(),
      Order.find().sort({ createdAt: -1 }).limit(5).select('nombreMascota cantidadViandas precioTotal createdAt'),
      Appointment.find({ status: 'Pendiente' }).sort({ fechaSolicitada: 1 }).limit(5)
        .select('nombrePropietario nombreMascota fechaSolicitada horaSolicitada')
    ]);

    // Estadísticas del último mes
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);

    const [monthlyOrders, monthlyAppointments] = await Promise.all([
      Order.countDocuments({ createdAt: { $gte: lastMonth } }),
      Appointment.countDocuments({ createdAt: { $gte: lastMonth } })
    ]);

    res.json({
      success: true,
      dashboard: {
        totales: {
          pedidos: totalOrders,
          turnos: totalAppointments,
          clientes: totalClients,
          mascotas: totalPets
        },
        ultimoMes: {
          pedidos: monthlyOrders,
          turnos: monthlyAppointments
        },
        pedidosRecientes: recentOrders,
        turnosPendientes: pendingAppointments
      }
    });

  } catch (error) {
    console.error('Error obteniendo dashboard:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

module.exports = router;
