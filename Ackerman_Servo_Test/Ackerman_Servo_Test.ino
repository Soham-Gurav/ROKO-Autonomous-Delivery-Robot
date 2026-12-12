/*
 * Ackerman Steering Servo Test & Calibration Sketch
 * 
 * Hardware Wiring:
 * -------------------------------------------------------------
 * SERVO PIN        -> ARDUINO / POWER SUPPLY CONNECTION
 * -------------------------------------------------------------
 * Signal (Yellow/Orange) -> Arduino Pin D9 (PWM Pin)
 * VCC    (Red)           -> External 5V-6V Power Supply (+) [Do NOT use Arduino 5V for high torque servos!]
 * GND    (Brown/Black)   -> External Power Supply (-) AND Arduino GND [COMMON GROUND IS REQUIRED!]
 * -------------------------------------------------------------
 * 
 * Instructions:
 * 1. Open Serial Monitor at 9600 baud (set to "Newline" or "Both NL & CR").
 * 2. Send commands:
 *    - 'C' : Center steering (Straight)
 *    - 'L' : Full Left turn
 *    - 'R' : Full Right turn
 *    - 'S' : Auto-sweep (test smooth linkage motion)
 *    - Enter any angle number between 0 and 180 to test exact position (e.g. 75, 90, 105)
 */

#include <Servo.h>

// --- Pin Definitions ---
const int SERVO_PIN = 9; // PWM pin for Servo Signal

// --- Ackerman Steering Mechanical Limits ---
// Adjust these angles based on your specific steering geometry to avoid servo binding!
const int STEER_CENTER = 90;     // Center position (degrees)
const int MAX_LEFT     = 45;     // Maximum left steering limit (degrees)
const int MAX_RIGHT    = 135;    // Maximum right steering limit (degrees)

// --- Software Trim Adjustment ---
// Adjust if your servo horn is slightly off-center on the mechanical linkage
int steerTrim = 0; // -15 to +15 degrees offset

Servo steeringServo;
int currentAngle = STEER_CENTER;

void setSteeringAngle(int angle) {
  // Constrain angle within safe mechanical boundaries
  int targetAngle = constrain(angle + steerTrim, MAX_LEFT, MAX_RIGHT);
  
  steeringServo.write(targetAngle);
  currentAngle = targetAngle;
  
  Serial.print("Steering Angle set to: ");
  Serial.print(targetAngle);
  Serial.print("° ");
  if (targetAngle == STEER_CENTER + steerTrim) Serial.println("(CENTER)");
  else if (targetAngle == MAX_LEFT) Serial.println("(FULL LEFT)");
  else if (targetAngle == MAX_RIGHT) Serial.println("(FULL RIGHT)");
  else Serial.println();
}

void autoSweepTest() {
  Serial.println("\n--- Starting Ackerman Steering Sweep Test ---");
  
  // Sweep Center to Full Left
  Serial.println("Moving to LEFT limit...");
  for (int pos = STEER_CENTER; pos >= MAX_LEFT; pos -= 1) {
    steeringServo.write(pos);
    delay(20);
  }
  delay(500);

  // Sweep Full Left to Full Right
  Serial.println("Sweeping to RIGHT limit...");
  for (int pos = MAX_LEFT; pos <= MAX_RIGHT; pos += 1) {
    steeringServo.write(pos);
    delay(20);
  }
  delay(500);

  // Return to Center
  Serial.println("Returning to CENTER...");
  for (int pos = MAX_RIGHT; pos >= STEER_CENTER; pos -= 1) {
    steeringServo.write(pos);
    delay(20);
  }
  delay(500);
  
  Serial.println("--- Sweep Test Complete ---\n");
}

void printMenu() {
  Serial.println("==============================================");
  Serial.println("      ACKERMAN STEERING SERVO TESTER          ");
  Serial.println("==============================================");
  Serial.println(" Commands:");
  Serial.println("  'C' - Center Steering (90 deg)");
  Serial.println("  'L' - Turn Full Left (" + String(MAX_LEFT) + " deg)");
  Serial.println("  'R' - Turn Full Right (" + String(MAX_RIGHT) + " deg)");
  Serial.println("  'S' - Perform Sweep Test");
  Serial.println("  'T+5' / 'T-5' - Adjust Trim (+/- 5 deg)");
  Serial.println("  Or type an exact angle (0 - 180)");
  Serial.println("==============================================");
}

void setup() {
  Serial.begin(9600);
  
  // Attach servo to pin 9
  steeringServo.attach(SERVO_PIN);
  
  // Initialize at center position
  setSteeringAngle(STEER_CENTER);
  
  delay(1000);
  printMenu();
}

void loop() {
  if (Serial.available() > 0) {
    String input = Serial.readStringUntil('\n');
    input.trim();
    input.toUpperCase();

    if (input.length() == 0) return;

    if (input == "C") {
      setSteeringAngle(STEER_CENTER);
    } else if (input == "L") {
      setSteeringAngle(MAX_LEFT);
    } else if (input == "R") {
      setSteeringAngle(MAX_RIGHT);
    } else if (input == "S") {
      autoSweepTest();
    } else if (input.startsWith("T")) {
      // Trim adjustment e.g., T+5 or T-5
      int trimChange = input.substring(1).toInt();
      steerTrim += trimChange;
      Serial.print("Updated Steering Trim offset: ");
      Serial.print(steerTrim);
      Serial.println("°");
      setSteeringAngle(currentAngle - steerTrim + steerTrim); // Refresh position
    } else {
      // Try parsing numeric angle input
      int target = input.toInt();
      if (target > 0 || input == "0") {
        setSteeringAngle(target);
      } else {
        Serial.println("Invalid Command! Type C, L, R, S, or a number (0-180).");
      }
    }
  }
}
