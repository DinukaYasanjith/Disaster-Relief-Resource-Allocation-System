const mongoose = require('mongoose');

const DisasterSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true,
    trim: true
  },
  description: { 
    type: String, 
    required: false, // Made optional to match frontend validation
    default: '',
    trim: true
  },
  province: { 
    type: String, 
    required: true,
    trim: true
  },
  district: { 
    type: String, 
    required: true,
    trim: true
  },
  town: { 
    type: String, 
    required: true,
    trim: true
  },
  date: { 
    type: String, 
    required: true 
  }, // You can change to Date type if needed
  time: { 
    type: String, 
    required: true 
  },
  type: { 
    type: String, 
    required: true,
    enum: ['flood', 'landslide', 'cyclone', 'earthquake', 'fire', 'drought', 'other'], // Added enum validation
    trim: true
  },
  photos: [{ 
    type: String 
  }], // Array of image file paths
}, {
  timestamps: true // Automatically add createdAt and updatedAt
});

// Add indexes for better query performance
DisasterSchema.index({ province: 1, district: 1, town: 1 });
DisasterSchema.index({ type: 1 });
DisasterSchema.index({ date: 1 });

module.exports = mongoose.model('Disaster', DisasterSchema);