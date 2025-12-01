const mongoose = require('mongoose');

const petSchema = new mongoose.Schema({
  // Información Básica
  nombre: {
    type: String,
    required: true,
    trim: true
  },
  nombreCliente: {
    type: String,
    required: true,
    trim: true
  },
  
  // Relación con Cliente
  clienteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: true
  },
  
  // Información Física
  especie: {
    type: String,
    required: true,
    enum: ['Perro', 'Gato', 'Otro']
  },
  raza: {
    type: String,
    required: true,
    trim: true
  },
  edad: {
    type: String,
    required: true
  },
  peso: {
    type: Number,
    required: true,
    min: 0.1
  },
  sexo: {
    type: String,
    enum: ['Macho', 'Hembra'],
    required: true
  },
  color: {
    type: String,
    trim: true
  },
  tamano: {
    type: String,
    enum: ['Pequeño', 'Mediano', 'Grande', 'Gigante'],
    required: true
  },
  
  // Condiciones de Salud
  condicionFisica: {
    type: String,
    required: true,
    enum: ['Excelente', 'Buena', 'Regular', 'Necesita atención especial', 'En tratamiento veterinario']
  },
  condicionCorporal: {
    type: String,
    required: true,
    enum: ['Muy Delgado', 'Delgado', 'Óptimo', 'Sobrepeso', 'Obeso']
  },
  
  // Información Adicional
  foto: {
    type: String, // URL de la imagen
    default: null
  },
  chip: {
    type: Boolean,
    default: false
  },
  observaciones: {
    type: String,
    maxlength: 1000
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
petSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Método para calcular peso por vianda sugerida
petSchema.methods.calcularPesoPorVianda = function(precioCarneVacuna = 8000) {
  let porcentaje;
  
  // Determinar edad en años (asumiendo formato "X años" o "X meses")
  const edadTexto = this.edad.toLowerCase();
  let edadEnAnios;
  
  if (edadTexto.includes('mes')) {
    const meses = parseFloat(edadTexto.match(/\d+/)[0]);
    edadEnAnios = meses / 12;
  } else {
    edadEnAnios = parseFloat(edadTexto.match(/\d+/)[0]) || 0;
  }
  
  // Aplicar fórmula según edad y condición corporal
  if (edadEnAnios <= 1.5) {
    porcentaje = 3.5;
  } else {
    switch (this.condicionCorporal) {
      case 'Muy Delgado':
      case 'Delgado':
        porcentaje = 3.5;
        break;
      case 'Óptimo':
        porcentaje = 3.0;
        break;
      case 'Sobrepeso':
      case 'Obeso':
        porcentaje = 2.0;
        break;
      default:
        porcentaje = 3.0;
    }
  }
  
  const pesoPorVianda = (this.peso * porcentaje) / 100;
  const totalEstimado = pesoPorVianda * precioCarneVacuna;
  
  return {
    pesoPorVianda: Math.round(pesoPorVianda * 100) / 100,
    totalEstimado: Math.round(totalEstimado),
    porcentajeAplicado: porcentaje
  };
};

// Índices para búsquedas eficientes
petSchema.index({ nombre: 1 });
petSchema.index({ clienteId: 1 });
petSchema.index({ especie: 1 });
petSchema.index({ nombreCliente: 1 });

module.exports = mongoose.model('Pet', petSchema);
