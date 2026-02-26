const mongoose = require('mongoose');

const confessionSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
    },
    secretCode: {
      type: String,
      required: true,
      minlength: 4,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reactions: {
      like: {
        type: Number,
        default: 0,
      },
      love: {
        type: Number,
        default: 0,
      },
      laugh: {
        type: Number,
        default: 0,
      },
    },
    reactionDetails: [
      {
        userId: mongoose.Schema.Types.ObjectId,
        reactionType: {
          type: String,
          enum: ['like', 'love', 'laugh'],
        },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Confession', confessionSchema);
