const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Client = require('./models/Client');
const Veterinaria = require('./models/Veterinaria');
const Pet = require('./models/Pet');
require('dotenv').config();

const seedData = async () => {
  try {
    console.log('🌱 Iniciando seed de datos...');

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/vive-barf');
    console.log('✅ Conectado a MongoDB');

    // Create 3 Veterinary Clinics with branches and admin veterinarians
    const veterinarias = [
      {
        nombre: 'Veterinaria San Martín',
        direccion: 'Av. San Martín 1234, Centro',
        telefono: '+54 351 123-4567',
        email: 'info@vetsanmartin.com',
        horarios: 'Lunes a Viernes: 8:00-18:00, Sábados: 8:00-13:00',
        especialidades: ['Medicina General', 'Cirugía', 'Nutrición BARF', 'Dermatología'],
        veterinarios: [
          {
            nombre: 'Dr. Carlos Mendoza',
            especialidad: 'Medicina General y Nutrición BARF'
          },
          {
            nombre: 'Dra. Ana Rodríguez',
            especialidad: 'Cirugía y Traumatología'
          }
        ],
        activa: true
      },
      {
        nombre: 'Clínica Veterinaria Norte',
        direccion: 'Av. Colón 567, Barrio Norte',
        telefono: '+54 351 234-5678',
        email: 'contacto@clinicavetnorte.com',
        horarios: 'Lunes a Sábado: 9:00-19:00, Domingos: 10:00-14:00',
        especialidades: ['Emergencias 24hs', 'Cardiología', 'Nutrición BARF', 'Oncología'],
        veterinarios: [
          {
            nombre: 'Dr. Miguel Torres',
            especialidad: 'Cardiología y Emergencias'
          },
          {
            nombre: 'Dra. Laura Fernández',
            especialidad: 'Nutrición BARF y Medicina Preventiva'
          }
        ],
        activa: true
      },
      {
        nombre: 'Hospital Veterinario Sur',
        direccion: 'Bv. Los Alemanes 890, Barrio Sur',
        telefono: '+54 351 345-6789',
        email: 'administracion@hospvetSur.com',
        horarios: 'Lunes a Domingo: 24 horas',
        especialidades: ['Hospital 24hs', 'Cirugía Especializada', 'Diagnóstico por Imágenes', 'Nutrición BARF'],
        veterinarios: [
          {
            nombre: 'Dr. Roberto Silva',
            especialidad: 'Cirugía Especializada'
          },
          {
            nombre: 'Dra. Patricia López',
            especialidad: 'Diagnóstico por Imágenes y Nutrición'
          }
        ],
        activa: true
      }
    ];

    // Insert veterinary clinics
    const insertedVeterinarias = await Veterinaria.insertMany(veterinarias);
    console.log('✅ Veterinarias creadas:', insertedVeterinarias.length);

    // Create admin users for each veterinary clinic
    const adminUsers = [];
    for (let i = 0; i < insertedVeterinarias.length; i++) {
      const vet = insertedVeterinarias[i];
      const hashedPassword = await bcrypt.hash('VetAdmin123', 10);
      
      const adminUser = {
        nombreCompleto: `Admin ${vet.nombre}`,
        email: `admin${i + 1}@${vet.nombre.toLowerCase().replace(/\s+/g, '')}.com`,
        password: hashedPassword,
        tipoPermiso: 'Administrador',
        activo: true,
        veterinariaId: vet._id
      };
      
      adminUsers.push(adminUser);
    }

    const insertedAdmins = await User.insertMany(adminUsers);
    console.log('✅ Usuarios administradores creados:', insertedAdmins.length);

    // Create 3 example clients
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
        observacion: 'Interesado en dieta BARF para sus mascotas',
        activo: true
      },
      {
        nombreApellido: 'Ana Martínez',
        telefono: '+54 351 777-8899',
        email: 'ana.martinez@email.com',
        direccion: 'Bv. San Juan 789',
        ciudad: 'Córdoba',
        provincia: 'Córdoba',
        observacion: 'Tiene múltiples mascotas, muy cuidadosa',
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

    console.log('\n🎉 Seed de datos completado exitosamente!');
    console.log('\n📊 Resumen:');
    console.log(`- ${insertedVeterinarias.length} veterinarias creadas`);
    console.log(`- ${insertedAdmins.length} usuarios administradores creados`);
    console.log(`- ${insertedClients.length} clientes creados`);
    console.log(`- ${insertedPets.length} mascotas creadas`);

    console.log('\n👥 Credenciales de administradores:');
    insertedAdmins.forEach((admin, index) => {
      console.log(`- ${admin.email} / VetAdmin123`);
    });

    process.exit(0);

  } catch (error) {
    console.error('❌ Error en seed de datos:', error);
    process.exit(1);
  }
};

// Run seed if called directly
if (require.main === module) {
  seedData();
}

module.exports = seedData;
