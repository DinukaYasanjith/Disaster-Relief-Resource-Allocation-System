const mongoose = require('mongoose');
const EmergencyContactSchema = new mongoose.Schema({
  name: String,
  phone: String,
  description: String, // <-- add this!
});
module.exports = mongoose.model('EmergencyContact', EmergencyContactSchema);
