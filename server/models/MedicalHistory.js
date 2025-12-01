const mongoose = require('mongoose');

const medicalHistorySchema = new mongoose.Schema({
  // Datos de la mascota
  mascotaNombre: {
    type: String,
    required: true,
    trim: true
  },
  mascotaEspecie: {
    type: String,
    required: true,
    enum: ['Canino', 'Felino', 'Otro']
  },
  mascotaRaza: {
    type: String,
    trim: true
  },
  mascotaEdad: {
    type: String,
    trim: true
  },
  mascotaPeso: {
    type: Number
  },
  
  // Datos del propietario
  propietarioNombre: {
    type: String,
    required: true,
    trim: true
  },
  propietarioEmail: {
    type: String,
    trim: true
  },
  propietarioTelefono: {
    type: String,
    trim: true
  },
  
  // Información de la Consulta
  fechaConsulta: {
    type: Date,
    required: true,
    default: Date.now
  },
  tipoConsulta: {
    type: String,
    enum: ['Consulta General', 'Vacunación', 'Control de Salud', 'Emergencia', 'Seguimiento', 'Consulta Nutricional BARF', 'Cirugía', 'Análisis Clínicos', 'Otro'],
    required: true
  },
  motivoConsulta: {
    type: String,
    maxlength: 500
  },
  
  // Examen Clínico
  temperatura: {
    type: String,
    trim: true
  },
  frecuenciaCardiaca: {
    type: String,
    trim: true
  },
  frecuenciaRespiratoria: {
    type: String,
    trim: true
  },
  condicionCorporal: {
    type: String,
    enum: ['Muy Delgado', 'Delgado', 'Óptimo', 'Sobrepeso', 'Obeso', '']
  },
  
  // Diagnóstico y Tratamiento
  diagnostico: {
    type: String,
    required: true,
    maxlength: 1000
  },
  tratamiento: {
    type: String,
    maxlength: 1000
  },
  
  // Medicamentos
  medicamentos: [{
    nombre: {
      type: String,
      required: true,
      trim: true
    },
    dosis: {
      type: String,
      trim: true
    },
    frecuencia: {
      type: String,
      trim: true
    },
    duracion: {
      type: String,
      trim: true
    }
  }],
  
  // Observaciones
  observaciones: {
    type: String,
    maxlength: 2000
  },
  
  // Entregas de dieta BARF asociadas a esta mascota
  entregasBarf: [{
    fechaEntrega: {
      type: Date,
      required: true,
      default: Date.now
    },
    cantidadViandas: {
      type: Number,
      required: true,
      min: 1
    },
    ingredientes: {
      type: String,
      maxlength: 1000
    },
    observacion: {
      type: String,
      maxlength: 500
    }
  }],
  
  // Próxima Cita
  proximaCita: {
    type: Date
  },
  
  // Veterinario
  veterinarioNombre: {
    type: String,
    trim: true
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
medicalHistorySchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Índices para búsquedas eficientes
medicalHistorySchema.index({ mascotaNombre: 1 });
medicalHistorySchema.index({ propietarioNombre: 1 });
medicalHistorySchema.index({ fechaConsulta: -1 });

module.exports = mongoose.model('MedicalHistory', medicalHistorySchema);