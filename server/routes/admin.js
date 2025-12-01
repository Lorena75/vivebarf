const express = require('express');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Product = require('../models/Product');
const MedicalHistory = require('../models/MedicalHistory');
const { sendDeliveryConfirmation, scheduleDepletionReminder, processDepletionReminders } = require('../services/notificationService');
const { authenticateToken, requireAdmin } = require('./auth');

// Check if MongoDB is connected
const isMongoConnected = () => {
  return mongoose.connection.readyState === 1;
};

const router = express.Router();

// Fallback storage (importar si existe, sino array vacío)
let fallbackOrders = [];
try {
  const ordersModule = require('./orders');
  fallbackOrders = ordersModule.fallbackOrders || [];
} catch (e) {
  // Si no existe el módulo o no exporta fallbackOrders, usar array vacío
  console.log('⚠️ No fallback orders available');
}

// GET /api/admin/orders - Get all orders for admin panel
router.get('/orders', authenticateToken, async (req, res) => {
  try {
    const { status, limit = 100, page = 1 } = req.query;
    
    // Build query
    const query = {};
    if (status && status !== 'all') query.estado = status;

    // Calculate pagination
    const skip = (page - 1) * limit;

    let orders = [];
    let total = 0;
    let counts = {
      total: 0,
      pendiente: 0,
      confirmado: 0,
      entregado: 0
    };

    if (isMongoConnected()) {
      try {
        orders = await Order.find(query)
          .sort({ createdAt: -1 })
          .limit(parseInt(limit))
          .skip(skip);

        total = await Order.countDocuments(query);

        // Get status counts for dashboard
        const statusCounts = await Order.aggregate([
          {
            $group: {
              _id: '$estado',
              count: { $sum: 1 }
            }
          }
        ]);

        counts.total = total;
        statusCounts.forEach(item => {
          counts[item._id] = item.count;
        });

        console.log(`✅ Found ${orders.length} orders in MongoDB`);
      } catch (mongoError) {
        console.error('❌ MongoDB query failed:', mongoError);
        console.log('📝 Using fallback storage');
        // Si falla MongoDB, usar fallback
        orders = fallbackOrders || [];
        total = orders.length;
      }
    } else {
      // Si no está conectado a MongoDB, usar fallback
      console.log('📝 Using fallback storage (no MongoDB connection)');
      orders = fallbackOrders || [];
      total = orders.length;
      
      // Count by status
      orders.forEach(order => {
        if (order.estado) {
          counts[order.estado] = (counts[order.estado] || 0) + 1;
        }
      });
      counts.total = total;
    }

    res.json({
      orders,
      counts,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('❌ Error fetching admin orders:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// PUT /api/admin/orders/:id/confirm - Confirm order delivery
router.put('/orders/:id/confirm', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({
        message: 'Pedido no encontrado'
      });
    }

    if (order.estado !== 'pendiente') {
      return res.status(400).json({
        message: 'Solo se pueden confirmar pedidos pendientes'
      });
    }

    // Update order status
    order.estado = 'confirmado';
    order.fechaConfirmacion = new Date();
    
    // Calculate depletion date
    order.calculateDepletionDate();
    
    await order.save();

    // Send confirmation notifications
    try {
      await sendDeliveryConfirmation(order);
      
      // Schedule reminder for one day before depletion
      if (order.fechaEstimadaFinalizacion) {
        await scheduleDepletionReminder(order);
      }
    } catch (notificationError) {
      console.error('Error sending confirmation notifications:', notificationError);
      // Don't fail the confirmation if notifications fail
    }

    res.json({
      message: 'Pedido confirmado exitosamente',
      order: {
        id: order._id,
        estado: order.estado,
        fechaConfirmacion: order.fechaConfirmacion,
        fechaEstimadaFinalizacion: order.fechaEstimadaFinalizacion,
        diasDuracion: order.diasDuracion
      }
    });

  } catch (error) {
    console.error('Error confirming order:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// PUT /api/admin/orders/:id/deliver - Mark order as delivered
router.put('/orders/:id/deliver', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({
        message: 'Pedido no encontrado'
      });
    }

    if (order.estado !== 'confirmado') {
      return res.status(400).json({
        message: 'Solo se pueden marcar como entregados los pedidos confirmados'
      });
    }

    // Update order status
    order.estado = 'entregado';
    order.fechaEntrega = new Date();
    
    await order.save();

    // Registrar entrega en la historia clínica de la mascota
    try {
      const { datosMascota, datosCliente, cantidadViandas, ingredientes } = order;

      // Buscar historia clínica por nombre de mascota + propietario
      let history = await MedicalHistory.findOne({
        mascotaNombre: datosMascota.nombre,
        propietarioNombre: datosCliente.nombreCompleto
      });

      if (!history) {
        // Crear nueva historia clínica si no existe
        history = new MedicalHistory({
          mascotaNombre: datosMascota.nombre,
          mascotaEspecie: datosMascota.especie,
          mascotaRaza: datosMascota.raza,
          mascotaEdad: datosMascota.edad,
          mascotaPeso: datosMascota.peso,
          propietarioNombre: datosCliente.nombreCompleto,
          propietarioEmail: datosCliente.email,
          propietarioTelefono: datosCliente.telefono || '',
          fechaConsulta: new Date(),
          tipoConsulta: 'Consulta Nutricional BARF',
          motivoConsulta: 'Entrega de dieta BARF',
          diagnostico: 'Registro automático de entrega de dieta BARF'
        });
      } else {
        // Si existe, actualizar algunos datos básicos
        history.mascotaPeso = datosMascota.peso;
        history.mascotaEdad = datosMascota.edad;
        history.propietarioEmail = datosCliente.email;
        history.propietarioTelefono = datosCliente.telefono || history.propietarioTelefono;
      }

      // Agregar entrada de entrega BARF
      history.entregasBarf.push({
        fechaEntrega: order.fechaEntrega,
        cantidadViandas: cantidadViandas,
        ingredientes: ingredientes || '',
        observacion: 'Entrega registrada desde AdminPanel'
      });

      await history.save();
    } catch (historyError) {
      console.error('Error registrando entrega en historia clínica:', historyError);
      // No fallar la respuesta principal si la historia clínica falla
    }

    res.json({
      message: 'Pedido marcado como entregado',
      order: {
        id: order._id,
        estado: order.estado,
        fechaEntrega: order.fechaEntrega
      }
    });

  } catch (error) {
    console.error('Error marking order as delivered:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// PUT /api/admin/orders/:id/edit - Edit order details
router.put('/orders/:id/edit', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({
        message: 'Pedido no encontrado'
      });
    }

    if (order.estado !== 'pendiente') {
      return res.status(400).json({
        message: 'Solo se pueden editar pedidos pendientes'
      });
    }

        // Update order fields
        if (req.body.datosCliente) {
          order.datosCliente = { ...order.datosCliente, ...req.body.datosCliente };
        }
        if (req.body.datosMascota) {
          order.datosMascota = { ...order.datosMascota, ...req.body.datosMascota };
        }
        if (req.body.cantidadViandas) {
          order.cantidadViandas = parseInt(req.body.cantidadViandas);
        }
        if (req.body.condicionCorporal !== undefined) {
          order.condicionCorporal = req.body.condicionCorporal;
        }
        if (req.body.costoTotal !== undefined) {
          order.costoTotal = parseFloat(req.body.costoTotal);
        }
        if (req.body.pesoTotal !== undefined) {
          order.pesoTotal = parseFloat(req.body.pesoTotal);
        }
        if (req.body.ingredientes !== undefined) {
          order.ingredientes = req.body.ingredientes;
        }

    
    await order.save();

    res.json({
      message: 'Pedido actualizado exitosamente',
      order: order
    });

  } catch (error) {
    console.error('Error updating order:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// GET /api/admin/users - Get all users
router.get('/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// POST /api/admin/users - Create new user
router.post('/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { nombreCompleto, email, password, tipoPermiso, telefono, direccion, ciudad, provincia, observacion } = req.body;

    if (!nombreCompleto || !email || !password) {
      return res.status(400).json({
        message: 'Nombre completo, email y contraseña son requeridos'
      });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({
        message: 'Ya existe un usuario con ese email'
      });
    }

    const user = new User({
      nombreCompleto,
      email,
      password,
      tipoPermiso: tipoPermiso || 'Cliente',
      telefono,
      direccion,
      ciudad,
      provincia,
      observacion
    });

    await user.save();

    res.status(201).json({
      message: 'Usuario creado exitosamente',
      user
    });
  } catch (error) {
    console.error('Error creating user:', error);

    // Manejo específico de errores de validación de Mongoose
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({
        message: messages.join(' ')
      });
    }

    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// PUT /api/admin/users/:id - Update user details
router.put('/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { nombreCompleto, email, tipoPermiso } = req.body;
    
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        message: 'Usuario no encontrado'
      });
    }

    // Update user fields
    if (nombreCompleto) user.nombreCompleto = nombreCompleto;
    if (email) user.email = email;
    if (tipoPermiso) user.tipoPermiso = tipoPermiso;

    await user.save();

    res.json({
      message: 'Usuario actualizado exitosamente',
      user: user
    });

  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// DELETE /api/admin/users/:id - Delete user
router.delete('/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: 'Usuario no encontrado'
      });
    }

    if (user.tipoPermiso === 'Administrador') {
      return res.status(400).json({
        message: 'No se puede eliminar un administrador'
      });
    }

    await user.deleteOne();

    res.json({
      message: 'Usuario eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// PUT /api/admin/users/:id/status - Toggle user active status
router.put('/users/:id/status', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { activo } = req.body;
    
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        message: 'Usuario no encontrado'
      });
    }

    // Don't allow deactivating administrators
    if (user.tipoPermiso === 'Administrador' && !activo) {
      return res.status(400).json({
        message: 'No se puede desactivar un administrador'
      });
    }

    user.activo = activo;
    await user.save();

    res.json({
      message: `Usuario ${activo ? 'activado' : 'desactivado'} exitosamente`,
      user: user
    });

  } catch (error) {
    console.error('Error updating user status:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// GET /api/admin/dashboard - Get dashboard statistics
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const startOfWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // Get various statistics
    const [
      totalOrders,
      todayOrders,
      weekOrders,
      monthOrders,
      pendingOrders,
      confirmedOrders,
      deliveredOrders,
      totalAppointments,
      pendingAppointments,
      confirmedAppointments,
      totalProducts,
      totalUsers
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: startOfDay } }),
      Order.countDocuments({ createdAt: { $gte: startOfWeek } }),
      Order.countDocuments({ createdAt: { $gte: startOfMonth } }),
      Order.countDocuments({ estado: 'pendiente' }),
      Order.countDocuments({ estado: 'confirmado' }),
      Order.countDocuments({ estado: 'entregado' }),
      Appointment.countDocuments(),
      Appointment.countDocuments({ estado: 'pendiente' }),
      Appointment.countDocuments({ estado: 'confirmado' }),
      Product.countDocuments({ activo: true }),
      User.countDocuments()
    ]);

    // Get monthly orders chart data
    const monthlyOrders = await Order.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 6 }
    ]);

    // Get top consultation types
    const topConsultations = await Appointment.aggregate([
      {
        $group: {
          _id: '$tipoConsulta',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    res.json({
      summary: {
        totalOrders,
        pendingOrders,
        confirmedOrders,
        deliveredOrders,
        totalAppointments,
        pendingAppointments,
        confirmedAppointments,
        totalProducts,
        totalUsers
      },
      charts: {
        monthlyOrders,
        topConsultations
      },
      statistics: {
        total: totalOrders,
        today: todayOrders,
        week: weekOrders,
        month: monthOrders,
        pending: pendingOrders,
        confirmed: confirmedOrders,
        delivered: deliveredOrders
      }
    });

  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// GET /api/admin/agenda - Agenda de turnos (día/semana/mes)
router.get('/agenda', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { view = 'day', date } = req.query;
    const baseDate = date ? new Date(date) : new Date();

    let start, end;
    const day = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());

    if (view === 'week') {
      const dayOfWeek = day.getDay(); // 0 (Domingo) - 6 (Sábado)
      const diffToMonday = (dayOfWeek + 6) % 7; // Lunes como inicio
      start = new Date(day);
      start.setDate(day.getDate() - diffToMonday);
      end = new Date(start);
      end.setDate(start.getDate() + 7);
    } else if (view === 'month') {
      start = new Date(day.getFullYear(), day.getMonth(), 1);
      end = new Date(day.getFullYear(), day.getMonth() + 1, 1);
    } else {
      // vista diaria por defecto
      start = new Date(day);
      end = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
    }

    // Tomamos fechaAsignada si existe, sino fechaPreferida como fallback
    const appointments = await Appointment.find({
      estado: { $in: ['pendiente', 'confirmado'] },
      $or: [
        { fechaAsignada: { $gte: start, $lt: end } },
        { fechaAsignada: { $exists: false }, fechaPreferida: { $gte: start, $lt: end } }
      ]
    }).sort({ fechaAsignada: 1, fechaPreferida: 1 });

    const mapped = appointments.map(a => ({
      id: a._id,
      cliente: a.datosCliente?.nombreCompleto,
      mascota: a.datosMascota?.nombre,
      especie: a.datosMascota?.especie,
      fecha: a.fechaAsignada || a.fechaPreferida,
      motivo: a.motivoConsulta,
      tipoConsulta: a.tipoConsulta,
      estado: a.estado
    }));

    res.json({
      view,
      date: baseDate,
      range: { start, end },
      appointments: mapped
    });
  } catch (error) {
    console.error('Error fetching agenda:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// GET /api/admin/ingredients - Ingredientes necesarios para pedidos confirmados
router.get('/ingredients', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { dateFrom, dateTo } = req.query;
    const query = { estado: 'confirmado' };

    if (dateFrom || dateTo) {
      query.fechaConfirmacion = {};
      if (dateFrom) query.fechaConfirmacion.$gte = new Date(dateFrom);
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        query.fechaConfirmacion.$lte = end;
      }
    }

    const orders = await Order.find(query).sort({ fechaConfirmacion: -1 });

    const items = orders.map(o => ({
      id: o._id,
      mascota: o.datosMascota?.nombre,
      especie: o.datosMascota?.especie,
      cliente: o.datosCliente?.nombreCompleto,
      cantidadViandas: o.cantidadViandas,
      ingredientes: o.ingredientes || o.comentario || '',
      fechaConfirmacion: o.fechaConfirmacion
    }));

    res.json({ items });
  } catch (error) {
    console.error('Error fetching ingredients list:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// GET /api/admin/reports/delivered-orders - Reporte de pedidos entregados
router.get('/reports/delivered-orders', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { dateFrom, dateTo } = req.query;

    const query = { estado: 'entregado' };

    // Filtro por fechas usando fechaEntrega
    if (dateFrom || dateTo) {
      query.fechaEntrega = {};
      if (dateFrom) {
        query.fechaEntrega.$gte = new Date(dateFrom);
      }
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        query.fechaEntrega.$lte = end;
      }
    }

    const orders = await Order.find(query).sort({ fechaEntrega: -1 });

    const items = orders.map(o => ({
      id: o._id,
      fechaEntrega: o.fechaEntrega,
      cliente: o.datosCliente?.nombreCompleto,
      mascota: o.datosMascota?.nombre,
      detalle: {
        cantidadViandas: o.cantidadViandas,
        ingredientes: o.ingredientes || o.comentario || '',
        deliveryMethod: o.deliveryMethod || 'domicilio'
      },
      tiempoEntreConfirmacionYEntregaDias: o.fechaConfirmacion && o.fechaEntrega
        ? (o.fechaEntrega - o.fechaConfirmacion) / (1000 * 60 * 60 * 24)
        : null
    }));

    res.json({ items });
  } catch (error) {
    console.error('Error fetching delivered orders report:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// GET /api/admin/reports/orders-status - Reporte de pedidos pendientes/confirmados
router.get('/reports/orders-status', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { dateFrom, dateTo, estado = 'all' } = req.query;

    const query = {};

    // Filtro por estado
    if (estado === 'pendiente' || estado === 'confirmado') {
      query.estado = estado;
    } else {
      query.estado = { $in: ['pendiente', 'confirmado'] };
    }

    // Filtro por fechas (createdAt)
    if (dateFrom || dateTo) {
      query.createdAt = {};
      if (dateFrom) {
        query.createdAt.$gte = new Date(dateFrom);
      }
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        query.createdAt.$lte = end;
      }
    }

    const orders = await Order.find(query).sort({ createdAt: -1 });

    const items = orders.map(o => ({
      id: o._id,
      fecha: o.createdAt,
      estado: o.estado,
      cliente: o.datosCliente?.nombreCompleto,
      email: o.datosCliente?.email,
      mascota: o.datosMascota?.nombre,
      especie: o.datosMascota?.especie,
      cantidadViandas: o.cantidadViandas,
      deliveryMethod: o.deliveryMethod,
      sucursal: o.sucursal || null
    }));

    res.json({ items });
  } catch (error) {
    console.error('Error fetching status orders report:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});
  

// GET /api/admin/pet-history - Get pet history for admin panel
router.get('/pet-history', authenticateToken, async (req, res) => {
  try {
    const petHistory = await Order.aggregate([
      {
        $match: {
          nombreMascota: { $exists: true, $ne: null }
        }
      },
      {
        $group: {
          _id: {
            nombreMascota: '$nombreMascota',
            email: '$email'
          },
          nombreCompleto: { $first: '$nombreCompleto' },
          especie: { $first: '$especie' },
          raza: { $first: '$raza' },
          peso: { $first: '$peso' },
          totalPedidos: { $sum: 1 },
          totalViandas: { $sum: '$cantidadViandas' },
          ultimoPedido: { $max: '$createdAt' }
        }
      },
      {
        $project: {
          _id: 0,
          nombreMascota: '$_id.nombreMascota',
          email: '$_id.email',
          nombreCompleto: 1,
          especie: 1,
          raza: 1,
          peso: 1,
          totalPedidos: 1,
          totalViandas: 1,
          ultimoPedido: 1
        }
      },
      {
        $sort: { ultimoPedido: -1 }
      }
    ]);

    res.json(petHistory);

  } catch (error) {
    console.error('Error fetching pet history:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// GET /api/admin/pet-orders - Get orders for a specific pet
router.get('/pet-orders', authenticateToken, async (req, res) => {
  try {
    const { petName, email } = req.query;

    if (!petName || !email) {
      return res.status(400).json({
        message: 'Nombre de mascota y email son requeridos'
      });
    }

    const orders = await Order.find({
      nombreMascota: petName,
      email: email
    }).sort({ createdAt: -1 });

    res.json(orders);

  } catch (error) {
    console.error('Error fetching pet orders:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});
// PUT /api/admin/appointments/:id/confirm - Confirm an appointment (admin use)
router.put('/appointments/:id/confirm', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { fechaAsignada, precioEstimado, notasInternas } = req.body;

    const appointment = await Appointment.findById(req.params.id);
    
    if (!appointment) {
      return res.status(404).json({
        message: 'Turno no encontrado'
      });
    }

    if (appointment.estado !== 'pendiente') {
      return res.status(400).json({
        message: 'Solo se pueden confirmar turnos pendientes'
      });
    }

    // Update appointment
    appointment.estado = 'confirmado';
    if (fechaAsignada) appointment.fechaAsignada = new Date(fechaAsignada);
    if (precioEstimado) appointment.precioEstimado = parseFloat(precioEstimado);
    if (notasInternas) appointment.notasInternas = notasInternas;
    
    await appointment.save();

    res.json({
      message: 'Turno confirmado exitosamente',
      appointment: {
        id: appointment._id,
        estado: appointment.estado,
        fechaAsignada: appointment.fechaAsignada,
        precioEstimado: appointment.precioEstimado
      }
    });

  } catch (error) {
    console.error('Error confirming appointment:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});
// GET /api/admin/run-depletion-reminders - Process pending depletion reminders
router.get('/run-depletion-reminders', authenticateToken, requireAdmin, async (req, res) => {
  try {
    await processDepletionReminders();
    res.json({ message: 'Recordatorios procesados' });
  } catch (error) {
    console.error('Error processing depletion reminders:', error);
    res.status(500).json({
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});
module.exports = router;
