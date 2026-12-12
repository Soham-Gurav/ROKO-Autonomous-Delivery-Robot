// BTS7960 Motor Driver Sketch for ESP32-S3 DevKit
// Control Mode: 2-Pin PWM (R_EN and L_EN tied to 5V)
//
// Wiring:
//   BTS7960 RPWM (Pin 1) --> ESP32-S3 GPIO 18
//   BTS7960 LPWM (Pin 2) --> ESP32-S3 GPIO 17
//   BTS7960 R_EN (Pin 3) --> 5V (from Buck / 5V pin)
//   BTS7960 L_EN (Pin 4) --> 5V (from Buck / 5V pin)
//   BTS7960 VCC  (Pin 7) --> 5V (from Buck / 5V pin)
//   BTS7960 GND  (Pin 8) --> GND (Common Ground)

const int RPWM = 18;  // Forward PWM
const int LPWM = 17;  // Reverse PWM

void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println("========================================");
  Serial.println(" ESP32-S3 BTS7960 2-Wheel Driver Ready ");
  Serial.println("========================================");

  pinMode(RPWM, OUTPUT);
  pinMode(LPWM, OUTPUT);

  // Ensure motors start stopped
  analogWrite(RPWM, 0);
  analogWrite(LPWM, 0);
}

void loop() {
  // 1. FORWARD (Gradual ramp up, then run 3 seconds)
  Serial.println(">>> Moving FORWARD...");
  for (int speed = 0; speed <= 255; speed += 15) {
    analogWrite(RPWM, speed);
    analogWrite(LPWM, 0);
    delay(50);
  }
  delay(3000);

  // 2. STOP (2 seconds)
  Serial.println("--- Motor STOP ---");
  analogWrite(RPWM, 0);
  analogWrite(LPWM, 0);
  delay(2000);

  // 3. REVERSE (Gradual ramp up, then run 3 seconds)
  Serial.println("<<< Moving REVERSE...");
  for (int speed = 0; speed <= 255; speed += 15) {
    analogWrite(RPWM, 0);
    analogWrite(LPWM, speed);
    delay(50);
  }
  delay(3000);

  // 4. STOP (2 seconds)
  Serial.println("--- Motor STOP ---");
  analogWrite(RPWM, 0);
  analogWrite(LPWM, 0);
  delay(2000);
}
