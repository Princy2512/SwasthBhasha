module.exports = function(err, req, res, next) {
  console.error(err.stack);
  
  // Check for MongoDB validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => val.message);
    return res.status(400).json({ errors: messages });
  }
  
  // Check for MongoDB duplicate key error
  if (err.code === 11000) {
    return res.status(400).json({ msg: 'Duplicate field value entered' });
  }
  
  res.status(500).json({
    msg: 'Server Error',
    error: process.env.NODE_ENV === 'production' ? 'Something went wrong' : err.message
  });
};