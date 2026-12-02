const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

const app = express();
dotenv.config();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: 'http://localhost:3000', 
  credentials: true,               
}));

app.use(bodyParser.json());

app.use('/uploads', express.static('uploads'));

// ===== ROUTES =====
const userRoutes = require('./routes/users');
const adminRoutes = require('./routes/admins');
const disasterRoutes = require('./routes/disasters');
const shelterRoutes = require('./routes/shelters');
const incidentRoutes = require('./routes/incidents');
const emergencyContactRoutes = require('./routes/emergencyContacts');

// ===== USE ROUTES =====
app.use('/api/users', userRoutes);
app.use('/api/admins', adminRoutes);
app.use('/api/disasters', disasterRoutes);
app.use('/api/shelters', shelterRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/emergency-contacts', emergencyContactRoutes);

// ===== MONGODB CONNECTION =====
const URL = process.env.MONGODB_URL;

mongoose.connect(URL, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log("MongoDB database connection established successfully");
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });

// ===== API ROOT ENDPOINT =====
app.get('/', (req, res) => {
  res.send('Disaster Relief Resource Allocation API running!');
});

// ===== START SERVER =====
app.listen(PORT, () => {
  console.log(`Server is running on port: ${PORT}`);
});
