const mongoose = require('mongoose');

const educationSchema = new mongoose.Schema({
  institution: String,
  degree: String,
  field: String,
  year: String
});

const experienceSchema = new mongoose.Schema({
  company: String,
  position: String,
  duration: String,
  description: String
});

const resumeSchema = new mongoose.Schema({
  personalInfo: {
    name: String,
    email: String,
    phone: String,
    address: String
  },
  education: [educationSchema],
  experience: [experienceSchema],
  skills: [String],
  summary: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Resume', resumeSchema);