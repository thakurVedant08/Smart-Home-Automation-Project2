#include <ESP8266WiFi.h>
#include <PubSubClient.h>

const char* ssid = "YOUR_WIFI";
const char* password = "PASSWORD";

WiFiClient espClient;
PubSubClient client(espClient);

int relayPin = D1;

void callback(char* topic, byte* payload, unsigned int length) {
  String msg = "";
  for (int i = 0; i < length; i++) {
    msg += (char)payload[i];
  }

  if (msg == "ON") digitalWrite(relayPin, HIGH);
  else digitalWrite(relayPin, LOW);
}

void setup() {
  pinMode(relayPin, OUTPUT);
  WiFi.begin(ssid, password);

  client.setServer("broker.hivemq.com", 1883);
  client.setCallback(callback);
}

void loop() {
  if (!client.connected()) {
    client.connect("ESP8266Client");
    client.subscribe("home/light");
  }
  client.loop();
}