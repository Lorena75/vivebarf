const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    trim: true
  },
  descripcion: {
    type: String,
    required: true
  },
  categoria: {
    type: String,
    required: true,
    enum: ['Viandas', 'Suplementos', 'Accesorios', 'Medicamentos', 'Otros']
  },
  precio: {
    type: Number,
    required: true,
    min: 0
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  unidadMedida: {
    type: String,
    required: true,
    enum: ['kg', 'g', 'unidad', 'ml', 'l']
  },
  activo: {
    type: Boolean,
    default: true
  },
  imagen: {
    type: String,
    default: null
  },
  especificaciones: {
    pesoMinimo: { type: Number, default: 0 },
    pesoMaximo: { type: Number, default: 100 },
    edadMinima: { type: Number, default: 0 },
    especies: [{
      type: String,
      enum: ['Perro', 'Gato', 'Ambos']
    }]
  },
  fechaCreacion: {
    type: Date,
    default: Date.now
  },
  fechaActualizacion: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Middleware para actualizar fechaActualizacion
productSchema.pre('save', function(next) {
  this.fechaActualizacion = new Date();
  next();
});

// Índices para búsquedas eficientes
productSchema.index({ nombre: 'text', descripcion: 'text' });
productSchema.index({ categoria: 1, activo: 1 });

module.exports = mongoose.model('Product', productSchema);
