const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  mascotaNombre: {
    type: String,
    required: true,
    trim: true
  },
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
  reminderDate: {
    type: Date,
    required: true
  },
  sent: {
    type: Boolean,
    default: false
  },
  sentAt: {
    type: Date
  }
}, {
  timestamps: true
});

reminderSchema.index({ reminderDate: 1, sent: 1 });

module.exports = mongoose.model('Reminder', reminderSchema);