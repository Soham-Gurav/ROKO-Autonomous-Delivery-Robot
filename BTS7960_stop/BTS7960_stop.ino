// BTS7960 Motor Driver - STOP Sketch
// Safely turns off all PWM signals and disables motor driver half-bridges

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

  // Turn off all outputs & disable driver
  analogWrite(RPWM, 0);
  analogWrite(LPWM, 0);
  digitalWrite(R_EN, LOW);
  digitalWrite(L_EN, LOW);
  digitalWrite(R_IS, LOW);
  digitalWrite(L_IS, LOW);
}

void loop() {
  // Keep motor stopped
  analogWrite(RPWM, 0);
  analogWrite(LPWM, 0);
  digitalWrite(R_EN, LOW);
  digitalWrite(L_EN, LOW);
  delay(1000);
}
