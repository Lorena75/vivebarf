const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  // Client Information (nested structure)
  datosCliente: {
    nombreCompleto: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      match: [/^\S+@\S+\.\S+$/, 'Email inválido']
    },
    telefono: {
      type: String,
      required: function() { return this.deliveryMethod === 'domicilio'; }
    },
    direccion: {
      type: String,
      required: function() { return this.deliveryMethod === 'domicilio'; }
    },
    ciudad: {
      type: String,
      required: function() { return this.deliveryMethod === 'domicilio'; }
    },
    codigoPostal: {
      type: String,
      required: function() { return this.deliveryMethod === 'domicilio'; }
    }
  },

  // Pet Information (nested structure)
  datosMascota: {
    nombre: {
      type: String,
      required: true,
      trim: true
    },
    especie: {
      type: String,
      required: true,
      enum: ['Canino', 'Felino', 'Otro']
    },
    raza: {
      type: String,
      required: true
    },
    peso: {
      type: Number,
      required: true,
      min: 0.1
    },
    edad: {
      type: String,
      required: true
    }
  },

  // Physical and Body Condition
  condicionFisica: {
    type: String,
    required: true,
    enum: ['Excelente', 'Buena', 'Regular', 'Necesita atención especial', 'En tratamiento veterinario']
  },
  condicionCorporal: {
    type: String,
    required: false,
    enum: ['Muy Delgado', 'Delgado', 'Óptimo', 'Sobrepeso', 'Obeso']
  },
  comentario: {
    type: String,
    maxlength: 500
  },

  // Order Details
  cantidadViandas: {
    type: Number,
    required: true,
    min: 1
  },
  
  costoTotal: {
    type: Number,
    default: 0
  },
  pesoTotal: {
    type: Number,
    default: 0
  },
  ingredientes: {
    type: String,
    maxlength: 1000
  },
  deliveryMethod: {
    type: String,
    required: true,
    enum: ['domicilio', 'sucursal']
  },

  // Branch Information (for pickup)
  sucursal: {
    type: String,
    required: function() { return this.deliveryMethod === 'sucursal'; }
  },
  telefonoContacto: {
    type: String,
    required: function() { return this.deliveryMethod === 'sucursal'; }
  },

  // Order Status and Tracking
  estado: {
    type: String,
    enum: ['pendiente', 'confirmado', 'entregado'],
    default: 'pendiente'
  },
  fechaEstimadaFinalizacion: {
    type: Date
  },
  diasDuracion: {
    type: Number
  },
  
  // Calculated Fields
  pesoPorViandaSugerida: {
    type: Number,
    default: 0
  },
  totalEstimado: {
    type: Number,
    default: 0
  },
  porcentajeAplicado: {
    type: Number,
    default: 0
  },

  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  fechaConfirmacion: {
    type: Date
  },
  fechaEntrega: {
    type: Date
  }
});

// Calculate estimated depletion date when order is confirmed
orderSchema.methods.calculateDepletionDate = function() {
  if (this.estado === 'confirmado' && this.cantidadViandas && this.datosMascota.peso) {
    // Basic calculation: assume 1 meal per day for every 10kg of weight
    const mealsPerDay = Math.max(1, Math.ceil(this.datosMascota.peso / 10));
    this.diasDuracion = Math.floor(this.cantidadViandas / mealsPerDay);
    
    const today = new Date();
    this.fechaEstimadaFinalizacion = new Date(today.getTime() + (this.diasDuracion * 24 * 60 * 60 * 1000));
  }
};

// Update the updatedAt field before saving
orderSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Order', orderSchema);
