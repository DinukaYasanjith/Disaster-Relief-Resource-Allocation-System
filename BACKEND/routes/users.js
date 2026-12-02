const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Admin = require('../models/Admin'); // For login cross-check

// ========== USER CRUD ROUTES ==========

// Register a new user (POST /api/users)
router.post('/', async (req, res) => {
  const user = new User({
    username: req.body.username,
    email: req.body.email,
    password: req.body.password,
    role: req.body.role || 'user' // Default role is "user"
  });
  try {
    const newUser = await user.save();
    res.status(201).json(newUser);
  } catch (err) {
    // Duplicate key error (username/email already exists)
    if (err.code === 11000) {
      return res.status(400).json({ message: "Username or email already exists!" });
    }
    res.status(400).json({ message: err.message });
  }
});

// Get all users (GET /api/users)
router.get('/', async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 🔥 Get all volunteers (GET /api/users/volunteers)
router.get('/volunteers', async (req, res) => {
  try {
    const volunteers = await User.find({ role: 'volunteer' });
    res.json(volunteers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get user by ID (GET /api/users/:id)
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update user by ID (PUT /api/users/:id)
router.put('/:id', async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedUser) return res.status(404).json({ message: 'User not found' });
    res.json(updatedUser);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete user by ID (DELETE /api/users/:id)
router.delete('/:id', async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);
    if (!deletedUser) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ========== LOGIN ROUTE ==========
// POST /api/users/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    // 1. Try users collection
    let user = await User.findOne({ username, password });

    // 2. If not found, try admins collection
    if (!user) {
      user = await Admin.findOne({ username, password });
    }

    // 3. If still not found, fail
    if (!user) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    // 4. Success: Send user info (never send password!)
    res.json({
      user: {
        _id: user._id,
        username: user.username,
        role: user.role,
        email: user.email,
      }
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
