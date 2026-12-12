export interface RoverComponent {
  id: string;
  name: string;
  category: 'chassis' | 'microcontroller' | 'motor_driver' | 'power' | 'actuator' | 'sensor' | 'wheels';
  qty: number;
  unitPrice: number;
  totalPrice: number;
  billSource: 'Receipt 1 (Macnet Tech)' | 'Receipt 2 (Est 4306)' | 'Custom Chassis';
  specs: Record<string, string>;
  description: string;
  wiringInfo: string;
  explodedOffset: [number, number, number]; // [x, y, z] relative displacement
  icon: string;
}

export const ROVER_COMPONENTS: RoverComponent[] = [
  {
    id: 'chassis_stl',
    name: 'ROKO Rover Main Chassis Shell (Rover.stl)',
    category: 'chassis',
    qty: 1,
    unitPrice: 100,
    totalPrice: 100,
    billSource: 'Receipt 1 (Macnet Tech)',
    specs: {
      'Source File': 'Rover.stl (3.14 MB STL Binary)',
      'Dimensions': '455mm x 280mm x 334mm',
      'Material': 'High-Impact ABS / PLA 3D Printed Structure',
      'Finish': 'Sleek Matte White & Dark Carbon Fiber Finish'
    },
    description: 'Main structural frame and outer body shell of the ROKO Delivery Vehicle. Designed with lower chassis mounting bays for motors and electronics stack.',
    wiringInfo: 'Houses all internal modules, wiring harness channels, and power bus routing.',
    explodedOffset: [0, 0, 0],
    icon: 'Box'
  },
  {
    id: 'top_lid',
    name: 'Top Hood Cover with Pixel Decal',
    category: 'chassis',
    qty: 1,
    unitPrice: 0,
    totalPrice: 0,
    billSource: 'Custom Chassis',
    specs: {
      'Design': 'Futuristic Red/Black Mosaic Pixel Graphic',
      'Edge Light': 'Vibrant Red LED Strip Outline',
      'Access': 'Quick-Release Magnetic Latch'
    },
    description: 'Upper access hood for cargo payload compartment and top maintenance access to ESP32 board and battery.',
    wiringInfo: 'Embedded LED strip powered via 5V buck regulator.',
    explodedOffset: [0, 160, 0],
    icon: 'Layers'
  },
  {
    id: 'side_panels',
    name: 'ROKO Side Graphics Panels (Left & Right)',
    category: 'chassis',
    qty: 2,
    unitPrice: 0,
    totalPrice: 0,
    billSource: 'Custom Chassis',
    specs: {
      'Branding': '/// ROKO DELIVERY VEHICLE',
      'Colorway': 'Matte White, Satin Black & Racing Red Accent',
      'Material': 'Polycarbonate Shell'
    },
    description: 'Protective lateral body panels displaying ROKO delivery rover branding and aerodynamic side skirts.',
    wiringInfo: 'Shields interior motor drivers from debris and water splash.',
    explodedOffset: [120, 30, 0],
    icon: 'Square'
  },
  {
    id: 'front_visor',
    name: 'Front Visor & Camera Module',
    category: 'sensor',
    qty: 1,
    unitPrice: 0,
    totalPrice: 0,
    billSource: 'Custom Chassis',
    specs: {
      'Sensor': 'HD Wide-Angle Visual Camera',
      'Bezel': 'Rectangular Red Neon LED Bezel Ring',
      'Mount': 'SG90 Pan/Tilt Servo Turret Base'
    },
    description: 'Front vision and obstacle detection pod styled like a sci-fi visor headlight with glowing red outline.',
    wiringInfo: 'Connected to SG90 servo for pan movement and camera ribbon cable to ESP32-S3.',
    explodedOffset: [0, 80, 140],
    icon: 'Camera'
  },
  {
    id: 'esp32_s3',
    name: 'ESP32-S3 Microcontroller Board',
    category: 'microcontroller',
    qty: 1,
    unitPrice: 550,
    totalPrice: 550,
    billSource: 'Receipt 1 (Macnet Tech)',
    specs: {
      'Processor': 'Xtensa Dual-Core 32-bit LX7 @ 240MHz',
      'Wireless': 'Wi-Fi 802.11 b/g/n + Bluetooth 5.0 LE',
      'Memory': '8MB PSRAM / 16MB Flash',
      'Interface': 'Dual USB Type-C, 45 GPIO pins'
    },
    description: 'Main brain of the ROKO rover. Manages autonomous navigation, line sensor reading, motor PWM signals, and remote control.',
    wiringInfo: 'Powered by 5V DC from XL4015 Buck Converter. Sends PWM outputs to BTS7960 drivers and servos.',
    explodedOffset: [0, 90, 0],
    icon: 'Cpu'
  },
  {
    id: 'bts7960_left',
    name: 'BTS7960 Motor Driver Module #1 (Left Motors)',
    category: 'motor_driver',
    qty: 1,
    unitPrice: 300,
    totalPrice: 300,
    billSource: 'Receipt 1 (Macnet Tech)',
    specs: {
      'Current Rating': '43A High Power Peak',
      'Voltage Range': '6V - 27V DC',
      'Features': 'Thermal Shutdown, Overvoltage, Undervoltage Protection',
      'Heatsink': 'Heavy-Duty Aluminum Heat Sink'
    },
    description: 'High current H-bridge motor driver controlling left-side drive motor speed and direction via PWM.',
    wiringInfo: 'Input: 12V Main Battery. Control: ESP32 GPIO (RPWM, LPWM, R_EN, L_EN). Output: Left DC Motor.',
    explodedOffset: [-75, 55, 30],
    icon: 'Zap'
  },
  {
    id: 'bts7960_right',
    name: 'BTS7960 Motor Driver Module #2 (Right Motors)',
    category: 'motor_driver',
    qty: 1,
    unitPrice: 300,
    totalPrice: 300,
    billSource: 'Receipt 1 (Macnet Tech)',
    specs: {
      'Current Rating': '43A High Power Peak',
      'Voltage Range': '6V - 27V DC',
      'Features': 'Thermal Shutdown & Current Limit Sensing',
      'Heatsink': 'Heavy-Duty Aluminum Heat Sink'
    },
    description: 'High current H-bridge motor driver controlling right-side drive motor speed and direction via PWM.',
    wiringInfo: 'Input: 12V Main Battery. Control: ESP32 GPIO. Output: Right DC Motor.',
    explodedOffset: [75, 55, 30],
    icon: 'Zap'
  },
  {
    id: 'xl4015_1',
    name: 'XL4015 DC-DC Buck Converter #1 (5V System Rail)',
    category: 'power',
    qty: 1,
    unitPrice: 80,
    totalPrice: 80,
    billSource: 'Receipt 1 (Macnet Tech)',
    specs: {
      'Input Voltage': '4V - 38V DC',
      'Output Voltage': '5V DC Regulated',
      'Max Output Current': '5A High Efficiency (up to 96%)',
      'Adjustable': 'Multi-Turn Precision Potentiometer'
    },
    description: 'Step-down voltage regulator supplying stable 5V power rail for ESP32-S3, servos, and line sensor array.',
    wiringInfo: 'Input from 12V Battery through power switch. Output to 5V bus headers.',
    explodedOffset: [-50, 30, -40],
    icon: 'BatteryCharging'
  },
  {
    id: 'xl4015_2',
    name: 'XL4015 DC-DC Buck Converter #2 (Aux Power)',
    category: 'power',
    qty: 1,
    unitPrice: 80,
    totalPrice: 80,
    billSource: 'Receipt 1 (Macnet Tech)',
    specs: {
      'Input Voltage': '4V - 38V DC',
      'Output Voltage': '6V / Adjustable for Servos',
      'Max Output Current': '5A Peak Output',
      'Efficiency': 'Step-Down Switching Architecture'
    },
    description: 'Secondary buck module powering high-torque MG995 steering servo and LED indicator strips.',
    wiringInfo: 'Input from 12V Battery. Output tuned to 6.0V for maximum servo torque.',
    explodedOffset: [50, 30, -40],
    icon: 'BatteryCharging'
  },
  {
    id: 'dc_motors',
    name: '100 RPM DC Gear Motors (Qty 2)',
    category: 'actuator',
    qty: 2,
    unitPrice: 125,
    totalPrice: 250,
    billSource: 'Receipt 1 (Macnet Tech)',
    specs: {
      'Speed': '100 RPM @ 12V DC',
      'Gearbox': 'All-Metal Spur Gearhead',
      'Torque': 'High Stall Torque for Heavy Payload',
      'Shaft': '6mm D-Shaft Output'
    },
    description: 'Dual rear drive motors providing smooth high-torque propulsion for the 4-wheel rover delivery chassis.',
    wiringInfo: 'Connected to BTS7960 motor driver output screw terminals.',
    explodedOffset: [110, -20, -100],
    icon: 'Activity'
  },
  {
    id: 'mg995_servo',
    name: 'MG995 Metal Gear Servo (Steering / Payload Latch)',
    category: 'actuator',
    qty: 1,
    unitPrice: 300,
    totalPrice: 300,
    billSource: 'Receipt 1 (Macnet Tech)',
    specs: {
      'Torque': '13 kg-cm @ 6V',
      'Gears': 'Full Metal Internal Gears',
      'Rotation': '180 Degrees',
      'Operating Voltage': '4.8V - 7.2V DC'
    },
    description: 'Heavy duty servo motor driving the front axle steering tie-rods and steering geometry.',
    wiringInfo: 'Power from XL4015 #2 (6V). Signal wire to ESP32 PWM GPIO.',
    explodedOffset: [0, 10, 100],
    icon: 'RotateCw'
  },
  {
    id: 'sg90_servo',
    name: 'SG90 Micro Servo (Camera Pan/Tilt)',
    category: 'actuator',
    qty: 1,
    unitPrice: 100,
    totalPrice: 100,
    billSource: 'Receipt 1 (Macnet Tech)',
    specs: {
      'Weight': '9g Micro Size',
      'Torque': '1.8 kg-cm @ 4.8V',
      'Speed': '0.12 sec / 60 deg'
    },
    description: 'Micro servo mounted inside front visor box to rotate camera lens horizontally for vision scan.',
    wiringInfo: 'Power from 5V bus. Signal wire to ESP32 PWM pin.',
    explodedOffset: [0, 110, 120],
    icon: 'RotateCcw'
  },
  {
    id: 'line_sensor',
    name: '5-Line IR Sensor Array (Line Tracking)',
    category: 'sensor',
    qty: 1,
    unitPrice: 150,
    totalPrice: 150,
    billSource: 'Receipt 1 (Macnet Tech)',
    specs: {
      'Channels': '5 IR Emitter/Receiver Pairs',
      'Output': 'Digital High/Low & Analog Readings',
      'Detection Height': '1cm - 3cm Ground Clearance',
      'Indicators': '5 Onboard Status LEDs'
    },
    description: 'Infrared reflective sensor bar mounted at the front bottom of the chassis to track black/white lines on ground.',
    wiringInfo: 'VCC (5V), GND, and 5 Signal pins connected directly to ESP32 digital inputs.',
    explodedOffset: [0, -90, 80],
    icon: 'Compass'
  },
  {
    id: 'tyres_7x2',
    name: '7x2 Off-Road Tyres & Red Rims (Qty 4)',
    category: 'wheels',
    qty: 4,
    unitPrice: 200,
    totalPrice: 800,
    billSource: 'Receipt 1 (Macnet Tech)',
    specs: {
      'Dimensions': '70mm Outer Diameter x 20mm Width',
      'Tire Material': 'Deep-Treaded High Grip Rubber',
      'Rim Style': 'Sleek Black Mesh with Red Neon Ring Glow',
      'Mounting': '12mm Hex Hub Coupler'
    },
    description: 'Set of 4 heavy duty off-road tires with custom red glowing rim accent rings for all-terrain delivery mobility.',
    wiringInfo: 'Front tires connected to steering knuckles; Rear tires coupled to 100 RPM DC motor drive shafts.',
    explodedOffset: [140, -40, 110],
    icon: 'Disc'
  },
  {
    id: 'battery_12v',
    name: '12V 1.3Ah Rechargeable Battery Pack',
    category: 'power',
    qty: 1,
    unitPrice: 400,
    totalPrice: 400,
    billSource: 'Receipt 2 (Est 4306)',
    specs: {
      'Nominal Voltage': '12V DC',
      'Capacity': '1.3 Ah / 1300 mAh',
      'Chemistry': 'Sealed SLA / High-Discharge Li-Ion Pack',
      'Terminals': 'F1 Standard Spade Connectors'
    },
    description: 'Main energy storage battery supplying high current to BTS7960 motor drivers and buck converters.',
    wiringInfo: 'Positive terminal wired to inline fuse holder; negative connected to common system ground (GND).',
    explodedOffset: [0, -20, -10],
    icon: 'Battery'
  },
  {
    id: 'power_subsystem',
    name: 'Power Wiring Harness (Fuse, Switch & DC Jack)',
    category: 'power',
    qty: 1,
    unitPrice: 236,
    totalPrice: 236,
    billSource: 'Receipt 2 (Est 4306)',
    specs: {
      'Adapter': '12V / 2A Power Adapter (₹150)',
      'Fuse Holder & Fuse': 'Inline Holder with 5A Glass Tube Fuse (₹10)',
      'Power Switch': 'Heavy Duty ON/OFF Rocker Switch (₹10)',
      'Charging Socket': 'DC-022 Female Barrel Jack (₹10)'
    },
    description: 'Power distribution hardware including master toggle switch, quick-blow safety fuse, and external 12V 2A charging port.',
    wiringInfo: 'Directly inline between battery positive terminal and internal DC power rails.',
    explodedOffset: [0, 0, -130],
    icon: 'Sliders'
  }
];

export const TOTAL_BILL_COST = ROVER_COMPONENTS.reduce((sum, c) => sum + c.totalPrice, 0);
