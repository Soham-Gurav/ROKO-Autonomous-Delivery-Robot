// BTS7960 Motor Driver Sketch
// Pin mapping matched EXACTLY to your diagram:
// 1 (RPWM) -> D3
// 2 (LPWM) -> D6
// 3 (R_EN) -> D2 (Set to HIGH)
// 4 (L_EN) -> D5 (Set to HIGH)
// 5 (R_IS) -> D1 (Set to LOW)
// 6 (L_IS) -> D4 (Set to LOW)
// 7 (VCC)  -> Arduino 5V
// 8 (GND)  -> Arduino GND

const int RPWM = 3;  // BTS7960 Pin 1 -> Arduino D3
const int LPWM = 6;  // BTS7960 Pin 2 -> Arduino D6
const int R_EN = 2;  // BTS7960 Pin 3 -> Arduino D2
const int L_EN = 5;  // BTS7960 Pin 4 -> Arduino D5
const int R_IS = 1;  // BTS7960 Pin 5 -> Arduino D1
const int L_IS = 4;  // BTS7960 Pin 6 -> Arduino D4

void setup() {
  pinMode(R_EN, OUTPUT);
  pinMode(L_EN, OUTPUT);
  pinMode(RPWM, OUTPUT);
  pinMode(LPWM, OUTPUT);
  pinMode(R_IS, OUTPUT);
  pinMode(L_IS, OUTPUT);

  // Set Enable pins to HIGH
  digitalWrite(R_EN, HIGH);
  digitalWrite(L_EN, HIGH);

  // Set IS pins to LOW
  digitalWrite(R_IS, LOW);
  digitalWrite(L_IS, LOW);
}

void loop() {
  // 1. Clockwise Rotation (RPWM on D3)
  for (int i = 0; i <= 255; i += 10) {
    analogWrite(RPWM, i);
    analogWrite(LPWM, 0);
    delay(50);
  }
  delay(2000);

  // Stop
  analogWrite(RPWM, 0);
  analogWrite(LPWM, 0);
  delay(500);

  // 2. Counter-Clockwise Rotation (LPWM on D6)
  for (int i = 0; i <= 255; i += 10) {
    analogWrite(RPWM, 0);
    analogWrite(LPWM, i);
    delay(50);
  }
  delay(2000);

  // Stop
  analogWrite(RPWM, 0);
  analogWrite(LPWM, 0);
  delay(500);
}
