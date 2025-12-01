const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  // Información del cliente (estructura anidada)
  datosCliente: {
    nombreCompleto: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },
    telefono: {
      type: String,
      required: true,
      trim: true
    },
    direccion: {
      type: String,
      trim: true
    }
  },
  
  // Información de la mascota (estructura anidada)
  datosMascota: {
    nombre: {
      type: String,
      required: true,
      trim: true
    },
    especie: {
      type: String,
      required: true
    },
    raza: {
      type: String,
      trim: true
    },
    edad: {
      type: String,
      trim: true
    },
    peso: {
      type: Number,
      min: 0
    },
    sexo: {
      type: String,
      enum: ['Macho', 'Hembra']
    }
  },
  
  // Información del turno
  tipoConsulta: {
    type: String,
    required: true,
    enum: [
      'Consulta General',
      'Consulta Nutricional BARF',
      'Homeopatía',
      'Vacunación',
      'Desparasitación',
      'Control Nutricional',
      'Emergencia',
      'Seguimiento BARF',
      'Análisis Clínicos',
      'Cirugía',
      'Otro'
    ]
  },
  motivoConsulta: {
    type: String,
    required: true,
    trim: true
  },
  
  // Fechas y horarios
  fechaPreferida: {
    type: Date,
    required: true
  },
  horarioPreferido: {
    type: String,
    enum: ['Mañana', 'Tarde', 'Cualquier horario']
  },
  fechaAsignada: {
    type: Date,
    required: false
  },
  
  // Veterinaria
  veterinariaId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Veterinaria',
    required: false
  },
  veterinariaNombre: {
    type: String,
    required: false
  },
  
  // Estado del turno
  estado: {
    type: String,
    required: true,
    enum: ['pendiente', 'confirmado', 'completado', 'cancelado'],
    default: 'pendiente'
  },
  
  // Información adicional
  observaciones: {
    type: String,
    trim: true
  },
  
  // Seguimiento
  fechaSolicitud: {
    type: Date,
    default: Date.now
  },
  fechaConfirmacion: {
    type: Date
  },
  fechaCompletado: {
    type: Date
  },
  
  // Notas internas (solo para veterinarios/admin)
  notasInternas: {
    type: String,
    trim: true
  },
  
  // Urgencia
  esUrgente: {
    type: Boolean,
    default: false
  },
  
  // Precio estimado
  precioEstimado: {
    type: Number,
    min: 0
  },

  // Motivo de cancelación
  motivoCancelacion: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Índices para búsquedas eficientes
appointmentSchema.index({ 'datosCliente.email': 1, fechaSolicitud: -1 });
appointmentSchema.index({ estado: 1, fechaAsignada: 1 });
appointmentSchema.index({ veterinariaId: 1, fechaAsignada: 1 });
appointmentSchema.index({ fechaPreferida: 1, estado: 1 });

// Middleware para actualizar fechas
appointmentSchema.pre('save', function(next) {
  if (this.isModified('estado')) {
    if (this.estado === 'confirmado' && !this.fechaConfirmacion) {
      this.fechaConfirmacion = new Date();
    } else if (this.estado === 'completado' && !this.fechaCompletado) {
      this.fechaCompletado = new Date();
    }
  }
  next();
});

module.exports = mongoose.model('Appointment', appointmentSchema);
