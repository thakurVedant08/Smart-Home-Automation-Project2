const express = require('express');
const router = express.Router();
const Device = require('../models/Device');
const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    const token = req.header('Authorization')?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Access Denied' });
    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET || 'smarthome_super_secret');
        req.user = verified;
        next();
    } catch (err) {
        res.status(400).json({ error: 'Invalid Token' });
    }
};

router.get('/', authMiddleware, async (req, res) => {
    const devices = await Device.find({ userId: req.user.id });
    res.json(devices);
});

router.post('/', authMiddleware, async (req, res) => {
    const device = new Device({ ...req.body, userId: req.user.id });
    await device.save();
    res.json(device);
});

router.put('/:id', authMiddleware, async (req, res) => {
    const updated = await Device.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, req.body, { new: true });
    res.json(updated);
});

router.delete('/:id', authMiddleware, async (req, res) => {
    await Device.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ success: true });
});

module.exports = router;
