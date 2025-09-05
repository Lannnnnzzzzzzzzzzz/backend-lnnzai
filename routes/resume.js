const express = require('express');
const Resume = require('../models/Resume');
const { generateResumePDF } = require('../utils/pdfGenerator');

const router = express.Router();

// POST /api/resume
router.post('/', async (req, res) => {
  try {
    const {
      personalInfo,
      education,
      experience,
      skills,
      summary
    } = req.body;
    
    if (!personalInfo || !personalInfo.name || !personalInfo.email) {
      return res.status(400).json({ 
        success: false, 
        error: 'Personal information with name and email is required' 
      });
    }
    
    // Create new resume document
    const resume = new Resume({
      personalInfo,
      education: education || [],
      experience: experience || [],
      skills: Array.isArray(skills) ? skills : (skills ? skills.split(',').map(skill => skill.trim()) : []),
      summary: summary || ''
    });
    
    await resume.save();
    
    // Generate PDF
    const pdfInfo = await generateResumePDF(resume.toObject());
    
    return res.json({
      success: true,
      resume: {
        id: resume._id,
        personalInfo: resume.personalInfo,
        education: resume.education,
        experience: resume.experience,
        skills: resume.skills,
        summary: resume.summary
      },
      downloadUrl: pdfInfo.downloadUrl,
      fileName: pdfInfo.fileName
    });
    
  } catch (error) {
    console.error('Error generating resume:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/resume/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const resume = await Resume.findById(id);
    
    if (!resume) {
      return res.status(404).json({ success: false, error: 'Resume not found' });
    }
    
    return res.json({
      success: true,
      resume: {
        id: resume._id,
        personalInfo: resume.personalInfo,
        education: resume.education,
        experience: resume.experience,
        skills: resume.skills,
        summary: resume.summary
      }
    });
    
  } catch (error) {
    console.error('Error fetching resume:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;