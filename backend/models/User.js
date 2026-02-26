const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    googleId: {
      type: String,
      unique: true,
      sparse: true, // Allow multiple nulls/undefined
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String, // Has to be optional because Google Auth users won't have one
    },
    name: {
      type: String,
      required: true,
    },
    picture: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
