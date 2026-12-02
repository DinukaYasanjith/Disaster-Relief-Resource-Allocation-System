const express = require('express');
const router = express.Router();
const multer = require('multer');
const Disaster = require('../models/Disaster');
const path = require('path');
const fs = require('fs');

// Set up storage for uploaded files
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = 'uploads/disasters';
    fs.mkdirSync(dir, { recursive: true }); // Ensure the directory exists
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    cb(null, 'disaster-' + Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage: storage });

// --- GET ALL DISASTERS ---
router.get('/', async (req, res) => {
  try {
    const disasters = await Disaster.find();
    res.json(disasters);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- GET SINGLE DISASTER ---
router.get('/:id', async (req, res) => {
  try {
    const disaster = await Disaster.findById(req.params.id);
    if (!disaster) {
      return res.status(404).json({ message: "Disaster not found" });
    }
    res.json(disaster);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- CREATE NEW DISASTER WITH PHOTOS ---
router.post('/', upload.array('photos', 5), async (req, res) => {
  // Debug: log form data and uploaded files
  console.log('BODY:', req.body);
  console.log('FILES:', req.files);

  const {
    title,
    description,
    province,
    district,
    town,
    date,
    time,
    type,
  } = req.body;

  // Get file paths for images (to store in MongoDB)
  const photoPaths = req.files ? req.files.map(f => f.path.replace(/\\/g, '/')) : [];

  // Validate required fields
  if (!title || !province || !district || !town || !date || !time || !type) {
    return res.status(400).json({ message: "All required fields must be filled." });
  }

  try {
    const disaster = new Disaster({
      title,
      description: description || '', // Make description optional
      province,
      district,
      town,
      date,
      time,
      type,
      photos: photoPaths,
    });
    const newDisaster = await disaster.save();
    res.status(201).json(newDisaster);
  } catch (err) {
    console.error("Error creating disaster:", err);
    res.status(400).json({ message: err.message });
  }
});

// --- UPDATE DISASTER 
router.put('/:id', upload.array('photos', 5), async (req, res) => {
  try {
    console.log('UPDATE BODY:', req.body);
    console.log('UPDATE FILES:', req.files);
    
    const {
      title,
      description,
      province,
      district,
      town,
      date,
      time,
      type,
    } = req.body;

    // Validate required fields
    if (!title || !province || !district || !town || !date || !time || !type) {
      return res.status(400).json({ message: "All required fields must be filled." });
    }

    // Find the existing disaster
    const existingDisaster = await Disaster.findById(req.params.id);
    if (!existingDisaster) {
      return res.status(404).json({ message: "Disaster not found" });
    }

    // Handle photo updates
    let photoPaths = existingDisaster.photos || []; // Keep existing photos by default
    
    // If new photos are uploaded, add them to existing photos
    if (req.files && req.files.length > 0) {
      const newPhotoPaths = req.files.map(f => f.path.replace(/\\/g, '/'));
      photoPaths = [...photoPaths, ...newPhotoPaths]; // Combine existing and new photos
    }

    // Update the disaster
    const updatedDisaster = await Disaster.findByIdAndUpdate(
      req.params.id,
      {
        title,
        description: description || '',
        province,
        district,
        town,
        date,
        time,
        type,
        photos: photoPaths,
      },
      { new: true, runValidators: true }
    );

    res.json(updatedDisaster);
  } catch (err) {
    console.error("Error updating disaster:", err);
    res.status(500).json({ message: err.message });
  }
});

// --- DELETE A DISASTER ---
router.delete('/:id', async (req, res) => {
  try {
    const disaster = await Disaster.findById(req.params.id);
    if (!disaster) {
      return res.status(404).json({ message: "Disaster not found" });
    }

    // Optional: Delete associated photo files from filesystem
    if (disaster.photos && disaster.photos.length > 0) {
      disaster.photos.forEach(photoPath => {
        try {
          if (fs.existsSync(photoPath)) {
            fs.unlinkSync(photoPath);
            console.log(`Deleted photo: ${photoPath}`);
          }
        } catch (err) {
          console.error(`Error deleting photo ${photoPath}:`, err);
        }
      });
    }

    await Disaster.findByIdAndDelete(req.params.id);
    res.json({ message: "Disaster deleted successfully" });
  } catch (err) {
    console.error("Error deleting disaster:", err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;