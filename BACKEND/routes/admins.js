const express = require('express');
const router = express.Router();
const Admin = require('../models/Admin');

// GET all admins
router.get('/', async (req, res) => {
  try {
    const admins = await Admin.find({}, '-password'); // Don't send password!
    res.json(admins);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET admin by ID
router.get('/:id', async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id, '-password');
    if (!admin) return res.status(404).json({ message: 'Admin not found' });
    res.json(admin);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CREATE new admin
router.post('/', async (req, res) => {
  try {
    // You should hash password in production!
    const { username, password, email, adminLevel } = req.body;
    const admin = new Admin({
      username,
      password,
      email,
      adminLevel,
      role: 'admin'
    });
    await admin.save();
    res.status(201).json({ message: 'Admin created!' });
  } catch (err) {
    if (err.code === 11000) { // Duplicate error
      res.status(400).json({ message: 'Username or email already exists' });
    } else {
      res.status(400).json({ message: err.message });
    }
  }
});

// UPDATE admin by ID
router.put('/:id', async (req, res) => {
  try {
    const updates = req.body;
    // Don't allow role or password change here unless you want to!
    delete updates.password;
    delete updates.role;
    const admin = await Admin.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true, fields: '-password' });
    if (!admin) return res.status(404).json({ message: 'Admin not found' });
    res.json(admin);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE admin by ID
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Admin.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Admin not found' });
    res.json({ message: 'Admin deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
