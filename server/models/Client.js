const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  // Información Personal
  nombreApellido: {
    type: String,
    required: true,
    trim: true
  },
  telefono: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Email inválido']
  },
  
  // Información de Ubicación
  direccion: {
    type: String,
    required: true,
    trim: true
  },
  ciudad: {
    type: String,
    required: true,
    trim: true
  },
  provincia: {
    type: String,
    required: true,
    trim: true
  },
  
  // Observaciones
  observacion: {
    type: String,
    maxlength: 500
  },
  
  // Relación con Usuario (opcional - para clientes registrados)
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  
  // Estado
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

// Actualizar updatedAt antes de guardar
clientSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Índices para búsquedas eficientes
clientSchema.index({ email: 1 });
clientSchema.index({ nombreApellido: 1 });
clientSchema.index({ ciudad: 1 });

module.exports = mongoose.model('Client', clientSchema);
