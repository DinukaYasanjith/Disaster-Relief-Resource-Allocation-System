const mongoose = require('mongoose');

const IncidentSchema = new mongoose.Schema({
  province: String,
  district: String,
  town: String,
  date: String,
  time: String,
  description: String,
  contact: String, // Add contact field
  photos: [String], // Store photo file paths
});

module.exports = mongoose.model('Incident', IncidentSchema);
