const Confession = require('../models/Confession');
const bcrypt = require('bcryptjs');

// Create a new confession
exports.createConfession = async (req, res) => {
  try {
    const { text, secretCode } = req.body;
    const userId = req.user.id;

    // Validate secret code (minimum 4 characters)
    if (!secretCode || secretCode.length < 4) {
      return res.status(400).json({ message: 'Secret code must be at least 4 characters' });
    }

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ message: 'Confession text is required' });
    }

    const hashedCode = await bcrypt.hash(secretCode, 10);

    const confession = new Confession({
      text: text.trim(),
      secretCode: hashedCode,
      userId,
    });

    await confession.save();
    res.status(201).json({ 
      message: 'Confession posted successfully', 
      confession 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all confessions
exports.getAllConfessions = async (req, res) => {
  try {
    const confessions = await Confession.find()
      .populate('userId', 'name picture email')
      .sort({ createdAt: -1 });
    
    res.status(200).json(confessions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single confession
exports.getConfession = async (req, res) => {
  try {
    const confession = await Confession.findById(req.params.id).populate('userId', 'name picture email');
    
    if (!confession) {
      return res.status(404).json({ message: 'Confession not found' });
    }

    res.status(200).json(confession);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update confession with secret code verification
exports.updateConfession = async (req, res) => {
  try {
    const { text, secretCode } = req.body;
    const confessionId = req.params.id;

    // Find confession
    const confession = await Confession.findById(confessionId);
    
    if (!confession) {
      return res.status(404).json({ message: 'Confession not found' });
    }

    // Verify secret code
    const isCodeValid = await bcrypt.compare(secretCode, confession.secretCode);
    
    if (!isCodeValid) {
      return res.status(401).json({ message: 'Invalid secret code' });
    }

    // Verify ownership
    if (confession.userId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'You can only edit your own confessions' });
    }

    // Update confession
    confession.text = text.trim();
    await confession.save();

    res.status(200).json({ 
      message: 'Confession updated successfully', 
      confession 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete confession with secret code verification
exports.deleteConfession = async (req, res) => {
  try {
    const { secretCode } = req.body;
    const confessionId = req.params.id;

    // Find confession
    const confession = await Confession.findById(confessionId);
    
    if (!confession) {
      return res.status(404).json({ message: 'Confession not found' });
    }

    // Verify secret code
    const isCodeValid = await bcrypt.compare(secretCode, confession.secretCode);
    
    if (!isCodeValid) {
      return res.status(401).json({ message: 'Invalid secret code' });
    }

    // Verify ownership
    if (confession.userId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own confessions' });
    }

    // Delete confession
    await Confession.findByIdAndDelete(confessionId);

    res.status(200).json({ message: 'Confession deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add reaction to confession
exports.addReaction = async (req, res) => {
  try {
    const { reactionType } = req.body;
    const confessionId = req.params.id;
    const userId = req.user.id;

    // Validate reaction type
    if (!['like', 'love', 'laugh'].includes(reactionType)) {
      return res.status(400).json({ message: 'Invalid reaction type' });
    }

    // Find confession
    const confession = await Confession.findById(confessionId);
    
    if (!confession) {
      return res.status(404).json({ message: 'Confession not found' });
    }

    // Check if user already reacted
    const existingReaction = confession.reactionDetails.find(
      r => r.userId.toString() === userId
    );

    if (existingReaction) {
      // Remove old reaction count
      confession.reactions[existingReaction.reactionType]--;
      
      // If same reaction, remove it
      if (existingReaction.reactionType === reactionType) {
        confession.reactionDetails = confession.reactionDetails.filter(
          r => r.userId.toString() !== userId
        );
      } else {
        // Replace with new reaction
        existingReaction.reactionType = reactionType;
        confession.reactions[reactionType]++;
      }
    } else {
      // Add new reaction
      confession.reactionDetails.push({ userId, reactionType });
      confession.reactions[reactionType]++;
    }

    await confession.save();

    res.status(200).json({ 
      message: 'Reaction added successfully', 
      reactions: confession.reactions 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
