const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Serve static frontend files from the "public" folder
app.use(express.static('public'));
// Allow access to the uploads folder for downloading files
app.use('/uploads', express.static('uploads'));

// Configure where and how files are saved
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        // Keeps the original file name
        cb(null, file.originalname);
    }
});

const upload = multer({ storage: storage });

// Route 1: Handle File Upload
app.post('/upload', upload.single('schoolFile'), (req, res) => {
    if (!req.file) {
        return res.status(400).send('No file uploaded.');
    }
    // Redirect back to the homepage after successful upload
    res.redirect('/');
});

// Route 2: Get the list of all uploaded files
app.get('/files', (req, res) => {
    const uploadsFolder = path.join(__dirname, 'uploads');
    fs.readdir(uploadsFolder, (err, files) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to scan files' });
        }
        res.json(files);
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});