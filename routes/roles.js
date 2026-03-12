var express = require('express');
var router = express.Router();
let roleModel = require('../schemas/roles');
let userModel = require('../schemas/users');

// 1) R: Get all roles
router.get('/', async function (req, res, next) {
    try {
        let data = await roleModel.find({ isDeleted: false });
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 1) R: Get role by ID
router.get('/:id', async function (req, res, next) {
    try {
        let id = req.params.id;
        let result = await roleModel.findOne({ _id: id, isDeleted: false });
        if (result) {
            res.json(result);
        } else {
            res.status(404).json({ message: "Role not found" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 4) Get all users for a specific role
router.get('/:id/users', async function (req, res, next) {
    try {
        const roleId = req.params.id;
        const role = await roleModel.findById(roleId);
        if (!role || role.isDeleted) {
            return res.status(404).json({ message: 'Role not found' });
        }
        const users = await userModel.find({ role: roleId, isDeleted: false }).populate('role');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 1) C: Create a new role
router.post('/', async function (req, res) {
    try {
        let newRole = new roleModel(req.body);
        await newRole.save();
        res.status(201).json(newRole);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// 1) U: Update a role by ID
router.put('/:id', async function (req, res) {
    try {
        let id = req.params.id;
        let result = await roleModel.findByIdAndUpdate(id, req.body, { new: true });
        if (result) {
            res.json(result);
        } else {
            res.status(404).json({ message: "Role not found" });
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// 1) D: Soft delete a role by ID
router.delete('/:id', async function (req, res) {
    try {
        let id = req.params.id;
        let result = await roleModel.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
        if (result) {
            res.json({ message: "Role soft deleted", role: result });
        } else {
            res.status(404).json({ message: "Role not found" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;