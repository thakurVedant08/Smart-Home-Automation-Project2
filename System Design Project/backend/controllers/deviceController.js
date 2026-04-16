const client = require("../mqttClient");
// NOTE: firebase-admin should be initialized in server.js but we'll import it if needed
// For demonstration, let's assume we use shared db instance or mock

let mockDevices = [
  { id: 'light', name: 'Main Light', status: 'OFF', type: 'light', room: 'Living Room' },
  { id: 'fan', name: 'Smart Fan', status: 'OFF', type: 'fan', room: 'Kitchen' },
  { id: 'ac', name: 'AC Unit', status: 'OFF', type: 'ac', room: 'Bedroom' }
];

exports.getDevices = (req, res) => {
  res.json(mockDevices);
};

exports.controlDevice = (req, res) => {
  const { device, status } = req.body;
  if (!device || !status) return res.status(400).json({ error: "Insufficient command data" });

  // 1. Send MQTT Command via HiveMQ/EMQX
  client.publish("home/device/control", JSON.stringify({ device, status }));

  // 2. Sync to local state (for fast UI updates)
  const idx = mockDevices.findIndex(d => d.id === device);
  if (idx !== -1) mockDevices[idx].status = status;

  // 3. LOGGING (Professional Grade Requirement)
  // In real implementation, this would go to Firebase logs
  console.log(`📜 [HISTORY_LOG]: Device[${device.toUpperCase()}] status optimized to [${status}] at ${new Date().toISOString()}`);

  res.json({ success: true, message: `Broadcasting ${status} to ${device}` });
};
