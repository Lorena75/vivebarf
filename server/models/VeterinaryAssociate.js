const mongoose = require('mongoose');

const veterinaryAssociateSchema = new mongoose.Schema({
  // Información Personal
  nombreApellido: {
    type: String,
    required: true,
    trim: true
  },
  
  // Información de Contacto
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
  telefono: {
    type: String,
    required: true,
    trim: true
  },
  codigoPostal: {
    type: String,
    required: true,
    trim: true
  },
  
  // Horarios y Servicios
  horarioAtencion: {
    type: String,
    required: true,
    trim: true
  },
  atencionDomiciliaria: {
    type: Boolean,
    default: false
  },
  envioADomicilio: {
    type: Boolean,
    default: false
  },
  
  // Relación con Usuario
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
veterinaryAssociateSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Índices para búsquedas eficientes
veterinaryAssociateSchema.index({ nombreApellido: 1 });
veterinaryAssociateSchema.index({ ciudad: 1 });
veterinaryAssociateSchema.index({ provincia: 1 });

module.exports = mongoose.model('VeterinaryAssociate', veterinaryAssociateSchema);
