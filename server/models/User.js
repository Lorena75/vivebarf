const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Información Personal
  nombreCompleto: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Email inválido']
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  
  // Tipo de Usuario
  tipoPermiso: {
    type: String,
    enum: ['Cliente', 'Veterinario Asociado', 'Administrador'],
    default: 'Cliente'
  },
  
  // Información de Contacto (para clientes)
  telefono: {
    type: String,
    trim: true
  },
  direccion: {
    type: String,
    trim: true
  },
  ciudad: {
    type: String,
    trim: true
  },
  provincia: {
    type: String,
    trim: true
  },
  observacion: {
    type: String,
    maxlength: 500
  },
  
  // Estado del Usuario
  activo: {
    type: Boolean,
    default: true
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password antes de guardar
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Actualizar updatedAt antes de guardar
userSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Método para comparar contraseñas
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Método para obtener datos públicos del usuario
userSchema.methods.toPublicJSON = function() {
  return {
    id: this._id,
    nombreCompleto: this.nombreCompleto,
    email: this.email,
    tipoPermiso: this.tipoPermiso,
    telefono: this.telefono,
    direccion: this.direccion,
    ciudad: this.ciudad,
    provincia: this.provincia,
    observacion: this.observacion,
    activo: this.activo,
    createdAt: this.createdAt
  };
};

module.exports = mongoose.model('User', userSchema);
