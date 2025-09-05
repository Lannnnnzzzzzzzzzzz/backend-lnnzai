const express = require('express');
const aiClient = require('../utils/aiClient');

const router = express.Router();

// POST /api/math-tutor
router.post('/', async (req, res) => {
  try {
    const { question } = req.body;
    
    if (!question) {
      return res.status(400).json({ success: false, error: 'Question is required' });
    }
    
    // Get solution from AI
    const solution = await aiClient.solveMathProblem(question);
    
    return res.json({
      success: true,
      solution
    });
    
  } catch (error) {
    console.error('Error solving math problem:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;