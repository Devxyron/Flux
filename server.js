const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// ============ MIDDLEWARE ============
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// ============ ENSURE UPLOADS FOLDER EXISTS ============
const uploadDir = './uploads';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// ============ MULTER CONFIGURATION ============
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        const name = path.basename(file.originalname, ext);
        const safeName = name.replace(/[^a-zA-Z0-9]/g, '_');
        const timestamp = Date.now();
        cb(null, `${timestamp}_${safeName}${ext}`);
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 100 * 1024 * 1024 // 100MB
    }
});

// ============ UPLOAD ENDPOINT ============
app.post('/upload', upload.single('file'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const host = req.get('host');
        const protocol = req.protocol;
        const filename = req.file.filename;

        // Clean URL — no /uploads/ in the link
        const fileUrl = `${protocol}://${host}/${filename}`;

        console.log(`✅ File uploaded: ${filename}`);

        res.json({
            success: true,
            url: fileUrl,
            filename: filename
        });

    } catch (err) {
        console.error('Upload error:', err);
        res.status(500).json({ error: 'Upload failed' });
    }
});

// ============ SERVE FILES (Clean URL) ============
app.get('/:filename', (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(uploadDir, filename);

    if (fs.existsSync(filePath)) {
        res.sendFile(path.resolve(filePath));
    } else {
        res.status(404).send('File not found');
    }
});

// ============ HEALTH CHECK ============
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'Flux Uploader',
        poweredBy: 'Dark Heart ❤️',
        quantix: 'Quantix Tech'
    });
});

// ============ START SERVER ============
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════╗
║                                   ║
║   🔥  FLUX UPLOADER  🔥           ║
║                                   ║
║   🌐 http://localhost:${PORT}     ║
║   📁 Uploads: ./uploads/          ║
║   📦 Max size: 100MB              ║
║   🔗 Clean URLs: domain.com/file  ║
║                                   ║
║   Made with 💕 by Dark Heart      ║
║   Powered by Quantix Tech         ║
║                                   ║
╚═══════════════════════════════════╝
    `);
});

