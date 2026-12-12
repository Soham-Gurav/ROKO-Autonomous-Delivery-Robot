/*
 * Simple SG90 Continuous Sweep Test for Arduino Uno
 * 
 * Wiring:
 * SG90 Red    -> Arduino 5V
 * SG90 Brown  -> Arduino GND
 * SG90 Yellow/Orange -> Arduino D9
 */

#include <Servo.h>

Servo myServo;
const int SERVO_PIN = 9;
const int LED_PIN = 13;

void setup() {
  Serial.begin(9600);
  pinMode(LED_PIN, OUTPUT);
  
  Serial.println("======================================");
  Serial.println("  SG90 Servo Continuous Test Starting ");
  Serial.println("======================================");
  
  myServo.attach(SERVO_PIN);
}

void loop() {
  Serial.println("Sweeping to 0 degrees...");
  digitalWrite(LED_PIN, HIGH);
  myServo.write(0);
  delay(1000);

  Serial.println("Sweeping to 90 degrees (Center)...");
  digitalWrite(LED_PIN, LOW);
  myServo.write(90);
  delay(1000);

  Serial.println("Sweeping to 180 degrees...");
  digitalWrite(LED_PIN, HIGH);
  myServo.write(180);
  delay(1000);

  Serial.println("Sweeping to 90 degrees (Center)...");
  digitalWrite(LED_PIN, LOW);
  myServo.write(90);
  delay(1000);
}
