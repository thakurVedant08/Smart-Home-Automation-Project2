const mqtt = require('mqtt');
const Device = require('./models/Device');

let client;
const initMQTT = () => {
    client = mqtt.connect(process.env.MQTT_BROKER || 'mqtt://broker.emqx.io');

    client.on('connect', () => {
        console.log('🔗 Connected to MQTT Broker Simulation');
        client.subscribe('smarthome/devices/#');
    });

    client.on('message', async (topic, message) => {
        try {
            const data = JSON.parse(message.toString());
            // topic: smarthome/devices/<deviceId>/status
            const parts = topic.split('/');
            if (parts.length === 4 && parts[3] === 'status') {
                const deviceId = parts[2];
                await Device.findByIdAndUpdate(deviceId, { status: data.status });
            }
        } catch (err) { }
    });
};

const publishCommand = (deviceId, command) => {
    if (client) {
        client.publish(`smarthome/devices/${deviceId}/command`, JSON.stringify({ command }));
    }
};

module.exports = { initMQTT, publishCommand };
