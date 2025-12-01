const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const Veterinaria = require('./models/Veterinaria');
const User = require('./models/User');
const Client = require('./models/Client');
const Pet = require('./models/Pet');

const seedProductionData = async () => {
  try {
    console.log('🌱 Iniciando seed de datos para PRODUCCIÓN...');
    
    // Connect to MongoDB Atlas
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado a MongoDB Atlas');

    // Clear existing data
    await Veterinaria.deleteMany({});
    await User.deleteMany({});
    await Client.deleteMany({});
    await Pet.deleteMany({});
    console.log('🗑️  Datos existentes eliminados');

    // Create 3 veterinary clinics
    const veterinarias = [
      {
        nombre: 'Veterinaria San Martín',
        direccion: 'Av. San Martín 1234, Centro',
        telefono: '+54 351 123-4567',
        email: 'info@veterinariasanmartin.com',
        ciudad: 'Córdoba',
        provincia: 'Córdoba',
        horarios: 'Lunes a Viernes: 8:00-20:00, Sábados: 8:00-14:00',
        servicios: ['Consultas generales', 'Cirugías', 'Nutrición BARF', 'Emergencias'],
        veterinarios: [
          { nombre: 'Dr. Carlos Mendoza', especialidad: 'Medicina General y Nutrición BARF' },
          { nombre: 'Dra. Ana Rodríguez', especialidad: 'Cirugía y Traumatología' }
        ],
        activa: true
      },
      {
        nombre: 'Clínica Veterinaria Norte',
        direccion: 'Av. Colón 5678, Barrio Norte',
        telefono: '+54 351 234-5678',
        email: 'contacto@clinicaveterinarianorte.com',
        ciudad: 'Córdoba',
        provincia: 'Córdoba',
        horarios: 'Lunes a Sábado: 9:00-19:00',
        servicios: ['Medicina preventiva', 'Dermatología', 'Nutrición especializada'],
        veterinarios: [
          { nombre: 'Dr. Miguel Torres', especialidad: 'Dermatología Veterinaria' },
          { nombre: 'Dra. Laura Gómez', especialidad: 'Medicina Preventiva' }
        ],
        activa: true
      },
      {
        nombre: 'Hospital Veterinario Sur',
        direccion: 'Av. Rafael Núñez 9012, Barrio Sur',
        telefono: '+54 351 345-6789',
        email: 'info@hospitalveterinariosur.com',
        ciudad: 'Córdoba',
        provincia: 'Córdoba',
        horarios: '24 horas',
        servicios: ['Emergencias 24hs', 'Cuidados intensivos', 'Cirugías complejas', 'Nutrición BARF'],
        veterinarios: [
          { nombre: 'Dr. Roberto Silva', especialidad: 'Medicina de Emergencias' },
          { nombre: 'Dra. Patricia López', especialidad: 'Cuidados Intensivos' }
        ],
        activa: true
      }
    ];

    const insertedVeterinarias = await Veterinaria.insertMany(veterinarias);
    console.log('✅ Veterinarias creadas:', insertedVeterinarias.length);

    // Create admin users for each veterinary clinic
    const adminUsers = [];
    const adminEmails = [
      'admin1@veterinariasanmartin.com',
      'admin2@clinicaveterinarianorte.com', 
      'admin3@hospitalveterinariosur.com'
    ];

    for (let i = 0; i < insertedVeterinarias.length; i++) {
      const vet = insertedVeterinarias[i];
      const adminUser = {
        nombreCompleto: `Admin ${vet.nombre}`,
        email: adminEmails[i],
        password: 'VetAdmin123',
        tipoPermiso: 'Administrador',
        activo: true,
        veterinariaId: vet._id
      };
      
      adminUsers.push(adminUser);
    }

    const insertedAdmins = await User.insertMany(adminUsers);
    console.log('✅ Usuarios administradores creados:', insertedAdmins.length);

    // Create example clients
    const clients = [
      {
        nombreApellido: 'Lorena Alvarez',
        telefono: '+54 351 111-2233',
        email: 'lorena.alvarez@email.com',
        direccion: 'Calle Falsa 123',
        ciudad: 'Córdoba',
        provincia: 'Córdoba',
        observacion: 'Cliente frecuente, muy responsable con las citas',
        activo: true
      },
      {
        nombreApellido: 'Carlos Mendoza',
        telefono: '+54 351 444-5566',
        email: 'carlos.mendoza@email.com',
        direccion: 'Av. Libertad 456',
        ciudad: 'Córdoba',
        provincia: 'Córdoba',
        observacion: 'Interesado en dieta BARF para perros grandes',
        activo: true
      },
      {
        nombreApellido: 'Ana Martínez',
        telefono: '+54 351 777-8899',
        email: 'ana.martinez@email.com',
        direccion: 'Calle Belgrano 789',
        ciudad: 'Córdoba',
        provincia: 'Córdoba',
        observacion: 'Tiene mascotas senior, requiere atención especial',
        activo: true
      }
    ];

    const insertedClients = await Client.insertMany(clients);
    console.log('✅ Clientes creados:', insertedClients.length);

    // Create pets for each client
    const pets = [
      // Pets for Lorena Alvarez
      {
        nombre: 'Luna',
        nombreCliente: 'Lorena Alvarez',
        especie: 'Perro',
        raza: 'Border Collie',
        edad: '3 años',
        peso: 18.5,
        sexo: 'Hembra',
        color: 'Negro y blanco',
        tamano: 'Mediano',
        condicionFisica: 'Excelente',
        clienteId: insertedClients[0]._id,
        condicionCorporal: 'Óptimo',
        observaciones: 'Muy activa, le encanta jugar con pelotas',
        activo: true
      },
      {
        nombre: 'Max',
        nombreCliente: 'Lorena Alvarez',
        especie: 'Perro',
        raza: 'Labrador',
        edad: '5 años',
        peso: 28.2,
        sexo: 'Macho',
        color: 'Chocolate',
        tamano: 'Grande',
        condicionFisica: 'Buena',
        clienteId: insertedClients[0]._id,
        condicionCorporal: 'Sobrepeso',
        observaciones: 'Necesita perder peso, muy tranquilo',
        activo: true
      },
      // Pets for Carlos Mendoza
      {
        nombre: 'Rocky',
        nombreCliente: 'Carlos Mendoza',
        especie: 'Perro',
        raza: 'Pastor Alemán',
        edad: '2 años',
        peso: 32.0,
        sexo: 'Macho',
        color: 'Negro y marrón',
        tamano: 'Grande',
        condicionFisica: 'Excelente',
        clienteId: insertedClients[1]._id,
        condicionCorporal: 'Óptimo',
        observaciones: 'Muy enérgico, excelente guardián',
        activo: true
      },
      {
        nombre: 'Simba',
        nombreCliente: 'Carlos Mendoza',
        especie: 'Gato',
        raza: 'Maine Coon',
        edad: '4 años',
        peso: 6.8,
        sexo: 'Macho',
        color: 'Naranja',
        tamano: 'Grande',
        condicionFisica: 'Buena',
        clienteId: insertedClients[1]._id,
        condicionCorporal: 'Delgado',
        observaciones: 'Necesita dieta especial, muy protector',
        activo: true
      },
      // Pets for Ana Martínez
      {
        nombre: 'Bella',
        nombreCliente: 'Ana Martínez',
        especie: 'Perro',
        raza: 'Golden Retriever',
        edad: '7 años',
        peso: 26.8,
        sexo: 'Hembra',
        color: 'Dorado claro',
        tamano: 'Grande',
        condicionFisica: 'Buena',
        clienteId: insertedClients[2]._id,
        condicionCorporal: 'Óptimo',
        observaciones: 'Senior, muy tranquila y obediente',
        activo: true
      },
      {
        nombre: 'Milo',
        nombreCliente: 'Ana Martínez',
        especie: 'Gato',
        raza: 'Mestizo',
        edad: '1 año',
        peso: 3.5,
        sexo: 'Macho',
        color: 'Atigrado',
        tamano: 'Pequeño',
        condicionFisica: 'Excelente',
        clienteId: insertedClients[2]._id,
        condicionCorporal: 'Delgado',
        observaciones: 'Joven, muy juguetón, necesita ganar peso',
        activo: true
      }
    ];

    const insertedPets = await Pet.insertMany(pets);
    console.log('✅ Mascotas creadas:', insertedPets.length);

    console.log('\n🎉 Seed de datos de PRODUCCIÓN completado exitosamente!');
    console.log('\n📊 Resumen:');
    console.log(`- ${insertedVeterinarias.length} veterinarias creadas`);
    console.log(`- ${insertedAdmins.length} usuarios administradores creados`);
    console.log(`- ${insertedClients.length} clientes creados`);
    console.log(`- ${insertedPets.length} mascotas creadas`);

    console.log('\n👥 Credenciales de administradores:');
    insertedAdmins.forEach((admin, index) => {
      console.log(`- ${admin.email} / VetAdmin123`);
    });

    console.log('\n🌐 Base de datos de producción lista para usar');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error en seed de datos de producción:', error);
    process.exit(1);
  }
};

seedProductionData();
