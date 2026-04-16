const express = require('express');
const router = express.Router();
const Device = require('../models/Device');
const axios = require('axios');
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
    try {
        const devices = await Device.find({ userId: req.user.id });
        let totalPower = 0;
        devices.forEach(d => {
            if (d.status === 'ON') totalPower += d.powerRating;
        });

        // Convert watts to kWh for daily (assuming 12h average ON time for simplicity in simulaton)
        const dailyKWh = (totalPower * 12) / 1000;
        
        let currency = 'INR';
        let rate = 7; // Average ₹7 per unit
        
        try {
            // Get location (with timeout to prevent freezing the dashboard on 0)
            const locRes = await axios.get('http://ip-api.com/json/', { timeout: 2000 });
            if (locRes.data.countryCode === 'US') {
                currency = 'USD'; rate = 0.15;
            } else if (locRes.data.countryCode === 'UK') {
                currency = 'GBP'; rate = 0.25;
            } else if (locRes.data.countryCode !== 'IN') {
                currency = locRes.data.currency || 'USD'; rate = 0.20;
            }
        } catch (e) {
            console.log("IP API failed, using defaults");
        }

        const dailyCost = dailyKWh * rate;
        const monthlyCost = dailyCost * 30;

        res.json({
            dailyUsageKWh: dailyKWh.toFixed(2),
            dailyCost: dailyCost.toFixed(2),
            monthlyEstimated: monthlyCost.toFixed(2),
            currency: currency
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
