const axios = require('axios');

const BASE_URL = 'http://localhost:5001';

async function testSystem() {
  console.log('🧪 PROBANDO SISTEMA VIVE BARF');
  console.log('='.repeat(40));

  try {
    // 1. Test Health Check
    console.log('1️⃣ Probando Health Check...');
    const healthResponse = await axios.get(`${BASE_URL}/api/health`);
    console.log('✅ Health Check OK:', healthResponse.data.status);

    // 2. Test Login
    console.log('\n2️⃣ Probando Login...');
    const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: 'lorenadalvarez25@gmail.com',
      password: 'Admin01'
    });
    console.log('✅ Login exitoso:', loginResponse.data.user.nombreCompleto);
    
    const token = loginResponse.data.token;

    // 3. Test Token Verification
    console.log('\n3️⃣ Probando verificación de token...');
    const verifyResponse = await axios.get(`${BASE_URL}/api/auth/verify`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Token válido:', verifyResponse.data.user.email);

    // 4. Test Order Creation
    console.log('\n4️⃣ Probando creación de pedido...');
    const orderData = {
      nombreMascota: 'Max',
      especie: 'Perro',
      raza: 'Golden Retriever',
      peso: 25.5,
      edad: '3 años',
      condicionFisica: 'Excelente',
      condicionCorporal: 'Óptimo',
      cantidadViandas: 10,
      deliveryMethod: 'domicilio',
      nombreCompleto: 'Juan Pérez',
      email: 'juan@test.com',
      telefono: '1234567890',
      direccion: 'Calle Falsa 123',
      ciudad: 'Buenos Aires',
      comentario: 'Pedido de prueba'
    };

    const orderResponse = await axios.post(`${BASE_URL}/api/orders`, orderData);
    console.log('✅ Pedido creado:', orderResponse.data.message);
    
    const orderId = orderResponse.data.order._id || orderResponse.data.order.id;

    // 5. Test Get Orders
    console.log('\n5️⃣ Probando obtener pedidos...');
    const ordersResponse = await axios.get(`${BASE_URL}/api/orders`);
    console.log('✅ Pedidos obtenidos:', ordersResponse.data.orders?.length || 'N/A');

    // 6. Test Get Specific Order
    if (orderId) {
      console.log('\n6️⃣ Probando obtener pedido específico...');
      const specificOrderResponse = await axios.get(`${BASE_URL}/api/orders/${orderId}`);
      console.log('✅ Pedido específico obtenido:', specificOrderResponse.data.order.nombreMascota);
    }

    console.log('\n🎉 TODAS LAS PRUEBAS PASARON EXITOSAMENTE');
    console.log('✅ Sistema funcionando correctamente');
    console.log('\n📋 Resumen:');
    console.log('   🏥 Health Check: OK');
    console.log('   🔐 Login: OK');
    console.log('   🎫 Token: OK');
    console.log('   📦 Crear Pedido: OK');
    console.log('   📋 Listar Pedidos: OK');
    console.log('   🔍 Ver Pedido: OK');

  } catch (error) {
    console.error('\n❌ ERROR EN PRUEBA:', error.response?.data || error.message);
    console.log('\n💡 Asegúrate de que el servidor esté ejecutándose en puerto 5001');
    console.log('   Ejecuta: cd server && npm start');
  }
}

// Ejecutar pruebas
testSystem();
