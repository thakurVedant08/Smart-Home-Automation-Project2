const express = require('express');
const router = express.Router();
const Routine = require('../models/Routine');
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
    const routines = await Routine.find({ userId: req.user.id });
    res.json(routines);
});

router.post('/', authMiddleware, async (req, res) => {
    const routine = new Routine({ ...req.body, userId: req.user.id });
    await routine.save();
    res.json(routine);
});

router.put('/:id', authMiddleware, async (req, res) => {
    const updated = await Routine.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, req.body, { new: true });
    res.json(updated);
});

router.delete('/:id', authMiddleware, async (req, res) => {
    await Routine.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ success: true });
});

module.exports = router;
