const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  text: String,
  response: String,
  timestamp: { type: Date, default: Date.now },
  riskDetected: { type: Boolean, default: false }
});

module.exports = mongoose.model('Message', messageSchema);