const mongoose = require('mongoose');
const Veterinaria = require('../models/Veterinaria');
const Order = require('../models/Order');
const { connectDB, disconnectDB } = require('../config/database');
require('dotenv').config();

// Sample veterinary clinics data
const veterinariasData = [
  {
    nombre: "Clínica Veterinaria BARF Buenos Aires",
    direccion: "Av. Corrientes 1234, CABA",
    telefono: "011-4567-8901",
    email: "info@barfba.com",
    horarios: "Lunes a Viernes: 9:00 - 19:00, Sábados: 9:00 - 14:00",
    especialidades: ["Nutrición BARF", "Medicina Preventiva", "Dermatología"],
    veterinarios: [
      { nombre: "Dr. María González", especialidad: "Nutrición BARF" },
      { nombre: "Dr. Carlos Rodríguez", especialidad: "Medicina General" },
      { nombre: "Dra. Ana Martínez", especialidad: "Dermatología" }
    ]
  },
  {
    nombre: "Veterinaria Natural Pet",
    direccion: "Av. Cabildo 5678, Belgrano",
    telefono: "011-4567-8902",
    email: "contacto@naturalpet.com",
    horarios: "Lunes a Sábado: 8:00 - 20:00",
    especialidades: ["Alimentación Natural", "Homeopatía", "Acupuntura"],
    veterinarios: [
      { nombre: "Dr. Luis Fernández", especialidad: "Alimentación Natural" },
      { nombre: "Dra. Patricia Silva", especialidad: "Homeopatía" }
    ]
  },
  {
    nombre: "Centro Veterinario Holístico",
    direccion: "Av. Rivadavia 9012, Caballito",
    telefono: "011-4567-8903",
    email: "info@holisticvet.com",
    horarios: "Lunes a Viernes: 10:00 - 18:00",
    especialidades: ["Medicina Holística", "Nutrición Natural", "Terapias Alternativas"],
    veterinarios: [
      { nombre: "Dr. Roberto López", especialidad: "Medicina Holística" },
      { nombre: "Dra. Carmen Díaz", especialidad: "Nutrición Natural" }
    ]
  },
  {
    nombre: "Clínica Veterinaria Integral",
    direccion: "Av. Santa Fe 3456, Palermo",
    telefono: "011-4567-8904",
    email: "info@vetintegral.com",
    horarios: "Lunes a Domingo: 24 horas",
    especialidades: ["Emergencias", "Cirugía", "Nutrición BARF", "Cardiología"],
    veterinarios: [
      { nombre: "Dr. Miguel Torres", especialidad: "Emergencias" },
      { nombre: "Dra. Laura Vega", especialidad: "Nutrición BARF" },
      { nombre: "Dr. Andrés Morales", especialidad: "Cardiología" }
    ]
  }
];

// Sample orders data
const ordersData = [
  {
    // Pet Information
    nombreMascota: "Luna",
    especie: "Perro",
    raza: "Golden Retriever",
    peso: 25.5,
    edad: "3 años",
    condicionFisica: "Excelente",
    comentario: "Muy activa, le encanta correr en el parque",
    
    // Order Details
    cantidadViandas: 30,
    deliveryMethod: "domicilio",
    
    // Delivery Information
    direccion: "Av. Corrientes 1234, Piso 5, Depto B",
    ciudad: "Buenos Aires",
    codigoPostal: "C1043AAZ",
    telefono: "011-4567-8901",
    
    // Contact Information
    nombreCompleto: "María González",
    email: "maria.gonzalez@email.com",
    
    // Status
    status: "confirmado",
    fechaConfirmacion: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
  },
  {
    // Pet Information
    nombreMascota: "Max",
    especie: "Perro",
    raza: "Pastor Alemán",
    peso: 35.0,
    edad: "5 años",
    condicionFisica: "Buena",
    comentario: "Tiene algunas alergias alimentarias, evitar pollo",
    
    // Order Details
    cantidadViandas: 45,
    deliveryMethod: "sucursal",
    
    // Branch Information
    sucursal: "Sucursal Palermo",
    
    // Contact Information
    nombreCompleto: "Carlos Rodríguez",
    email: "carlos.rodriguez@email.com",
    telefonoContacto: "011-4567-8902",
    
    // Status
    status: "pendiente"
  },
  {
    // Pet Information
    nombreMascota: "Mimi",
    especie: "Gato",
    raza: "Siamés",
    peso: 4.2,
    edad: "2 años",
    condicionFisica: "Excelente",
    comentario: "Gata muy selectiva con la comida",
    
    // Order Details
    cantidadViandas: 15,
    deliveryMethod: "domicilio",
    
    // Delivery Information
    direccion: "Av. Santa Fe 3456, Casa",
    ciudad: "Buenos Aires",
    codigoPostal: "C1425BGH",
    telefono: "011-4567-8903",
    
    // Contact Information
    nombreCompleto: "Ana Martínez",
    email: "ana.martinez@email.com",
    
    // Status
    status: "entregado",
    fechaConfirmacion: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
    fechaEntrega: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) // 5 days ago
  },
  {
    // Pet Information
    nombreMascota: "Rocky",
    especie: "Perro",
    raza: "Bulldog Francés",
    peso: 12.8,
    edad: "4 años",
    condicionFisica: "Necesita atención especial",
    comentario: "Problemas digestivos, necesita dieta especial",
    
    // Order Details
    cantidadViandas: 20,
    deliveryMethod: "domicilio",
    
    // Delivery Information
    direccion: "Av. Rivadavia 9012, Depto 3A",
    ciudad: "Buenos Aires",
    codigoPostal: "C1406GHI",
    telefono: "011-4567-8904",
    
    // Contact Information
    nombreCompleto: "Luis Fernández",
    email: "luis.fernandez@email.com",
    
    // Status
    status: "confirmado",
    fechaConfirmacion: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // 1 day ago
  },
  {
    // Pet Information
    nombreMascota: "Bella",
    especie: "Perro",
    raza: "Labrador",
    peso: 28.3,
    edad: "6 años",
    condicionFisica: "Regular",
    comentario: "Senior, necesita nutrición especial para articulaciones",
    
    // Order Details
    cantidadViandas: 35,
    deliveryMethod: "sucursal",
    
    // Branch Information
    sucursal: "Sucursal Belgrano",
    
    // Contact Information
    nombreCompleto: "Patricia Silva",
    email: "patricia.silva@email.com",
    telefonoContacto: "011-4567-8905",
    
    // Status
    status: "pendiente"
  },
  {
    // Pet Information
    nombreMascota: "Whiskers",
    especie: "Gato",
    raza: "Persa",
    peso: 5.1,
    edad: "7 años",
    condicionFisica: "En tratamiento veterinario",
    comentario: "En tratamiento por problemas renales",
    
    // Order Details
    cantidadViandas: 12,
    deliveryMethod: "domicilio",
    
    // Delivery Information
    direccion: "Av. Cabildo 5678, Torre 2, Piso 8",
    ciudad: "Buenos Aires",
    codigoPostal: "C1428ABC",
    telefono: "011-4567-8906",
    
    // Contact Information
    nombreCompleto: "Roberto López",
    email: "roberto.lopez@email.com",
    
    // Status
    status: "confirmado",
    fechaConfirmacion: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) // 3 days ago
  }
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    console.log('✅ Conectado a MongoDB');

    // Clear existing data
    await Veterinaria.deleteMany({});
    await Order.deleteMany({});
    console.log('🗑️  Datos existentes eliminados');

    // Insert sample veterinarias
    const insertedVeterinarias = await Veterinaria.insertMany(veterinariasData);
    console.log(`✅ ${insertedVeterinarias.length} veterinarias insertadas`);

    // Log the inserted veterinarias
    insertedVeterinarias.forEach(vet => {
      console.log(`   - ${vet.nombre} (${vet.veterinarios.length} veterinarios)`);
    });

    // Insert sample orders
    const insertedOrders = await Order.insertMany(ordersData);
    console.log(`\n✅ ${insertedOrders.length} pedidos insertados`);

    // Calculate depletion dates for confirmed orders
    for (const order of insertedOrders) {
      if (order.status === 'confirmado') {
        order.calculateDepletionDate();
        await order.save();
      }
    }

    // Log the inserted orders
    insertedOrders.forEach(order => {
      console.log(`   - ${order.nombreMascota} (${order.especie}) - ${order.status} - ${order.cantidadViandas} viandas`);
    });

    console.log('\n🎉 Base de datos inicializada exitosamente!');
    console.log(`📊 Resumen: ${insertedVeterinarias.length} veterinarias y ${insertedOrders.length} pedidos`);
    
  } catch (error) {
    console.error('❌ Error inicializando la base de datos:', error);
  } finally {
    // Close the connection
    await disconnectDB();
    console.log('🔌 Conexión a MongoDB cerrada');
  }
};

// Run the seeding function
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
