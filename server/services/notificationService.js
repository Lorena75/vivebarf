const nodemailer = require('nodemailer');
const axios = require('axios');
const Reminder = require('../models/Reminder');
const Order = require('../models/Order');

// Email configuration
const createEmailTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

// WhatsApp API configuration
const WHATSAPP_API_URL = process.env.WHATSAPP_API_URL || 'https://api.whatsapp.com/send';
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const ADMIN_PHONE = process.env.ADMIN_PHONE || '5493541330284';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'lorenadalvarez25@gmail.com';

// Send order notification to administrators
const sendOrderNotification = async (order) => {
  const subject = `Nuevo Pedido BARF - ${order.nombreCompleto}`;
  
  const emailContent = `
    <h2>Nuevo Pedido Recibido - Vive Barf</h2>
    
    <h3>📋 Información del Pedido</h3>
    <p><strong>ID:</strong> ${order._id}</p>
    <p><strong>Fecha:</strong> ${order.createdAt.toLocaleDateString('es-ES')}</p>
    <p><strong>Estado:</strong> ${order.status}</p>
    
    <h3>👤 Información del Cliente</h3>
    <p><strong>Nombre:</strong> ${order.nombreCompleto}</p>
    <p><strong>Email:</strong> ${order.email}</p>
    <p><strong>Teléfono:</strong> ${order.telefono || order.telefonoContacto}</p>
    
    <h3>🐕 Información de la Mascota</h3>
    <p><strong>Especie:</strong> ${order.especie}</p>
    <p><strong>Raza:</strong> ${order.raza}</p>
    <p><strong>Peso:</strong> ${order.peso} kg</p>
    <p><strong>Edad:</strong> ${order.edad}</p>
    <p><strong>Condición Física:</strong> ${order.condicionFisica}</p>
    ${order.comentario ? `<p><strong>Comentarios:</strong> ${order.comentario}</p>` : ''}
    
    <h3>📦 Detalles del Pedido</h3>
    <p><strong>Cantidad de viandas:</strong> ${order.cantidadViandas}</p>
    <p><strong>Método de entrega:</strong> ${order.deliveryMethod === 'domicilio' ? '🚚 Envío a domicilio' : '🏪 Retiro en sucursal'}</p>
    
    ${order.deliveryMethod === 'domicilio' ? `
      <h3>🚚 Información de Entrega</h3>
      <p><strong>Dirección:</strong> ${order.direccion}</p>
      <p><strong>Ciudad:</strong> ${order.ciudad}</p>
      <p><strong>Código Postal:</strong> ${order.codigoPostal}</p>
    ` : `
      <h3>🏪 Información de Retiro</h3>
      <p><strong>Sucursal:</strong> ${order.sucursal}</p>
    `}
    
    <hr>
    <p><em>Este es un mensaje automático del sistema Vive Barf.</em></p>
  `;

  const whatsappMessage = `🐕 *NUEVO PEDIDO VIVE BARF*\n\n` +
    `👤 *Cliente:* ${order.nombreCompleto}\n` +
    `📧 *Email:* ${order.email}\n` +
    `📞 *Teléfono:* ${order.telefono || order.telefonoContacto}\n\n` +
    `🐕 *Mascota:* ${order.especie} ${order.raza}\n` +
    `⚖️ *Peso:* ${order.peso} kg\n` +
    `🎂 *Edad:* ${order.edad}\n\n` +
    `📦 *Viandas:* ${order.cantidadViandas}\n` +
    `🚚 *Entrega:* ${order.deliveryMethod === 'domicilio' ? 'Domicilio' : 'Sucursal'}\n\n` +
    `*ID:* ${order._id}`;

  try {
    // Send email notification
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = createEmailTransporter();
      await transporter.sendMail({
        from: `"Vive Barf" <${process.env.SMTP_USER}>`,
        to: ADMIN_EMAIL,
        subject: subject,
        html: emailContent
      });
      console.log('✅ Email notification sent to admin');
    }

    // Send WhatsApp notification
    await sendWhatsAppMessage(ADMIN_PHONE, whatsappMessage);
    console.log('✅ WhatsApp notification sent to admin');

  } catch (error) {
    console.error('❌ Error sending order notifications:', error);
    throw error;
  }
};

// Send delivery confirmation to customer
const sendDeliveryConfirmation = async (order) => {
  const subject = `✅ Entrega Confirmada - Vive Barf`;
  
  const emailContent = `
    <h2>✅ ¡Tu pedido ha sido confirmado!</h2>
    
    <p>Hola ${order.nombreCompleto},</p>
    
    <p>Te confirmamos que tu pedido de comida BARF para tu ${order.especie.toLowerCase()} ha sido procesado y está listo para ${order.deliveryMethod === 'domicilio' ? 'ser enviado' : 'ser retirado'}.</p>
    
    <h3>📋 Detalles de tu Pedido</h3>
    <p><strong>ID del pedido:</strong> ${order._id}</p>
    <p><strong>Cantidad de viandas:</strong> ${order.cantidadViandas}</p>
    <p><strong>Duración estimada:</strong> ${order.diasDuracion} días</p>
    <p><strong>Fecha estimada de finalización:</strong> ${order.fechaEstimadaFinalizacion ? order.fechaEstimadaFinalizacion.toLocaleDateString('es-ES') : 'Por calcular'}</p>
    
    ${order.deliveryMethod === 'domicilio' ? `
      <h3>🚚 Información de Entrega</h3>
      <p>Tu pedido será enviado a:</p>
      <p>${order.direccion}<br>
      ${order.ciudad}, ${order.codigoPostal}</p>
    ` : `
      <h3>🏪 Información de Retiro</h3>
      <p>Puedes retirar tu pedido en:</p>
      <p>${order.sucursal}</p>
    `}
    
    <p>📱 Te enviaremos un recordatorio un día antes de que se agoten las viandas para que puedas hacer tu próximo pedido.</p>
    
    <p>¡Gracias por confiar en Vive Barf para la alimentación de tu mascota!</p>
    
    <hr>
    <p><em>Equipo Vive Barf</em></p>
  `;

  const whatsappMessage = `✅ *PEDIDO CONFIRMADO - VIVE BARF*\n\n` +
    `Hola ${order.nombreCompleto}! 👋\n\n` +
    `Tu pedido de comida BARF ha sido confirmado ✅\n\n` +
    `📦 *Viandas:* ${order.cantidadViandas}\n` +
    `⏱️ *Duración:* ${order.diasDuracion} días\n` +
    `📅 *Se agota aprox:* ${order.fechaEstimadaFinalizacion ? order.fechaEstimadaFinalizacion.toLocaleDateString('es-ES') : 'Por calcular'}\n\n` +
    `${order.deliveryMethod === 'domicilio' ? '🚚 Será enviado a tu domicilio' : '🏪 Listo para retiro en sucursal'}\n\n` +
    `Te recordaremos cuando sea momento de hacer el próximo pedido 📱\n\n` +
    `¡Gracias por elegir Vive Barf! 🐕💚`;

  try {
    // Send email to customer
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = createEmailTransporter();
      await transporter.sendMail({
        from: `"Vive Barf" <${process.env.SMTP_USER}>`,
        to: order.email,
        subject: subject,
        html: emailContent
      });
      console.log('✅ Confirmation email sent to customer');
    }

    // Send WhatsApp to customer (if phone available)
    const customerPhone = order.telefono || order.telefonoContacto;
    if (customerPhone) {
      await sendWhatsAppMessage(customerPhone, whatsappMessage);
      console.log('✅ Confirmation WhatsApp sent to customer');
    }

  } catch (error) {
    console.error('❌ Error sending delivery confirmation:', error);
    throw error;
  }
};

// Send appointment notification
const sendAppointmentNotification = async (appointment, veterinaria) => {
  const subject = `📅 Nueva Solicitud de Turno - ${veterinaria.nombre}`;
  
  const emailToVet = `
    <h2>📅 Nueva Solicitud de Turno</h2>
    
    <h3>👤 Información del Propietario</h3>
    <p><strong>Nombre:</strong> ${appointment.nombrePropietario}</p>
    <p><strong>Teléfono:</strong> ${appointment.telefono}</p>
    <p><strong>Email:</strong> ${appointment.email}</p>
    
    <h3>🐕 Información de la Mascota</h3>
    <p><strong>Nombre:</strong> ${appointment.nombreMascota}</p>
    <p><strong>Especie:</strong> ${appointment.especie}</p>
    
    <h3>📋 Detalles de la Consulta</h3>
    <p><strong>Motivo:</strong> ${appointment.motivoConsulta}</p>
    ${appointment.fechaPreferida ? `<p><strong>Fecha preferida:</strong> ${new Date(appointment.fechaPreferida).toLocaleDateString('es-ES')}</p>` : ''}
    ${appointment.horarioPreferido ? `<p><strong>Horario preferido:</strong> ${appointment.horarioPreferido}</p>` : ''}
    ${appointment.veterinarioPreferido ? `<p><strong>Veterinario preferido:</strong> ${appointment.veterinarioPreferido}</p>` : ''}
    ${appointment.comentarios ? `<p><strong>Comentarios:</strong> ${appointment.comentarios}</p>` : ''}
    
    <p><strong>ID de solicitud:</strong> ${appointment._id}</p>
    
    <hr>
    <p><em>Por favor contacta al propietario para coordinar el turno.</em></p>
  `;

  const emailToCustomer = `
    <h2>📅 Solicitud de Turno Enviada</h2>
    
    <p>Hola ${appointment.nombrePropietario},</p>
    
    <p>Hemos enviado tu solicitud de turno veterinario a <strong>${veterinaria.nombre}</strong>.</p>
    
    <h3>📋 Resumen de tu Solicitud</h3>
    <p><strong>Mascota:</strong> ${appointment.nombreMascota} (${appointment.especie})</p>
    <p><strong>Motivo:</strong> ${appointment.motivoConsulta}</p>
    ${appointment.fechaPreferida ? `<p><strong>Fecha preferida:</strong> ${new Date(appointment.fechaPreferida).toLocaleDateString('es-ES')}</p>` : ''}
    ${appointment.horarioPreferido ? `<p><strong>Horario preferido:</strong> ${appointment.horarioPreferido}</p>` : ''}
    
    <h3>🏥 Veterinaria</h3>
    <p><strong>${veterinaria.nombre}</strong><br>
    📍 ${veterinaria.direccion}<br>
    📞 ${veterinaria.telefono}</p>
    
    <p>La veterinaria se contactará contigo pronto para confirmar el turno.</p>
    
    <hr>
    <p><em>Equipo Vive Barf</em></p>
  `;

  try {
    // Send email to veterinaria
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = createEmailTransporter();
      
      await transporter.sendMail({
        from: `"Vive Barf" <${process.env.SMTP_USER}>`,
        to: veterinaria.email,
        subject: subject,
        html: emailToVet
      });

      await transporter.sendMail({
        from: `"Vive Barf" <${process.env.SMTP_USER}>`,
        to: appointment.email,
        subject: '📅 Solicitud de Turno Recibida - Vive Barf',
        html: emailToCustomer
      });
      
      console.log('✅ Appointment emails sent');
    }

    // Send WhatsApp notifications
    const whatsappToVet = `📅 *NUEVA SOLICITUD DE TURNO*\n\n` +
      `👤 *Propietario:* ${appointment.nombrePropietario}\n` +
      `📞 *Teléfono:* ${appointment.telefono}\n` +
      `🐕 *Mascota:* ${appointment.nombreMascota} (${appointment.especie})\n` +
      `📋 *Motivo:* ${appointment.motivoConsulta}\n\n` +
      `*ID:* ${appointment._id}`;

    const whatsappToCustomer = `📅 *SOLICITUD ENVIADA - VIVE BARF*\n\n` +
      `Hola ${appointment.nombrePropietario}! 👋\n\n` +
      `Tu solicitud de turno para ${appointment.nombreMascota} ha sido enviada a:\n\n` +
      `🏥 *${veterinaria.nombre}*\n` +
      `📍 ${veterinaria.direccion}\n` +
      `📞 ${veterinaria.telefono}\n\n` +
      `Te contactarán pronto para confirmar el turno ✅`;

    await sendWhatsAppMessage(veterinaria.telefono, whatsappToVet);
    await sendWhatsAppMessage(appointment.telefono, whatsappToCustomer);
    
    console.log('✅ Appointment WhatsApp notifications sent');

  } catch (error) {
    console.error('❌ Error sending appointment notifications:', error);
    throw error;
  }
};
// Send depletion notification (2 days before food runs out)
const sendDepletionNotification = async (order) => {
  const mascotaNombre = order.datosMascota?.nombre || 'tu mascota';
  const clienteNombre = order.datosCliente?.nombreCompleto || order.nombreCompleto || 'cliente';
  const email = order.datosCliente?.email || order.email;
  const telefono = order.datosCliente?.telefono || order.telefono || order.telefonoContacto;

  const fechaFin = order.fechaEstimadaFinalizacion
  ? order.fechaEstimadaFinalizacion.toLocaleDateString('es-AR')
  : 'una fecha próxima';

  const FRONT_BASE_URL = process.env.FRONT_BASE_URL || 'http://localhost:3002';
  const BACK_BASE_URL = process.env.BACK_BASE_URL || 'http://localhost:5001';

// URL para confirmar (ir a /pedido con datos del pedido original)
  const confirmUrl = `${FRONT_BASE_URL}/pedido?fromReminder=1&orderId=${order._id}`;

// URL para cancelar (endpoint que después vamos a crear)
  const cancelUrl = `${BACK_BASE_URL}/api/notifications/reminders/cancel?orderId=${order._id}`;

  const emailSubject = 'Recordatorio de alimento - Vive Barf';

  const emailHtml = `
    <h2>Recordatorio de alimento</h2>
    <p>Hola ${clienteNombre},</p>
    <p>El alimento para <strong>${mascotaNombre}</strong> se acaba el día <strong>${fechaFin}</strong>.</p>
    <p>¿Deseas confirmar un nuevo pedido?</p>
    <p>
    <a href="${confirmUrl}" style="display:inline-block;padding:10px 20px;background:#6b8e7a;color:#fff;text-decoration:none;border-radius:6px;margin-right:8px;">
      Confirmar pedido
    </a>
    <a href="${cancelUrl}" style="display:inline-block;padding:10px 20px;background:#ccc;color:#333;text-decoration:none;border-radius:6px;">
      Cancelar
    </a>
  </p>
  <p>Si los botones no funcionan, puedes usar estos enlaces:</p>
  <p>✅ Confirmar: <a href="${confirmUrl}">${confirmUrl}</a></p>
  <p>❌ Cancelar: <a href="${cancelUrl}">${cancelUrl}</a></p>
  `;

  try {
    // Email
    if (email && process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = createEmailTransporter();
      await transporter.sendMail({
        from: `"Vive Barf" <${process.env.SMTP_USER}>`,
        to: email,
        subject: emailSubject,
        html: emailHtml
      });
      console.log('✅ Depletion reminder email sent to customer');
    }

    // WhatsApp
    if (telefono) {
      const mensajePlano =
        `El alimento para '${mascotaNombre}' se acaba el día '${fechaFin}'.\n` +
        `¿Confirma un nuevo pedido?`;

      const whatsappMessage =
        `${mensajePlano}\n\n` +
        `✅ Confirmar: ${confirmUrl}\n` +
        `❌ Cancelar: ${cancelUrl}`;
      await sendWhatsAppMessage(telefono, whatsappMessage);
      console.log('✅ Depletion reminder WhatsApp sent to customer');
    }
  } catch (error) {
    console.error('❌ Error sending depletion notification:', error);
    // No lanzamos error para no romper el proceso en lote
  }
};
// Schedule depletion reminder (simplified version - in production use a job queue)
// Schedule depletion reminder (simplified version - in production use a job queue)
const scheduleDepletionReminder = async (order) => {
  if (!order.cantidadViandas || order.cantidadViandas < 3) {
    // Si hay menos de 3 viandas, el recordatorio 2 días antes no tiene sentido
    return;
  }

  // Usar la opción 2: fechaEntrega + (cantidadViandas - 2) días
  // Como fechaEntrega puede no estar disponible aún, usamos la mejor fecha disponible
  const baseDate = order.fechaEntrega || order.fechaConfirmacion || order.createdAt;
  if (!baseDate) return;

  const reminderDate = new Date(baseDate);
  const diasHastaRecordatorio = order.cantidadViandas - 2;
  reminderDate.setDate(reminderDate.getDate() + diasHastaRecordatorio);

  console.log(`📅 Recordatorio programado para ${order.datosMascota?.nombre || 'tu mascota'} el ${reminderDate.toLocaleDateString('es-ES')} (opción 2: fechaEntrega + (cantidadViandas - 2) días)`);

  // Guardar reminder en la base de datos
  try {
    await Reminder.findOneAndUpdate(
      { orderId: order._id },
      {
        orderId: order._id,
        mascotaNombre: order.datosMascota?.nombre || '',
        propietarioNombre: order.datosCliente?.nombreCompleto || order.nombreCompleto || '',
        propietarioEmail: order.datosCliente?.email || order.email || '',
        propietarioTelefono: order.datosCliente?.telefono || order.telefono || order.telefonoContacto || '',
        reminderDate,
        sent: false
      },
      { upsert: true, new: true }
    );
  } catch (err) {
    console.error('❌ Error saving reminder:', err);
  }
};

// Send WhatsApp message (simplified - replace with actual WhatsApp API)
const sendWhatsAppMessage = async (phoneNumber, message) => {
  try {
    // This is a placeholder implementation
    // In production, integrate with WhatsApp Business API or a service like Twilio
    
    if (!WHATSAPP_TOKEN) {
      console.log(`📱 WhatsApp message would be sent to ${phoneNumber}:`);
      console.log(message);
      return;
    }

    // Example with WhatsApp Business API (replace with actual implementation)
    const response = await axios.post(`${WHATSAPP_API_URL}/messages`, {
      messaging_product: 'whatsapp',
      to: phoneNumber,
      type: 'text',
      text: { body: message }
    }, {
      headers: {
        'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ WhatsApp message sent successfully');
    return response.data;

  } catch (error) {
    console.error('❌ Error sending WhatsApp message:', error);
    // Don't throw error to avoid breaking the main flow
  }
};
// Process pending depletion reminders (to be called from a cron or admin endpoint)
const processDepletionReminders = async () => {
  const today = new Date();

  // Solo tiene sentido llamarlo una vez al día; lo diseñamos pensando en ejecutarlo los jueves.
  // Calculamos la próxima semana (lunes a domingo siguiente).
  const dayOfWeek = today.getDay(); // 0=Domingo, 1=Lunes, ..., 4=Jueves
  const diffToNextMonday = ((1 - dayOfWeek + 7) % 7) || 7; // días hasta el próximo lunes
  const startNextWeek = new Date(today);
  startNextWeek.setDate(today.getDate() + diffToNextMonday);
  startNextWeek.setHours(0, 0, 0, 0);

  const endNextWeek = new Date(startNextWeek);
  endNextWeek.setDate(startNextWeek.getDate() + 6);
  endNextWeek.setHours(23, 59, 59, 999);

  console.log(`📅 Buscando pedidos que se terminan entre ${startNextWeek.toLocaleDateString('es-AR')} y ${endNextWeek.toLocaleDateString('es-AR')}`);

  // Buscar pedidos cuya comida se acaba la próxima semana
  const orders = await Order.find({
    fechaEstimadaFinalizacion: {
      $gte: startNextWeek,
      $lte: endNextWeek
    }
    // opcional: estado: { $in: ['confirmado', 'entregado'] }
  }).populate('user'); // si tienes referencia al usuario

  if (!orders.length) {
    console.log('ℹ️ No hay pedidos que se terminen la próxima semana.');
    return;
  }

  // 1) Notificación al administrador con listado
  await sendWeeklyAdminSummary(orders, startNextWeek, endNextWeek);

  // 2) Notificación individual a cada cliente
  for (const order of orders) {
    try {
      await sendDepletionNotification(order);
    } catch (err) {
      console.error(`❌ Error enviando recordatorio a cliente para pedido ${order._id}:`, err);
    }
  }
};

const sendWeeklyAdminSummary = async (orders, startNextWeek, endNextWeek) => {
  const periodText = `${startNextWeek.toLocaleDateString('es-AR')} - ${endNextWeek.toLocaleDateString('es-AR')}`;

  const rows = orders.map(o => {
    const mascota = o.datosMascota?.nombre || 'Sin nombre';
    const cliente = o.datosCliente?.nombreCompleto || o.nombreCompleto || 'Sin nombre';
    const fechaFin = o.fechaEstimadaFinalizacion
      ? o.fechaEstimadaFinalizacion.toLocaleDateString('es-AR')
      : '-';
    const cantidad = o.cantidadViandas || '-';

    return `
      <tr>
        <td>${mascota}</td>
        <td>${cliente}</td>
        <td>${fechaFin}</td>
        <td>${cantidad}</td>
        <td>${o._id}</td>
      </tr>
    `;
  }).join('');

  const html = `
    <h2>📅 Resumen semanal de pedidos que se terminan</h2>
    <p>Período: <strong>${periodText}</strong></p>
    <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;">
      <thead>
        <tr>
          <th>Mascota</th>
          <th>Cliente</th>
          <th>Fecha fin</th>
          <th>Cant. viandas</th>
          <th>ID Pedido</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>
  `;

  try {
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = createEmailTransporter();
      await transporter.sendMail({
        from: `"Vive Barf" <${process.env.SMTP_USER}>`,
        to: ADMIN_EMAIL,
        subject: 'Resumen semanal de pedidos que se terminan',
        html
      });
      console.log('✅ Weekly summary email sent to admin');
    }

    const text = `📅 Resumen semanal: pedidos que se terminan entre ${periodText}.\n` +
      orders.map(o => {
        const mascota = o.datosMascota?.nombre || 'Mascota';
        const cliente = o.datosCliente?.nombreCompleto || o.nombreCompleto || 'Cliente';
        const fechaFin = o.fechaEstimadaFinalizacion
          ? o.fechaEstimadaFinalizacion.toLocaleDateString('es-AR')
          : '-';
        return `• ${mascota} (${cliente}) - fin: ${fechaFin}`;
      }).join('\n');

    await sendWhatsAppMessage(ADMIN_PHONE, text);
  } catch (error) {
    console.error('❌ Error sending weekly admin summary:', error);
  }
};
const sendCancellationNotificationToAdmin = async (order) => {
  const mascota = order.datosMascota?.nombre || 'Sin nombre';
  const cliente = order.datosCliente?.nombreCompleto || order.nombreCompleto || 'Sin nombre';
  const fechaFin = order.fechaEstimadaFinalizacion
    ? order.fechaEstimadaFinalizacion.toLocaleDateString('es-AR')
    : '-';

  const text = `❌ Cancelación de renovación\n\n` +
    `Cliente: ${cliente}\n` +
    `Mascota: ${mascota}\n` +
    `Fecha fin estimada: ${fechaFin}\n` +
    `Pedido original: ${order._id}`;

  // WhatsApp al admin
  await sendWhatsAppMessage(ADMIN_PHONE, text);

  // Email al admin (opcional)
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    const transporter = createEmailTransporter();
    await transporter.sendMail({
      from: `"Vive Barf" <${process.env.SMTP_USER}>`,
      to: ADMIN_EMAIL,
      subject: '❌ Cancelación de renovación de pedido',
      html: `<p>${text.replace(/\n/g, '<br>')}</p>`
    });
  }
};
module.exports = {
  sendOrderNotification,
  sendDeliveryConfirmation,
  sendAppointmentNotification,
  sendCancellationNotificationToAdmin,
  scheduleDepletionReminder,
  sendWhatsAppMessage,
  sendDepletionNotification,
  processDepletionReminders
};
