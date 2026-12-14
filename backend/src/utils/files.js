const fs = require('fs');
const path = require('path');
const { uploadDir } = require('../middleware/upload');

exports.deleteLocalImages = (urls = []) => {
  urls.forEach((url) => {
    if (typeof url !== 'string' || !url.startsWith('/uploads/')) return;
    const file = path.join(uploadDir, path.basename(url));
    fs.unlink(file, () => {});
  });
};
