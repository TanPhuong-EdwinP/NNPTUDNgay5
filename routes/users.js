var express = require('express');
var router = express.Router();
let userModel = require('../schemas/users');

/* GET users listing. */
// 1) R: Get all users
router.get('/', async function (req, res, next) {
    try {
        // Populate role details, but exclude password from the result
        let data = await userModel.find({ isDeleted: false }, '-password').populate('role');
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 1) R: Get user by ID
router.get('/:id', async function (req, res, next) {
    try {
        let id = req.params.id;
        let result = await userModel.findOne({ _id: id, isDeleted: false }, '-password').populate('role');
        if (result) {
            res.json(result);
        } else {
            res.status(404).json({ message: "User not found" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 1) C: Create a new user
// Note: In a real app, password should be hashed before saving.
router.post('/', async function (req, res) {
    try {
        const { username, password, email, role } = req.body;

        if (!username || !password || !email || !role) {
            return res.status(400).json({ message: "Username, password, email, and role are required." });
        }

        let newUser = new userModel(req.body);
        await newUser.save();
        
        // Don't send password back
        newUser.password = undefined;

        res.status(201).json(newUser);
    } catch (error) {
        // Handle duplicate key errors
        if (error.code === 11000) {
            return res.status(409).json({ message: "Username or email already exists." });
        }
        res.status(400).json({ message: error.message });
    }
});

// 1) U: Update a user by ID
router.put('/:id', async function (req, res) {
    try {
        let id = req.params.id;
        // Prevent password from being updated this way
        delete req.body.password; 
        
        let result = await userModel.findByIdAndUpdate(id, req.body, { new: true }).select('-password');
        if (result) {
            res.json(result);
        } else {
            res.status(404).json({ message: "User not found" });
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// 1) D: Soft delete a user by ID
router.delete('/:id', async function (req, res) {
    try {
        let id = req.params.id;
        let result = await userModel.findByIdAndUpdate(id, { isDeleted: true }, { new: true }).select('-password');
        if (result) {
            res.json({ message: "User soft deleted", user: result });
        } else {
            res.status(404).json({ message: "User not found" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2) Enable user status
router.post('/enable', async function (req, res) {
    try {
        const { email, username } = req.body;
        if (!email || !username) {
            return res.status(400).json({ message: "Email and username are required" });
        }

        const user = await userModel.findOneAndUpdate(
            { email: email, username: username, isDeleted: false },
            { status: true },
            { new: true }
        ).select('-password');
        
        if (user) {
            res.json({ message: "User enabled successfully", user });
        } else {
            res.status(404).json({ message: "User not found or information incorrect" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3) Disable user status
router.post('/disable', async function (req, res) {
    try {
        const { email, username } = req.body;
        if (!email || !username) {
            return res.status(400).json({ message: "Email and username are required" });
        }

        const user = await userModel.findOneAndUpdate(
            { email: email, username: username, isDeleted: false },
            { status: false },
            { new: true }
        ).select('-password');
        
        if (user) {
            res.json({ message: "User disabled successfully", user });
        } else {
            res.status(404).json({ message: "User not found or information incorrect" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
