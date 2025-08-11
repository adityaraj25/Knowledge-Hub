const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const fetchUser = require('../middlewares/fetchUser');

const router = express.Router();

// => Sign-up endpoint
router.post('/signup', [
    body('firstName').isLength({ min: 1, max: 20 }),
    body('lastName').isLength({ min: 1, max: 20 }),
    body('email').isEmail(),
    body('password').isLength({ min: 5 }),
    body('accountType')
        .isIn(['creator', 'learner'])
        .withMessage('Account type must be either creator or learner')
] , async (req, res) => {
    const validationErrors = validationResult(req);

    if(!validationErrors.isEmpty()) {
        return res.status(400).json({ errors: validationErrors.array() });
    }

    try {
        const { firstName, lastName, email, password, accountType } = req.body;

        const existing = await User.findOne({ email });
        if(existing)
            return res.status(400).json({
                message: "An account with same email address already exists"
            });
        
        const salt = await bcrypt.genSalt(10);
        const hashed = await bcrypt.hash(password, salt);
        const user = await User.create({
            firstName,
            lastName,
            email,
            password: hashed,
            accountType
        });

        const token = jwt.sign({ id: user._id, accountType: user.accountType }, process.env.JWT_SECRET, { expiresIn: '10d' });
        res.setHeader('Access-Control-Expose-Headers', 'auth-token');
        res.setHeader('auth-token', token);
        res.status(201).json({
            id: user._id,
            firstName,
            lastName,
            email,
            accountType
        });
    } catch(err) {
        console.error({ error: err.message });

        res.status(500).json({
            message: 'Internal Server Error',
            error: err.message
        });
    }
});

// => Login endpoint
router.post('/login', [
    body('email').isEmail(),
    body('password').isLength({ min: 5 })
], async (req, res) => {
    const validationErrors = validationResult(req);

    if(!validationErrors.isEmpty()) {
        return res.status(400).json({ errors: validationErrors.array() });
    }

    try {
        const { email, password } = req.body;

        let user = await User.findOne({ email: email });
        
        if(!user) {
            return res.status(400).json({ message: 'Invalid Credentials' });
        }

        const passwordComparision = await bcrypt.compare(password, user.password);

        if(!passwordComparision) {
            return res.status(400).json({ message: "Invalid Credentials" });
        }

        const token = jwt.sign({ id: user._id, accountType: user.accountType }, process.env.JWT_SECRET, { expiresIn: '10d' });
        res.setHeader('Access-Control-Expose-Headers', 'auth-token');
        res.setHeader('auth-token', token);

        res.status(200).json({
            message: "User Logged In Successfully",
            id: user._id,
            email: email,
            firstName: user.firstName,
            lastName: user.lastName,
            accountType: user.accountType
        });
    } catch (err) {
        console.error({ error: err.message });
        res.status(500).json({
            message: "Internal Server Error",
            error: err.message
        });
    }
});

// => Get the user details end-point: Get signed-in user details using GET request
router.get('/getuser', fetchUser, async (req, res) => {
    try {
        let userId = req.user.id;
        const user = await User.findById(userId).select('-password');

        res.status(200).json(user);
    } catch(err) {
        console.error({ error: err.message });
        res.status(500).json({
            message: "Internal Server Error",
            error: err.message
        });
    }
});

module.exports = router;
