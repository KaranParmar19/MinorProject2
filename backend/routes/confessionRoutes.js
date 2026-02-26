const express = require('express');
const router = express.Router();
const confessionController = require('../controllers/confessionController');
const authMiddleware = require('../middleware/authMiddleware');

// Create confession (requires authentication)
router.post('/', authMiddleware, confessionController.createConfession);

// Get all confessions (public)
router.get('/', confessionController.getAllConfessions);

// Get single confession (public)
router.get('/:id', confessionController.getConfession);

// Update confession (requires authentication and secret code)
router.put('/:id', authMiddleware, confessionController.updateConfession);

// Delete confession (requires authentication and secret code)
router.delete('/:id', authMiddleware, confessionController.deleteConfession);

// Add reaction to confession (requires authentication)
router.post('/:id/react', authMiddleware, confessionController.addReaction);

module.exports = router;
