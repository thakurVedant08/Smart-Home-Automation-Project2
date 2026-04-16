# Database Architecture

## Firebase Firestore Structure

### Collection: `devices`
- **Document ID**: `light`, `fan`, `ac`
- **Fields**:
  - `name`: string
  - `status`: string ('ON' | 'OFF')
  - `lastUpdated`: timestamp
  - `type`: string

### Collection: `logs`
- **Fields**:
  - `device`: string
  - `status`: string
  - `timestamp`: serverTimestamp
  - `type`: string ('command_sent' | 'status_update')

### Collection: `users`
- **Fields**:
  - `email`: string
  - `displayName`: string
  - `role`: string ('admin' | 'user')

---

## MQTT Topics
- `home/device/control`: JSON payload `{"device": "light", "status": "ON"}`
- `home/device/status`: JSON payload `{"device": "light", "status": "ON"}` (Sent by ESP8266)
