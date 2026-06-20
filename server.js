const express = require('express');
const multer = require('multer');
const path = require('path');
const mysql = require('mysql2');

const app = express();
const PORT = 3000;

// 1. Connect to MySQL Database
const db = mysql.createPool({
    host: 'localhost',
    user: 'root',      // Default XAMPP username
    password: '',      // Default XAMPP password is empty
    database: 'bellstech_portal',
    waitForConnections: true,
    connectionLimit: 10
});

// Middleware to parse form data text fields (like course codes)
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// 2. Configure Multer File Storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname); // Adds timestamp to prevent duplicate names
    }
});
const upload = multer({ storage: storage });

// 3. Route: Handle File Upload & Save metadata to Database
app.post('/upload', upload.single('schoolFile'), (req, res) => {
    if (!req.file) {
        return res.status(400).send('No file uploaded.');
    }

    const filename = req.file.filename;
    const courseCode = req.body.courseCode.toUpperCase().trim(); // Collects course code from form

    const sql = "INSERT INTO school_files (filename, course_code) VALUES (?, ?)";
    db.query(sql, [filename, courseCode], (err, result) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).send("Error saving to database.");
        }
        res.redirect('/'); // Refresh homepage to show new file
    });
});

// 4. Route: Fetch files from Database instead of scanning the folder
app.get('/files', (req, res) => {
    const sql = "SELECT * FROM school_files ORDER BY upload_date DESC";
    db.query(sql, (err, results) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: "Database fetch failed" });
        }
        res.json(results); // Sends database rows back to frontend
    });
});

app.listen(PORT, () => {
    console.log(`BellsTech Backend running on http://localhost:${PORT}`);
});