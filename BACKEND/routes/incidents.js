const express = require('express');
const router = express.Router();
const Incident = require('../models/Incident');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// --- Multer setup for incident photos ---
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = 'uploads/incidents';
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    cb(null, 'incident-' + Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage: storage });

// --- Get all incidents ---
router.get('/', async (req, res) => {
  try {
    const incidents = await Incident.find();
    res.json(incidents);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Get incident by ID ---
router.get('/:id', async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ message: 'Incident not found' });
    res.json(incident);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Create new incident (with file upload!) ---
router.post('/', upload.array('photos', 5), async (req, res) => {
  const { province, district, town, date, time, description, contact } = req.body;
  const photoPaths = req.files ? req.files.map(f => f.path.replace(/\\/g, '/')) : [];
  const incident = new Incident({ province, district, town, date, time, description, contact, photos: photoPaths });

  try {
    const newIncident = await incident.save();
    res.status(201).json(newIncident);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// --- Update incident by ID ---
router.put('/:id', async (req, res) => {
  try {
    const updatedIncident = await Incident.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedIncident) return res.status(404).json({ message: 'Incident not found' });
    res.json(updatedIncident);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// --- Delete incident by ID ---
router.delete('/:id', async (req, res) => {
  try {
    const deletedIncident = await Incident.findByIdAndDelete(req.params.id);
    if (!deletedIncident) return res.status(404).json({ message: 'Incident not found' });
    res.json({ message: 'Incident deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
