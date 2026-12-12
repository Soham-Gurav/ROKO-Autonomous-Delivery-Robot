#include <ESP32Servo.h>

// Safe pins (avoiding GPIO 38 PSRAM pin)
const int testPins[] = {1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 21};
const int numPins = sizeof(testPins) / sizeof(testPins[0]);

Servo servos[18];

void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println("========================================");
  Serial.println("ESP32-S3 Safe All-Pin Servo Driver Starting...");
  Serial.println("========================================");

  for (int i = 0; i < numPins; i++) {
    servos[i].attach(testPins[i], 500, 2500);
  }
}

void loop() {
  neopixelWrite(RGB_BUILTIN, 0, 64, 0); // Green ON
  Serial.println("RGB GREEN - Sweeping all pins 0 -> 180");
  for (int pos = 0; pos <= 180; pos += 10) {
    for (int i = 0; i < numPins; i++) {
      servos[i].write(pos);
    }
    delay(30);
  }
  delay(500);

  neopixelWrite(RGB_BUILTIN, 0, 0, 0); // Green OFF
  Serial.println("RGB OFF - Sweeping all pins 180 -> 0");
  for (int pos = 180; pos >= 0; pos -= 10) {
    for (int i = 0; i < numPins; i++) {
      servos[i].write(pos);
    }
    delay(30);
  }
  delay(500);
}
