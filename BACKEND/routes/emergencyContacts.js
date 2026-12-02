// routes/emergencyContacts.js
const express = require('express');
const router = express.Router();
const EmergencyContact = require('../models/EmergencyContact');

// Get all
router.get('/', async (req, res) => {
  const contacts = await EmergencyContact.find();
  res.json(contacts);
});

// Add new
router.post('/', async (req, res) => {
  const { name, phone, description } = req.body;
  const contact = new EmergencyContact({ name, phone, description });
  await contact.save();
  res.status(201).json(contact);
});

// Update
router.put('/:id', async (req, res) => {
  const contact = await EmergencyContact.findByIdAndUpdate(
    req.params.id, req.body, { new: true }
  );
  res.json(contact);
});

// Delete
router.delete('/:id', async (req, res) => {
  await EmergencyContact.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;
