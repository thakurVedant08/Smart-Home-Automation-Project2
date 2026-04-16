#include <ESP8266WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

// WiFi Configuration
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// MQTT Broker Configuration
const char* mqtt_server = "broker.emqx.io"; // Use your broker's address
const int mqtt_port = 1883;

// Topics
const char* topic_control = "home/device/control";
const char* topic_status = "home/device/status";

// Pins for devices
const int relay_light = D1;
const int relay_fan = D2;

WiFiClient espClient;
PubSubClient client(espClient);

void setup_wifi() {
  delay(10);
  Serial.println();
  Serial.print("Connecting to ");
  Serial.println(ssid);

  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("");
  Serial.println("WiFi connected");
  Serial.println("IP address: ");
  Serial.println(WiFi.localIP());
}

void callback(char* topic, byte* payload, unsigned int length) {
  Serial.print("Message arrived [");
  Serial.print(topic);
  Serial.print("] ");
  
  String msg = "";
  for (int i = 0; i < length; i++) {
    msg += (char)payload[i];
  }
  Serial.println(msg);

  // Parse JSON
  DynamicJsonDocument doc(256);
  DeserializationError error = deserializeJson(doc, msg);

  if (error) {
    Serial.print("deserializeJson() failed: ");
    Serial.println(error.c_str());
    return;
  }

  const char* device = doc["device"];
  const char* status = doc["status"];

  // Control Logic
  if (strcmp(device, "light") == 0) {
    if (strcmp(status, "ON") == 0) {
      digitalWrite(relay_light, LOW); // Relay active low usually
    } else {
      digitalWrite(relay_light, HIGH);
    }
  } else if (strcmp(device, "fan") == 0) {
    if (strcmp(status, "ON") == 0) {
      digitalWrite(relay_fan, LOW);
    } else {
      digitalWrite(relay_fan, HIGH);
    }
  }

  // Publish Status back
  publishStatus(device, status);
}

void publishStatus(const char* device, const char* status) {
  DynamicJsonDocument doc(256);
  doc["device"] = device;
  doc["status"] = status;
  
  char buffer[256];
  serializeJson(doc, buffer);
  client.publish(topic_status, buffer);
  Serial.print("Published status: ");
  Serial.println(buffer);
}

void reconnect() {
  while (!client.connected()) {
    Serial.print("Attempting MQTT connection...");
    // Create a random client ID
    String clientId = "ESP8266Client-";
    clientId += String(random(0xffff), HEX);
    
    if (client.connect(clientId.c_str())) {
      Serial.println("connected");
      client.subscribe(topic_control);
    } else {
      Serial.print("failed, rc=");
      Serial.print(client.state());
      Serial.println(" try again in 5 seconds");
      delay(5000);
    }
  }
}

void setup() {
  pinMode(relay_light, OUTPUT);
  pinMode(relay_fan, OUTPUT);
  digitalWrite(relay_light, HIGH); // Default OFF
  digitalWrite(relay_fan, HIGH); // Default OFF

  Serial.begin(115200);
  setup_wifi();
  client.setServer(mqtt_server, mqtt_port);
  client.setCallback(callback);
}

void loop() {
  if (!client.connected()) {
    reconnect();
  }
  client.loop();
}
