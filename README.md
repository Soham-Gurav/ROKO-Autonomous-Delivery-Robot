# ROKO — Autonomous Indoor Delivery Robot

Course: **Enterprise Grade Connected Device Application: Self-Driving Cars (`BTECH CPT 301`)**  
Institution: **ATLAS SkillTech University, Mumbai** (3rd Year UGDX, B.Tech CS, AI & ML — Class Voyager, Sem V)

## Team Members
- **Soham Sanjay Gurav** (`2410825`)
- **Om Navnath Bankar** (`2404118`)
- **Piyush Bambori** (`2410108`)

Faculty Guide: **Dr. Mayank Srivastava**, Professor

## Repository Contents
- `BTS7960_ESP32/BTS7960_ESP32.ino` — ESP32-S3 2-pin PWM motor driver control (`RPWM` GPIO 18, `LPWM` GPIO 17).
- `Ackerman_Servo_Test/Ackerman_Servo_Test.ino` — Front-axle Ackermann steering servo test & calibration (`45°–135°`, center `90°`).
- `esp_sketch/esp_sketch.ino` — ESP32-S3 safe GPIO pin sweep avoiding GPIO 38 PSRAM conflict.
- `BTS7960/`, `BTS7960_stop/`, `SG90_Simple_Test/`, `Clear_Arduino/` — Hardware subsystem bring-up & safety sketches.
- `Rover.stl` — 3D CAD enclosure mesh (`455 mm × 280 mm × 334 mm`).
- `rover_app/` — Interactive React + TypeScript + Three.js 3D rover & Bill of Materials viewer.
