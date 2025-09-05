const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true
  },
  options: {
    type: [String],
    required: true,
    validate: [arrayLimit, '{PATH} must have at least 2 options']
  },
  correctAnswer: {
    type: Number,
    required: true,
    min: 0
  }
});

function arrayLimit(val) {
  return val.length >= 2;
}

const quizSchema = new mongoose.Schema({
  topic: {
    type: String,
    required: true
  },
  questions: [questionSchema],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Quiz', quizSchema);