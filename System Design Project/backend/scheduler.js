const cron = require('node-cron');
const Routine = require('./models/Routine');
const { publishCommand } = require('./mqttClient');

const initScheduler = () => {
    // Check routines every minute
    cron.schedule('* * * * *', async () => {
        const now = new Date();
        // format time as HH:MM AM/PM
        const timeString = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        
        try {
            const routines = await Routine.find({ isActive: true, time: timeString });
            for (let r of routines) {
                console.log(`⏰ Executing Routine: ${r.name}`);
                // In a real system, you'd map the actionCommand to specific devices and use publishCommand
                // e.g., publishCommand('DEVICE_ID', 'ON');
            }
        } catch (err) {}
    });
    console.log('🕒 Automation Routine Scheduler Active (CRON)');
};

module.exports = { initScheduler };
