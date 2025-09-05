const express = require('express');
const aiClient = require('../utils/aiClient');
const ChatHistory = require('../models/ChatHistory');

const router = express.Router();

// POST /api/chat
router.post('/', async (req, res) => {
  try {
    const { message, userId = 'anonymous' } = req.body;
    
    if (!message) {
      return res.status(400).json({ success: false, error: 'Message is required' });
    }
    
    // Get response from AI
    const response = await aiClient.generateChatResponse(message);
    
    // Save chat history
    let chatHistory = await ChatHistory.findOne({ userId });
    
    if (!chatHistory) {
      chatHistory = new ChatHistory({
        userId,
        messages: []
      });
    }
    
    // Add user message and AI response to history
    chatHistory.messages.push({
      role: 'user',
      content: message
    });
    
    chatHistory.messages.push({
      role: 'assistant',
      content: response
    });
    
    await chatHistory.save();
    
    return res.json({
      success: true,
      response,
      messageId: chatHistory.messages[chatHistory.messages.length - 1]._id
    });
    
  } catch (error) {
    console.error('Error generating chat response:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/chat/history/:userId
router.get('/history/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const chatHistory = await ChatHistory.findOne({ userId });
    
    if (!chatHistory) {
      return res.json({
        success: true,
        messages: []
      });
    }
    
    return res.json({
      success: true,
      messages: chatHistory.messages
    });
    
  } catch (error) {
    console.error('Error fetching chat history:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;