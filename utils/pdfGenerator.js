const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

function generateResumePDF(resumeData) {
  return new Promise((resolve, reject) => {
    // Create a document
    const doc = new PDFDocument();
    
    // Create a unique filename
    const fileName = `resume_${Date.now()}.pdf`;
    const filePath = path.join(__dirname, '../uploads', fileName);
    
    // Pipe its output somewhere
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);
    
    // Set up the document
    doc.font('Helvetica-Bold');
    doc.fontSize(20);
    doc.text(resumeData.personalInfo.name, { align: 'center' });
    
    doc.font('Helvetica');
    doc.fontSize(10);
    doc.text(`${resumeData.personalInfo.email} | ${resumeData.personalInfo.phone} | ${resumeData.personalInfo.address}`, { align: 'center' });
    
    // Add a line break
    doc.moveDown();
    
    // Summary section
    if (resumeData.summary) {
      doc.font('Helvetica-Bold');
      doc.fontSize(14);
      doc.text('Ringkasan');
      
      doc.font('Helvetica');
      doc.fontSize(10);
      doc.text(resumeData.summary);
      doc.moveDown();
    }
    
    // Experience section
    if (resumeData.experience && resumeData.experience.length > 0) {
      doc.font('Helvetica-Bold');
      doc.fontSize(14);
      doc.text('Pengalaman Kerja');
      
      doc.font('Helvetica');
      doc.fontSize(10);
      resumeData.experience.forEach(exp => {
        doc.font('Helvetica-Bold');
        doc.text(`${exp.position} | ${exp.duration}`);
        doc.font('Helvetica');
        doc.text(exp.company);
        if (exp.description) {
          doc.text(exp.description);
        }
        doc.moveDown(0.5);
      });
    }
    
    // Education section
    if (resumeData.education && resumeData.education.length > 0) {
      doc.font('Helvetica-Bold');
      doc.fontSize(14);
      doc.text('Pendidikan');
      
      doc.font('Helvetica');
      doc.fontSize(10);
      resumeData.education.forEach(edu => {
        doc.font('Helvetica-Bold');
        doc.text(`${edu.degree} - ${edu.field} | ${edu.year}`);
        doc.font('Helvetica');
        doc.text(edu.institution);
        doc.moveDown(0.5);
      });
    }
    
    // Skills section
    if (resumeData.skills && resumeData.skills.length > 0) {
      doc.font('Helvetica-Bold');
      doc.fontSize(14);
      doc.text('Skills');
      
      doc.font('Helvetica');
      doc.fontSize(10);
      doc.text(resumeData.skills.join(', '));
    }
    
    // Finalize the PDF and end the stream
    doc.end();
    
    stream.on('finish', () => {
      resolve({
        fileName,
        filePath,
        downloadUrl: `/uploads/${fileName}`
      });
    });
    
    stream.on('error', (error) => {
      reject(error);
    });
  });
}

module.exports = { generateResumePDF };