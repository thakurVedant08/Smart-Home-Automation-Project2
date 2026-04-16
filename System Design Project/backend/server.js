const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');
const admin = require('firebase-admin');
const cron = require('node-cron');
const axios = require('axios');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

const connectDB = require('./database/connect');
connectDB();

const authRoutes = require('./routes/authRoutes');
const deviceRoutes = require('./routes/deviceRoutes');
const autoRoutes = require('./routes/automationRoutes');
const routineRoutes = require('./routes/routineRoutes');
const billingRoutes = require('./routes/billingRoutes');
const { initMQTT } = require('./mqttClient');
const { initScheduler } = require('./scheduler');

initMQTT();
initScheduler();

app.use('/api/auth', authRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/automations', autoRoutes);
app.use('/api/routines', routineRoutes);
app.use('/api/billing', billingRoutes);

// 🌍 Dynamic Weather Data (Open-Meteo Integration)
let latestWeather = { city: 'Detecting Location...', temp: '--', status: 'Updating' };

const mapWMOCode = (code) => {
    if (code <= 3) return "Sunny/Clear";
    if (code <= 48) return "Cloudy/Foggy";
    if (code <= 67) return "Rainy";
    if (code <= 77) return "Snowy";
    if (code <= 82) return "Showers";
    if (code <= 99) return "Thunderstorm";
    return "Variable";
};

const fetchWeatherByCoords = async (lat, lon) => {
    try {
        let city = latestWeather.city !== 'Detecting Location...' ? latestWeather.city : 'Nearby Area';
        try {
            const geoRes = await axios.get(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`, {
                headers: { 'User-Agent': 'SmartHomeHub/1.0' }
            });
            city = geoRes.data.address.city || geoRes.data.address.town || geoRes.data.address.village || 'Nearby Area';
        } catch (e) { console.warn('Geocoding failed'); }

        const weatherRes = await axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
        const { temperature, weathercode } = weatherRes.data.current_weather;

        latestWeather = { city, temp: `${Math.round(temperature)}°C`, status: mapWMOCode(weathercode) };
        console.log(`🌍 Open-Meteo Sync: ${latestWeather.city} - ${latestWeather.temp}`);
        return latestWeather;
    } catch (error) { return latestWeather; }
};

// Endpoints
app.get('/', (req, res) => res.json({ message: 'Smart Home Hub Server ONLINE', mode: isDemoMode ? 'DEMO' : 'PROD' }));
app.get('/location', (req, res) => res.json(latestWeather));
app.post('/sync-weather', async (req, res) => {
  const { lat, lon } = req.body;
  if (lat && lon) res.json(await fetchWeatherByCoords(lat, lon));
  else res.status(400).json({ error: 'Coordinates missing' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Smart Home Core Engine active on PORT ${PORT}`);
});
