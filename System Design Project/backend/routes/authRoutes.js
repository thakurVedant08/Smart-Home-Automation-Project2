const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Device = require('../models/Device');
const Routine = require('../models/Routine');
const Automation = require('../models/Automation');

const JWT_SECRET = process.env.JWT_SECRET || 'smarthome_super_secret';

router.post('/register', async (req, res) => {
    try {
        const email = req.body.email.toLowerCase();
        const { displayName, password } = req.body;
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ error: "Email already taken" });
        
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = new User({ displayName, email, password: hashedPassword });
        await user.save();

        await Device.insertMany([
            { userId: user._id, name: 'Living Room TV', type: 'tv', status: 'ON', room: 'Living', powerRating: 25 },
            { userId: user._id, name: 'AC Unit', type: 'ac', status: 'OFF', room: 'Bedroom', powerRating: 1200 },
            { userId: user._id, name: 'Main Lights', type: 'light', status: 'ON', room: 'Kitchen', powerRating: 15 },
            { userId: user._id, name: 'WiFi Router', type: 'wifi', status: 'ON', room: 'Entrance', powerRating: 5 }
        ]);

        await Routine.insertMany([
            { userId: user._id, name: 'Good Morning', time: '07:00 AM', actionCommand: 'morning', isActive: true, color: 'bg-orange-100 text-orange-600' },
            { userId: user._id, name: 'Leave Home', time: '08:30 AM', actionCommand: 'leave', isActive: false, color: 'bg-blue-100 text-blue-600' },
            { userId: user._id, name: 'Evening Relax', time: '06:00 PM', actionCommand: 'evening', isActive: true, color: 'bg-indigo-100 text-indigo-600' },
            { userId: user._id, name: 'Good Night', time: '11:00 PM', actionCommand: 'night', isActive: true, color: 'bg-slate-100 text-slate-600' }
        ]);

        await Automation.insertMany([
            { userId: user._id, triggerCondition: 'Temperature > 25°C', actionCommand: 'Turn on AC', status: 'Active' },
            { userId: user._id, triggerCondition: 'Motion in Hallway at Night', actionCommand: 'Turn on Hallway Lights', status: 'Active' },
            { userId: user._id, triggerCondition: 'Nobody home for 1 hr', actionCommand: 'Lock doors & turn off nodes', status: 'Paused' }
        ]);

        const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, user: { uid: user._id.toString(), email, displayName } });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/login', async (req, res) => {
    try {
        const email = req.body.email.toLowerCase();
        const { password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ error: "Invalid credentials" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

        const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, user: { uid: user._id.toString(), email, displayName: user.displayName } });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
