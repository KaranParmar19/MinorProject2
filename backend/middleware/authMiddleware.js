const authMiddleware = (req, res, next) => {
  if (req.isAuthenticated()) {
    next();
  } else {
    res.status(401).json({ message: 'Please login with Google first' });
  }
};

module.exports = authMiddleware;
