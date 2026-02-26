const passport = require('passport');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Basic validation
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }

        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create the user
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
        });

        await newUser.save();

        // Log the user in directly after registration
        req.login(newUser, (err) => {
            if (err) {
                return res.status(500).json({ message: 'Error logging in after registration' });
            }
            return res.status(201).json({ message: 'Registration successful', user: newUser });
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Server error during registration' });
    }
};

exports.login = (req, res, next) => {
    passport.authenticate('local', (err, user, info) => {
        if (err) {
            return res.status(500).json({ message: 'Server error during login' });
        }
        if (!user) {
            return res.status(401).json({ message: info.message || 'Invalid email or password' });
        }

        req.login(user, (err) => {
            if (err) {
                return res.status(500).json({ message: 'Server error during login session initialization' });
            }
            return res.json({ message: 'Login successful', user });
        });
    })(req, res, next);
};
