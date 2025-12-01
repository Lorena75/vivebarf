const axios = require('axios');
require('dotenv').config();

class WhatsAppService {
  constructor() {
    this.apiUrl = process.env.WHATSAPP_API_URL;
    this.token = process.env.WHATSAPP_TOKEN;
    this.adminPhone = process.env.ADMIN_PHONE;
  }

  async sendOrderNotification(orderData, type = 'new') {
    try {
      if (!this.token || !this.apiUrl) {
        console.log('⚠️ WhatsApp no configurado - usando modo simulado');
        return this.simulateWhatsApp(orderData, type);
      }

      const message = type === 'new' ? 
        `🐕 *NUEVO PEDIDO VIVE BARF*\n\n📋 *Detalles:*\n• Mascota: ${orderData.nombreMascota}\n• Cliente: ${orderData.nombreCompleto}\n• Teléfono: ${orderData.telefono}\n• Peso: ${orderData.peso} kg\n• Viandas: ${orderData.cantidadViandas}\n• Entrega: ${orderData.deliveryMethod === 'domicilio' ? '🚚 Domicilio' : '🏪 Sucursal'}\n${orderData.direccion ? `• Dirección: ${orderData.direccion}` : ''}\n\n📅 ${new Date(orderData.fechaPedido).toLocaleString('es-ES')}` :
        `✅ *PEDIDO CONFIRMADO*\n\n📋 *Detalles:*\n• Mascota: ${orderData.nombreMascota}\n• Cliente: ${orderData.nombreCompleto}\n• Estado: Confirmado\n\n📅 ${new Date().toLocaleString('es-ES')}`;

      const payload = {
        messaging_product: "whatsapp",
        to: this.adminPhone.replace('+', ''),
        type: "text",
        text: {
          body: message
        }
      };

      const response = await axios.post(this.apiUrl + '/messages', payload, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('📱 WhatsApp enviado exitosamente:', response.data.messages[0].id);
      return { success: true, messageId: response.data.messages[0].id };

    } catch (error) {
      console.error('❌ Error enviando WhatsApp:', error.response?.data || error.message);
      // Fallback a modo simulado si falla la API
      return this.simulateWhatsApp(orderData, type);
    }
  }

  simulateWhatsApp(orderData, type = 'new') {
    const message = type === 'new' ? 
      `🐕 *NUEVO PEDIDO VIVE BARF*\n\n📋 *Detalles:*\n• Mascota: ${orderData.nombreMascota}\n• Cliente: ${orderData.nombreCompleto}\n• Teléfono: ${orderData.telefono}\n• Peso: ${orderData.peso} kg\n• Viandas: ${orderData.cantidadViandas}\n• Entrega: ${orderData.deliveryMethod === 'domicilio' ? '🚚 Domicilio' : '🏪 Sucursal'}\n${orderData.direccion ? `• Dirección: ${orderData.direccion}` : ''}\n\n📅 ${new Date(orderData.fechaPedido).toLocaleString('es-ES')}` :
      `✅ *PEDIDO CONFIRMADO*\n\n📋 *Detalles:*\n• Mascota: ${orderData.nombreMascota}\n• Cliente: ${orderData.nombreCompleto}\n• Estado: Confirmado\n\n📅 ${new Date().toLocaleString('es-ES')}`;

    console.log(`📱 WhatsApp (SIMULADO) enviado a ${this.adminPhone}:`);
    console.log(`   Mensaje: ${message}`);
    
    return { success: true, simulated: true, message: 'WhatsApp simulado - configura WHATSAPP_TOKEN para envío real' };
  }

  async testConnection() {
    try {
      if (!this.token || !this.apiUrl) {
        return { success: false, error: 'WhatsApp no configurado' };
      }

      // Test básico de conectividad
      const response = await axios.get(this.apiUrl.replace('/messages', ''), {
        headers: {
          'Authorization': `Bearer ${this.token}`
        }
      });

      console.log('✅ Conexión WhatsApp verificada');
      return { success: true };
    } catch (error) {
      console.error('❌ Error en conexión WhatsApp:', error.response?.data || error.message);
      return { success: false, error: error.message };
    }
  }
}

module.exports = new WhatsAppService();
