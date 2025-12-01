const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { connectDB } = require('../config/database');

const createAdminUser = async () => {
  try {
    // Conectar a la base de datos
    await connectDB();
    console.log('✅ Conectado a la base de datos');

    // Verificar si el usuario ya existe
    const existingUser = await User.findOne({ email: 'lorenadalvarez25@gmail.com' });
    
    if (existingUser) {
      console.log('👤 Usuario Lorena Alvarez ya existe. Actualizando contraseña...');
      
      // Actualizar contraseña
      const hashedPassword = await bcrypt.hash('Admin01', 12);
      existingUser.password = hashedPassword;
      existingUser.tipoPermiso = 'Administrador';
      await existingUser.save();
      
      console.log('✅ Contraseña actualizada exitosamente');
    } else {
      console.log('👤 Creando usuario administrador Lorena Alvarez...');
      
      // Crear hash de la contraseña
      const hashedPassword = await bcrypt.hash('Admin01', 12);
      
      // Crear nuevo usuario admin
      const adminUser = new User({
        nombreCompleto: 'Lorena Alvarez',
        email: 'lorenadalvarez25@gmail.com',
        password: hashedPassword,
        telefono: '+54 11 1234-5678',
        tipoPermiso: 'Administrador',
        activo: true,
        permisos: {
          gestionarUsuarios: true,
          gestionarClientes: true,
          gestionarMascotas: true,
          gestionarProductos: true,
          gestionarVeterinarias: true,
          verEstadisticas: true,
          gestionarPedidos: true,
          accederHistorialMedico: true
        }
      });

      await adminUser.save();
      console.log('✅ Usuario administrador creado exitosamente');
    }

    console.log('\n📋 Credenciales de acceso:');
    console.log('Email: lorenadalvarez25@gmail.com');
    console.log('Contraseña: Admin01');
    console.log('Rol: Administrador');
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error creando usuario administrador:', error);
    process.exit(1);
  }
};

// Ejecutar el script
createAdminUser();
