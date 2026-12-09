function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Mongoose validation (required fields, min/max, enums...)
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(', ') });
  }
  // bad ObjectId in a URL like /api/listings/abc
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id' });
  }
  // duplicate key (unique email)
  if (err.code === 11000) {
    return res.status(400).json({ message: 'That email is already registered' });
  }
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
}

module.exports = { notFound, errorHandler };
