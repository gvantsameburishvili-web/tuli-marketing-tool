
import express from 'express';
import multer from 'multer';
import path from 'path';
import { parseExcel } from '../services/excelParser.js';

const router = express.Router();

// Configure Multer for memory storage
const storage = multer.memoryStorage();

// File filter for .xlsx and .xls only
const fileFilter = (req, file, cb) => {
    const allowedMimeTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
        'application/vnd.ms-excel', // .xls
    ];

    const extname = path.extname(file.originalname).toLowerCase();

    if (allowedMimeTypes.includes(file.mimetype) || ['.xlsx', '.xls'].includes(extname)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only Excel files (.xlsx, .xls) are allowed.'), false);
    }
};

// Initialize upload middleware
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
    },
    fileFilter: fileFilter,
});

// POST /upload endpoint
router.post('/upload', (req, res, next) => {
    upload.single('file')(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            // A Multer error occurred when uploading.
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({ error: 'File too large. Maximum size is 10MB.' });
            }
            return res.status(400).json({ error: err.message });
        } else if (err) {
            // An unknown error occurred when uploading.
            return res.status(400).json({ error: err.message });
        }

        // Everything went fine.
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded.' });
        }

        const { originalname, size, mimetype, buffer } = req.file;

        try {
            // Parse the Excel file
            // Defaulting to 'facebook' for now as requested in the plan logic, 
            // or we could inspect the file structure, but the parser expects a platform.
            // Let's check if the user provided a platform in the body, otherwise default to facebook.
            // Note: req.body might not be populated if it's just a file upload without fields, 
            // but standard multipart/form-data handles it.
            const platform = req.body.platform || 'facebook';

            const parsedData = parseExcel(buffer, platform);

            res.status(200).json({
                message: 'File uploaded and parsed successfully',
                file: {
                    originalName: originalname,
                    size: size,
                    mimeType: mimetype,
                },
                parsedSummary: parsedData.summary,
                campaigns: parsedData.campaigns // Return full data to frontend
            });
        } catch (parseError) {
            console.error('Error parsing Excel:', parseError);
            return res.status(400).json({
                error: 'Failed to parse Excel file',
                details: parseError.message
            });
        }
    });
});

export default router;
