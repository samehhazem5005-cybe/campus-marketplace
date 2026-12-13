const fs = require('fs');
const path = require('path');
const { uploadDir } = require('../middleware/upload');

// Deletes uploaded files that belong to this server (/uploads/...). External links are ignored.
exports.deleteLocalImages = (urls = []) => {
  urls.forEach((url) => {
    if (typeof url !== 'string' || !url.startsWith('/uploads/')) return;
    const file = path.join(uploadDir, path.basename(url));   // basename blocks ../ tricks
    fs.unlink(file, () => {});                                // ignore "file not found"
  });
};
