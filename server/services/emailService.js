const nodemailer = require('nodemailer');
require('dotenv').config();

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }

  async sendOrderNotification(orderData, type = 'new') {
    try {
      const subject = type === 'new' ? 
        `🐕 Nuevo Pedido Vive Barf - ${orderData.nombreMascota}` : 
        `✅ Pedido Confirmado - ${orderData.nombreMascota}`;

      const htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2c5530;">${type === 'new' ? '🆕 NUEVO PEDIDO RECIBIDO' : '✅ PEDIDO CONFIRMADO'}</h2>
          
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #495057;">📋 Detalles del Pedido:</h3>
            <ul style="list-style: none; padding: 0;">
              <li><strong>ID:</strong> ${orderData._id}</li>
              <li><strong>🐕 Mascota:</strong> ${orderData.nombreMascota}</li>
              <li><strong>👤 Cliente:</strong> ${orderData.nombreCompleto}</li>
              <li><strong>📧 Email:</strong> ${orderData.email}</li>
              <li><strong>📞 Teléfono:</strong> ${orderData.telefono}</li>
              <li><strong>⚖️ Peso:</strong> ${orderData.peso} kg</li>
              <li><strong>📦 Viandas:</strong> ${orderData.cantidadViandas}</li>
              <li><strong>🚚 Entrega:</strong> ${orderData.deliveryMethod === 'domicilio' ? 'Domicilio' : 'Sucursal'}</li>
              ${orderData.direccion ? `<li><strong>📍 Dirección:</strong> ${orderData.direccion}</li>` : ''}
              ${orderData.comentario ? `<li><strong>💬 Comentarios:</strong> ${orderData.comentario}</li>` : ''}
            </ul>
          </div>
          
          <p style="color: #6c757d;">📅 <strong>Fecha:</strong> ${new Date(orderData.fechaPedido).toLocaleString('es-ES')}</p>
          
          <hr style="border: 1px solid #dee2e6; margin: 20px 0;">
          <p style="color: #6c757d; font-size: 12px;">
            Este es un mensaje automático del sistema Vive Barf.<br>
            No responder a este email.
          </p>
        </div>
      `;

      const mailOptions = {
        from: `"Vive Barf Sistema" <${process.env.SMTP_USER}>`,
        to: process.env.ADMIN_EMAIL,
        subject: subject,
        html: htmlContent
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log('📧 Email enviado exitosamente:', result.messageId);
      
      return { success: true, messageId: result.messageId };
    } catch (error) {
      console.error('❌ Error enviando email:', error);
      return { success: false, error: error.message };
    }
  }

  async testConnection() {
    try {
      await this.transporter.verify();
      console.log('✅ Conexión SMTP verificada');
      return { success: true };
    } catch (error) {
      console.error('❌ Error en conexión SMTP:', error);
      return { success: false, error: error.message };
    }
  }
}

module.exports = new EmailService();
