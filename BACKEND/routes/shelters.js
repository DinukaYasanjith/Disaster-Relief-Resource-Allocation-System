const express = require('express');
const router = express.Router();
const Shelter = require('../models/Shelter');

// GET all shelters
router.get('/', async (req, res) => {
  try {
    const shelters = await Shelter.find();
    res.json(shelters);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create new shelter
router.post('/', async (req, res) => {
  const { name, province, district, town, capacity, address, description } = req.body;
  // Basic validation
  if (!name || !province || !district || !town || !capacity || !address) {
    return res.status(400).json({ message: 'All required fields must be filled' });
  }
  const shelter = new Shelter({ name, province, district, town, capacity, address, description });
  try {
    const newShelter = await shelter.save();
    res.status(201).json(newShelter);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update shelter by ID
router.put('/:id', async (req, res) => {
  try {
    const updatedShelter = await Shelter.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedShelter) return res.status(404).json({ message: 'Shelter not found' });
    res.json(updatedShelter);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE shelter by ID
router.delete('/:id', async (req, res) => {
  try {
    const deletedShelter = await Shelter.findByIdAndDelete(req.params.id);
    if (!deletedShelter) return res.status(404).json({ message: 'Shelter not found' });
    res.json({ message: 'Shelter deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
