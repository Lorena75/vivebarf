const express = require('express');
const { sendWhatsAppMessage, sendCancellationNotificationToAdmin } = require('../services/notificationService');
const Order = require('../models/Order');

const router = express.Router();

// POST /api/notifications/whatsapp - Send WhatsApp message (for testing)
router.post('/whatsapp', async (req, res) => {
  try {
    const { phoneNumber, message } = req.body;

    if (!phoneNumber || !message) {
      return res.status(400).json({
        message: 'Número de teléfono y mensaje son requeridos'
      });
    }

    await sendWhatsAppMessage(phoneNumber, message);

    res.json({
      message: 'Mensaje de WhatsApp enviado exitosamente'
    });

  } catch (error) {
    console.error('Error sending WhatsApp message:', error);
    res.status(500).json({
      message: 'Error enviando mensaje de WhatsApp',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// POST /api/notifications/test - Test notification system
router.post('/test', async (req, res) => {
  try {
    const { type, recipient } = req.body;

    if (type === 'whatsapp') {
      const testMessage = '🧪 Mensaje de prueba del sistema Vive Barf';
      await sendWhatsAppMessage(recipient, testMessage);
    }

    res.json({
      message: `Notificación de prueba ${type} enviada exitosamente`
    });

  } catch (error) {
    console.error('Error sending test notification:', error);
    res.status(500).json({
      message: 'Error enviando notificación de prueba',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});
// GET /api/notifications/reminders/cancel?orderId=...
router.get('/reminders/cancel', async (req, res) => {
  try {
    const { orderId } = req.query;
    if (!orderId) {
      return res.status(400).send('Falta orderId');
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).send('Pedido no encontrado');
    }

    // Notificar al administrador
    await sendCancellationNotificationToAdmin(order);

    // Respuesta simple para el cliente
    res.send(`
      <html>
        <head>
          <title>Vive Barf</title>
          <meta charset="utf-8" />
        </head>
        <body style="font-family: Arial, sans-serif; text-align:center; padding:40px;">
          <h2>Tu pedido no fue generado</h2>
          <p>Has cancelado la renovación del alimento para tu mascota.</p>
          <p>Si cambias de opinión, puedes hacer un nuevo pedido desde la web de Vive Barf.</p>
        </body>
      </html>
    `);
  } catch (error) {
    console.error('Error en cancel reminder:', error);
    res.status(500).send('Error procesando la cancelación');
  }
});
module.exports = router;
