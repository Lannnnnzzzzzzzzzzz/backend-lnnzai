require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

// Import routes
const dataCleanerRoutes = require('./routes/dataCleaner');
const mathTutorRoutes = require('./routes/mathTutor');
const teacherRoutes = require('./routes/teacher');
const chatRoutes = require('./routes/chat');
const resumeRoutes = require('./routes/resume');

// Initialize Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/data-cleaner', dataCleanerRoutes);
app.use('/api/math-tutor', mathTutorRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/resume', resumeRoutes);

// Health check
app.get('/api', (req, res) => {
  res.json({ message: 'LnnTools AI Hub API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));