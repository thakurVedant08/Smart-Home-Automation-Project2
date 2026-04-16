import mqtt from 'mqtt';

// MQTT over WebSockets
const MQTT_WS_URL = import.meta.env.VITE_MQTT_WS_URL || 'ws://broker.emqx.io:8083/mqtt';

export const connectMqtt = (onMessage) => {
  const client = mqtt.connect(MQTT_WS_URL);

  client.on('connect', () => {
    console.log('Frontend MQTT [WS] Connected');
    client.subscribe('home/device/status');
  });

  client.on('message', (topic, message) => {
    try {
      const data = JSON.parse(message.toString());
      if (typeof onMessage === 'function') {
         onMessage(topic, data);
      }
    } catch (e) {
      console.error('MQTT JSON Parse Error:', e);
    }
  });

  client.on('error', (err) => {
    console.error('MQTT Error:', err);
    client.end();
  });

  return client;
};
