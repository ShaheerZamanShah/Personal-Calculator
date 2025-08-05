const mongoose = require('mongoose');

const calculationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Allow anonymous calculations
  },
  expression: {
    type: String,
    required: true
  },
  result: {
    type: String,
    required: true
  },
  operation: {
    type: String,
    required: true,
    enum: ['addition', 'subtraction', 'multiplication', 'division', 'percentage', 'square_root', 'power', 'other']
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Calculation', calculationSchema);
