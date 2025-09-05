const express = require('express');
const aiClient = require('../utils/aiClient');
const Quiz = require('../models/Quiz');

const router = express.Router();

// POST /api/teacher
router.post('/', async (req, res) => {
  try {
    const { topic } = req.body;
    
    if (!topic) {
      return res.status(400).json({ success: false, error: 'Topic is required' });
    }
    
    // Generate material from AI
    const material = await aiClient.generateTeachingMaterial(topic);
    
    // For demo purposes, we'll create a simple quiz
    // In a real implementation, you would parse the AI response to extract the quiz
    const quiz = new Quiz({
      topic,
      questions: [
        {
          question: `Apa itu ${topic}?`,
          options: [
            'Jawaban benar',
            'Jawaban salah 1',
            'Jawaban salah 2',
            'Jawaban salah 3'
          ],
          correctAnswer: 0
        },
        {
          question: `Mengapa ${topic} penting?`,
          options: [
            'Jawaban salah 1',
            'Jawaban benar',
            'Jawaban salah 2',
            'Jawaban salah 3'
          ],
          correctAnswer: 1
        },
        {
          question: `Kapan ${topic} pertama kali diperkenalkan?`,
          options: [
            'Jawaban salah 1',
            'Jawaban salah 2',
            'Jawaban benar',
            'Jawaban salah 3'
          ],
          correctAnswer: 2
        }
      ]
    });
    
    await quiz.save();
    
    return res.json({
      success: true,
      material,
      quiz: {
        id: quiz._id,
        topic: quiz.topic,
        questions: quiz.questions
      }
    });
    
  } catch (error) {
    console.error('Error generating teaching material:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;