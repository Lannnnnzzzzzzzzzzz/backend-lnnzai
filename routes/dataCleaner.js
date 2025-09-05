const express = require('express');
const multer = require('multer');
const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    const allowedTypes = ['.csv', '.xlsx', '.xls'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV and Excel files are allowed'));
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// POST /api/data-cleaner
router.post('/', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const fileExt = path.extname(req.file.originalname).toLowerCase();
    
    let workbook;
    
    if (fileExt === '.csv') {
      // Convert CSV to workbook
      workbook = XLSX.readFile(filePath, { type: 'file' });
    } else {
      // Read Excel file
      workbook = XLSX.readFile(filePath);
    }
    
    // Get first sheet
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    
    // Convert to JSON
    let data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    if (data.length === 0) {
      return res.status(400).json({ success: false, error: 'Empty file' });
    }
    
    // Process data
    // 1. Remove empty rows
    data = data.filter(row => row.some(cell => cell !== undefined && cell !== null && cell !== ''));
    
    // 2. Remove duplicates
    const seen = new Set();
    data = data.filter(row => {
      const rowString = JSON.stringify(row);
      if (seen.has(rowString)) {
        return false;
      }
      seen.add(rowString);
      return true;
    });
    
    // 3. Clean up data (replace empty cells with null)
    data = data.map(row => 
      row.map(cell => (cell === undefined || cell === null || cell === '' ? null : cell))
    );
    
    // Create new workbook with cleaned data
    const newWorkbook = XLSX.utils.book_new();
    const newWorksheet = XLSX.utils.aoa_to_sheet(data);
    XLSX.utils.book_append_sheet(newWorkbook, newWorksheet, 'Cleaned Data');
    
    // Generate output filename
    const outputFileName = `cleaned_${Date.now()}${fileExt}`;
    const outputFilePath = path.join(path.dirname(filePath), outputFileName);
    
    // Write the cleaned data to a new file
    if (fileExt === '.csv') {
      XLSX.writeFile(newWorkbook, outputFilePath, { bookType: 'csv' });
    } else {
      XLSX.writeFile(newWorkbook, outputFilePath);
    }
    
    // Return download URL
    return res.json({
      success: true,
      message: 'Data cleaned successfully',
      downloadUrl: `/uploads/${outputFileName}`,
      fileName: outputFileName
    });
    
  } catch (error) {
    console.error('Error cleaning data:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;