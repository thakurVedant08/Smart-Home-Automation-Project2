const express = require('express');
const router = express.Router();
const Automation = require('../models/Automation');
const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    const token = req.header('Authorization')?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Access Denied' });
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET || 'smarthome_super_secret');
        next();
    } catch (err) { res.status(400).json({ error: 'Invalid Token' }); }
};

router.get('/', authMiddleware, async (req, res) => {
    const autos = await Automation.find({ userId: req.user.id });
    res.json(autos);
});

router.post('/', authMiddleware, async (req, res) => {
    const auto = new Automation({ ...req.body, userId: req.user.id });
    await auto.save();
    res.json(auto);
});

router.put('/:id', authMiddleware, async (req, res) => {
    const updated = await Automation.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, req.body, { new: true });
    res.json(updated);
});

router.delete('/:id', authMiddleware, async (req, res) => {
    await Automation.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ success: true });
});

module.exports = router;
