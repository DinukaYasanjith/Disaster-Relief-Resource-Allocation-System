const mongoose = require('mongoose');

const shelterSchema = new mongoose.Schema({
  name: { type: String, required: true },
  province: { type: String, required: true },
  district: { type: String, required: true },
  town: { type: String, required: true },
  capacity: { type: Number, required: true },
  address: { type: String, required: true },
  description: String,
});

module.exports = mongoose.model('Shelter', shelterSchema);
