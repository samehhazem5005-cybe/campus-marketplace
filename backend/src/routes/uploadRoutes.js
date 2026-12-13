const express = require('express');
const upload = require('../middleware/upload');
const { protect } = require('../middleware/auth');

const router = express.Router();

// POST /api/upload   multipart form, field name "images", up to 5 files
router.post('/', protect, (req, res) => {
  upload.array('images', 5)(req, res, (err) => {
    if (err) {
      const messages = {
        LIMIT_FILE_SIZE: 'Each image must be 5 MB or smaller',
        LIMIT_FILE_COUNT: 'You can upload at most 5 images',
        LIMIT_UNEXPECTED_FILE: 'You can upload at most 5 images',
      };
      return res.status(400).json({ message: messages[err.code] || err.message });
    }
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No image was uploaded' });
    }
    const imageUrls = req.files.map((f) => '/uploads/' + f.filename);
    return res.status(201).json({ imageUrls });
  });
});

module.exports = router;
