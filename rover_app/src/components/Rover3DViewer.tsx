import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { ROVER_COMPONENTS } from '../data/componentsData';
import type { RoverComponent } from '../data/componentsData';

interface Rover3DViewerProps {
  explosionProgress: number; // 0.0 to 1.0
  selectedComponentId: string | null;
  onSelectComponent: (id: string | null) => void;
  xrayMode: boolean;
  neonMode: boolean;
  wiringMode: boolean;
  autoRotate: boolean;
  wireframeMode: boolean;
}

export const Rover3DViewer: React.FC<Rover3DViewerProps> = ({
  explosionProgress,
  selectedComponentId,
  onSelectComponent,
  xrayMode,
  neonMode,
  wiringMode,
  autoRotate,
  wireframeMode
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const componentMeshesRef = useRef<Map<string, THREE.Group>>(new Map());
  const guideLinesRef = useRef<THREE.LineSegments | null>(null);
  const wiringLinesRef = useRef<THREE.Group | null>(null);
  const stlMeshRef = useRef<THREE.Mesh | null>(null);

  // Targets for camera smooth transition
  const cameraTargetRef = useRef<{ pos: THREE.Vector3; lookAt: THREE.Vector3 } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // --- Scene Setup ---
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0c10);
    scene.fog = new THREE.FogExp2(0x0a0c10, 0.002);
    sceneRef.current = scene;

    // --- Camera Setup ---
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 2000);
    camera.position.set(220, 160, 260);
    cameraRef.current = camera;

    // --- Renderer Setup ---
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    container.appendChild(renderer.domElement);

    // --- Controls ---
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 + 0.05; // don't go far under ground
    controls.minDistance = 50;
    controls.maxDistance = 600;
    controls.target.set(0, 30, 0);
    controlsRef.current = controls;

    // --- Lighting ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 2.0);
    mainLight.position.set(150, 250, 150);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 2048;
    mainLight.shadow.mapSize.height = 2048;
    mainLight.shadow.bias = -0.0001;
    scene.add(mainLight);

    // Red Neon Rim Light for futuristic aesthetic matching reference image
    const redRimLight = new THREE.PointLight(0xff1e43, 8, 300);
    redRimLight.position.set(-150, 100, -100);
    scene.add(redRimLight);

    const blueFillLight = new THREE.DirectionalLight(0x3b82f6, 1.2);
    blueFillLight.position.set(-100, 150, -150);
    scene.add(blueFillLight);

    // --- Ground Grid with Red Neon Ring Accent ---
    const gridHelper = new THREE.GridHelper(500, 50, 0xff1e43, 0x1e293b);
    gridHelper.position.y = -65;
    scene.add(gridHelper);

    // Mirror reflective ground disc
    const floorGeo = new THREE.CircleGeometry(250, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x07090e,
      roughness: 0.3,
      metalness: 0.8,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -65.5;
    floor.receiveShadow = true;
    scene.add(floor);

    // Red glowing ground border ring
    const ringGeo = new THREE.RingGeometry(245, 248, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xff1e43, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -65.4;
    scene.add(ring);

    // --- Particle Stars / Cyber Dust ---
    const particleGeo = new THREE.BufferGeometry();
    const particleCount = 150;
    const posArray = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      posArray[i] = (Math.random() - 0.5) * 600;
      posArray[i + 1] = Math.random() * 300 - 50;
      posArray[i + 2] = (Math.random() - 0.5) * 600;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 2,
      color: 0xff3355,
      transparent: true,
      opacity: 0.6,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // --- Build 3D Components & Sub-Assemblies ---
    const meshesMap = new Map<string, THREE.Group>();

    // 1. Create Texture Canvases for ROKO Graphics & Pixel Graphics
    const decalCanvas = createRokoDecalTexture();
    const decalTexture = new THREE.CanvasTexture(decalCanvas);

    // Build procedural 3D shapes for all components
    ROVER_COMPONENTS.forEach((comp) => {
      const group = new THREE.Group();
      group.name = comp.id;
      group.userData = { componentId: comp.id, basePos: new THREE.Vector3(), offset: new THREE.Vector3(...comp.explodedOffset) };

      buildComponentMesh(comp, group, decalTexture);
      scene.add(group);
      meshesMap.set(comp.id, group);
    });

    componentMeshesRef.current = meshesMap;

    // --- Load Rover.stl for Central Frame ---
    const stlLoader = new STLLoader();
    stlLoader.load(
      '/Rover.stl',
      (geometry) => {
        geometry.computeVertexNormals();
        geometry.center();

        const material = new THREE.MeshStandardMaterial({
          color: 0x1a1d24,
          metalness: 0.85,
          roughness: 0.25,
          wireframe: false,
        });

        const stlMesh = new THREE.Mesh(geometry, material);
        stlMesh.scale.set(0.45, 0.45, 0.45); // Fit scene scale
        stlMesh.rotation.x = -Math.PI / 2; // STL orientation alignment
        stlMesh.position.set(0, 10, 0);
        stlMesh.castShadow = true;
        stlMesh.receiveShadow = true;
        stlMeshRef.current = stlMesh;

        // Attach stlMesh inside chassis_stl component group
        const chassisGroup = meshesMap.get('chassis_stl');
        if (chassisGroup) {
          chassisGroup.add(stlMesh);
        }
      },
      undefined,
      (err) => {
        console.warn('Rover.stl load warning:', err);
      }
    );

    // --- Build Wiring Lines Group ---
    const wiringGroup = buildWiringDiagramGroup();
    wiringGroup.visible = false;
    scene.add(wiringGroup);
    wiringLinesRef.current = wiringGroup;

    // --- Build Guide Lines ---
    const guideLines = buildGuideLines(ROVER_COMPONENTS);
    scene.add(guideLines);
    guideLinesRef.current = guideLines;

    // --- Raycasting for Hover & Selection ---
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handlePointerMove = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(scene.children, true);

      let foundId: string | null = null;
      for (const hit of intersects) {
        let curr: THREE.Object3D | null = hit.object;
        while (curr && curr !== scene) {
          if (curr.userData && curr.userData.componentId) {
            foundId = curr.userData.componentId;
            break;
          }
          curr = curr.parent;
        }
        if (foundId) break;
      }

      container.style.cursor = foundId ? 'pointer' : 'default';
    };

    const handleClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(scene.children, true);

      let foundId: string | null = null;
      for (const hit of intersects) {
        let curr: THREE.Object3D | null = hit.object;
        while (curr && curr !== scene) {
          if (curr.userData && curr.userData.componentId) {
            foundId = curr.userData.componentId;
            break;
          }
          curr = curr.parent;
        }
        if (foundId) break;
      }

      onSelectComponent(foundId);
    };

    const domElem = renderer.domElement;
    domElem.addEventListener('pointermove', handlePointerMove);
    domElem.addEventListener('click', handleClick);

    // --- Render Loop ---
    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Rotate particle stars gently
      particles.rotation.y += 0.0005;

      // Handle Smooth Camera Focus Transition if active
      if (cameraTargetRef.current) {
        const { pos, lookAt } = cameraTargetRef.current;
        camera.position.lerp(pos, 0.05);
        controls.target.lerp(lookAt, 0.05);
        if (camera.position.distanceTo(pos) < 0.5) {
          cameraTargetRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    // --- Window Resize Handler ---
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      domElem.removeEventListener('pointermove', handlePointerMove);
      domElem.removeEventListener('click', handleClick);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // --- Effect: Explosion Progress Interpolation ---
  useEffect(() => {
    componentMeshesRef.current.forEach((group, id) => {
      const comp = ROVER_COMPONENTS.find((c) => c.id === id);
      if (!comp) return;

      const offset = new THREE.Vector3(...comp.explodedOffset);
      const targetPos = offset.clone().multiplyScalar(explosionProgress);

      // Interpolate mesh position smoothly
      group.position.copy(targetPos);
    });

    // Update guide line positions
    if (guideLinesRef.current) {
      updateGuideLinesPositions(guideLinesRef.current, explosionProgress);
    }
  }, [explosionProgress]);

  // --- Effect: X-Ray / Glass Mode ---
  useEffect(() => {
    componentMeshesRef.current.forEach((group, id) => {
      const isShell = id === 'chassis_stl' || id === 'side_panels' || id === 'top_lid';
      group.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material) {
          const mat = child.material as THREE.MeshStandardMaterial;
          if (isShell) {
            if (xrayMode) {
              mat.transparent = true;
              mat.opacity = 0.22;
              mat.roughness = 0.1;
              mat.metalness = 0.9;
              mat.depthWrite = false;
            } else {
              mat.transparent = false;
              mat.opacity = 1.0;
              mat.depthWrite = true;
            }
          }
        }
      });
    });
  }, [xrayMode]);

  // --- Effect: Wireframe Mode ---
  useEffect(() => {
    if (stlMeshRef.current && stlMeshRef.current.material) {
      (stlMeshRef.current.material as THREE.MeshStandardMaterial).wireframe = wireframeMode;
    }
    componentMeshesRef.current.forEach((group) => {
      group.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material) {
          (child.material as THREE.MeshStandardMaterial).wireframe = wireframeMode;
        }
      });
    });
  }, [wireframeMode]);

  // --- Effect: Neon Glow Boost ---
  useEffect(() => {
    componentMeshesRef.current.forEach((group) => {
      group.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material) {
          const mat = child.material as THREE.MeshStandardMaterial;
          if (mat.emissive && mat.emissive.getHex() > 0) {
            mat.emissiveIntensity = neonMode ? 3.5 : 1.2;
          }
        }
      });
    });
  }, [neonMode]);

  // --- Effect: Wiring Mode ---
  useEffect(() => {
    if (wiringLinesRef.current) {
      wiringLinesRef.current.visible = wiringMode;
    }
  }, [wiringMode]);

  // --- Effect: Auto Rotate ---
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
      controlsRef.current.autoRotateSpeed = 2.0;
    }
  }, [autoRotate]);

  // --- Effect: Component Selection Highlight & Camera Focus ---
  useEffect(() => {
    componentMeshesRef.current.forEach((group, id) => {
      const isSelected = id === selectedComponentId;
      group.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material) {
          const mat = child.material as THREE.MeshStandardMaterial;
          if (isSelected) {
            mat.emissive = new THREE.Color(0xff1e43);
            mat.emissiveIntensity = 2.5;
          } else {
            // Restore default emissive
            if (child.userData.defaultEmissive) {
              mat.emissive.copy(child.userData.defaultEmissive);
              mat.emissiveIntensity = child.userData.defaultEmissiveIntensity || 1.0;
            } else {
              mat.emissive.setHex(0x000000);
            }
          }
        }
      });
    });

    if (selectedComponentId) {
      const group = componentMeshesRef.current.get(selectedComponentId);
      if (group && cameraRef.current && controlsRef.current) {
        const worldPos = new THREE.Vector3();
        group.getWorldPosition(worldPos);

        const camPos = worldPos.clone().add(new THREE.Vector3(80, 60, 100));
        cameraTargetRef.current = { pos: camPos, lookAt: worldPos };
      }
    }
  }, [selectedComponentId]);

  return (
    <div className="w-full h-full relative overflow-hidden bg-slate-950">
      <div ref={mountRef} className="w-full h-full" />
    </div>
  );
};

// ==========================================
// PROCEDURAL 3D MESH GENERATOR HELPERS
// ==========================================

function buildComponentMesh(comp: RoverComponent, group: THREE.Group, decalTexture: THREE.CanvasTexture) {
  const redNeonMat = new THREE.MeshStandardMaterial({
    color: 0xff1e43,
    emissive: 0xff1e43,
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });

  const blackMat = new THREE.MeshStandardMaterial({
    color: 0x111318,
    metalness: 0.7,
    roughness: 0.3,
  });

  const pcbGreenMat = new THREE.MeshStandardMaterial({
    color: 0x064e3b,
    metalness: 0.4,
    roughness: 0.3,
  });

  const pcbBlueMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a8a,
    metalness: 0.4,
    roughness: 0.3,
  });

  const metalSilverMat = new THREE.MeshStandardMaterial({
    color: 0xd1d5db,
    metalness: 0.9,
    roughness: 0.2,
  });

  const rubberTireMat = new THREE.MeshStandardMaterial({
    color: 0x1f2937,
    metalness: 0.1,
    roughness: 0.85,
  });

  switch (comp.id) {
    case 'top_lid': {
      // Top Cargo Lid with Pixel graphic & red LED border
      const lidGeo = new THREE.BoxGeometry(110, 8, 170);
      const decalMat = new THREE.MeshStandardMaterial({
        map: decalTexture,
        roughness: 0.3,
        metalness: 0.5,
      });
      const lidMesh = new THREE.Mesh(lidGeo, decalMat);
      lidMesh.position.set(0, 45, -5);
      lidMesh.castShadow = true;
      group.add(lidMesh);

      // Red LED Neon border frame along lid edge
      const borderGeo = new THREE.BoxGeometry(112, 2, 172);
      const borderMesh = new THREE.Mesh(borderGeo, redNeonMat);
      borderMesh.position.set(0, 48, -5);
      group.add(borderMesh);
      break;
    }

    case 'side_panels': {
      // Left Side Panel
      const leftGeo = new THREE.BoxGeometry(4, 55, 170);
      const leftMat = new THREE.MeshStandardMaterial({ map: decalTexture, roughness: 0.3, metalness: 0.5 });
      const leftMesh = new THREE.Mesh(leftGeo, leftMat);
      leftMesh.position.set(-56, 18, -5);
      leftMesh.castShadow = true;
      group.add(leftMesh);

      // Right Side Panel
      const rightMesh = new THREE.Mesh(leftGeo, leftMat);
      rightMesh.position.set(56, 18, -5);
      rightMesh.castShadow = true;
      group.add(rightMesh);
      break;
    }

    case 'front_visor': {
      // Camera Head Enclosure Box
      const boxGeo = new THREE.BoxGeometry(54, 22, 28);
      const visorMesh = new THREE.Mesh(boxGeo, blackMat);
      visorMesh.position.set(0, 36, 95);
      group.add(visorMesh);

      // Red Neon Glowing Bezel Ring
      const bezelGeo = new THREE.BoxGeometry(56, 24, 4);
      const bezelMesh = new THREE.Mesh(bezelGeo, redNeonMat);
      bezelMesh.position.set(0, 36, 108);
      group.add(bezelMesh);

      // Camera Lens Glass
      const lensGeo = new THREE.CylinderGeometry(5, 5, 8, 16);
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0x000000,
        roughness: 0.05,
        transmission: 0.9,
        thickness: 2,
      });
      const lensMesh = new THREE.Mesh(lensGeo, glassMat);
      lensMesh.rotation.x = Math.PI / 2;
      lensMesh.position.set(0, 36, 107);
      group.add(lensMesh);

      // Cylindrical Base Swivel Stem
      const stemGeo = new THREE.CylinderGeometry(8, 8, 20, 16);
      const stemMesh = new THREE.Mesh(stemGeo, metalSilverMat);
      stemMesh.position.set(0, 18, 95);
      group.add(stemMesh);
      break;
    }

    case 'esp32_s3': {
      // Dark PCB
      const pcbGeo = new THREE.BoxGeometry(28, 4, 52);
      const pcbMesh = new THREE.Mesh(pcbGeo, pcbGreenMat);
      pcbMesh.position.set(0, 20, 0);
      pcbMesh.castShadow = true;
      group.add(pcbMesh);

      // ESP32 Metal Chip Shield
      const chipGeo = new THREE.BoxGeometry(18, 2, 18);
      const chipMesh = new THREE.Mesh(chipGeo, metalSilverMat);
      chipMesh.position.set(0, 23, -5);
      group.add(chipMesh);

      // Dual Type-C Connectors
      const usbGeo = new THREE.BoxGeometry(9, 3, 7);
      const usb1 = new THREE.Mesh(usbGeo, metalSilverMat);
      usb1.position.set(0, 22.5, 23);
      group.add(usb1);

      // GPIO Pin Header Rows (Left & Right)
      const pinGeo = new THREE.BoxGeometry(2, 6, 48);
      const pinsLeft = new THREE.Mesh(pinGeo, metalSilverMat);
      pinsLeft.position.set(-12, 22, 0);
      const pinsRight = new THREE.Mesh(pinGeo, metalSilverMat);
      pinsRight.position.set(12, 22, 0);
      group.add(pinsLeft);
      group.add(pinsRight);
      break;
    }

    case 'bts7960_left':
    case 'bts7960_right': {
      const isRight = comp.id === 'bts7960_right';
      const xPos = isRight ? 26 : -26;

      // Red PCB Base
      const driverPcbGeo = new THREE.BoxGeometry(38, 4, 38);
      const redPcbMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, metalness: 0.3, roughness: 0.4 });
      const driverPcb = new THREE.Mesh(driverPcbGeo, redPcbMat);
      driverPcb.position.set(xPos, 8, 10);
      group.add(driverPcb);

      // Aluminum Heatsink Fins Block
      const heatsinkGeo = new THREE.BoxGeometry(32, 16, 28);
      const heatsinkMesh = new THREE.Mesh(heatsinkGeo, metalSilverMat);
      heatsinkMesh.position.set(xPos, 18, 10);
      group.add(heatsinkMesh);

      // Green Screw Terminal Block
      const termGeo = new THREE.BoxGeometry(24, 10, 8);
      const termMat = new THREE.MeshStandardMaterial({ color: 0x15803d });
      const termMesh = new THREE.Mesh(termGeo, termMat);
      termMesh.position.set(xPos, 13, -6);
      group.add(termMesh);
      break;
    }

    case 'xl4015_1':
    case 'xl4015_2': {
      const isSecond = comp.id === 'xl4015_2';
      const xPos = isSecond ? 22 : -22;

      // Blue PCB
      const pcbGeo = new THREE.BoxGeometry(24, 3, 36);
      const pcb = new THREE.Mesh(pcbGeo, pcbBlueMat);
      pcb.position.set(xPos, 5, -20);
      group.add(pcb);

      // Toroidal Copper Inductor Coil
      const coilGeo = new THREE.TorusGeometry(5, 2.5, 8, 16);
      const copperMat = new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.8, roughness: 0.2 });
      const coil = new THREE.Mesh(coilGeo, copperMat);
      coil.rotation.x = Math.PI / 2;
      coil.position.set(xPos - 4, 9, -20);
      group.add(coil);

      // Blue Trimpot Potentiometer
      const potGeo = new THREE.BoxGeometry(6, 7, 6);
      const potMat = new THREE.MeshStandardMaterial({ color: 0x2563eb });
      const pot = new THREE.Mesh(potGeo, potMat);
      pot.position.set(xPos + 6, 8, -26);
      group.add(pot);
      break;
    }

    case 'dc_motors': {
      // Dual Rear DC Motors (Left & Right)
      const motorGeo = new THREE.CylinderGeometry(11, 11, 35, 16);
      motorGeo.rotateZ(Math.PI / 2);

      const leftMotor = new THREE.Mesh(motorGeo, metalSilverMat);
      leftMotor.position.set(-42, -5, -60);
      group.add(leftMotor);

      const rightMotor = new THREE.Mesh(motorGeo, metalSilverMat);
      rightMotor.position.set(42, -5, -60);
      group.add(rightMotor);
      break;
    }

    case 'mg995_servo': {
      // Servo Body
      const servoGeo = new THREE.BoxGeometry(20, 36, 40);
      const servoMesh = new THREE.Mesh(servoGeo, blackMat);
      servoMesh.position.set(0, 0, 70);
      group.add(servoMesh);

      // Brass Output Gear Spline
      const gearGeo = new THREE.CylinderGeometry(5, 5, 6, 16);
      const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.9, roughness: 0.2 });
      const gearMesh = new THREE.Mesh(gearGeo, brassMat);
      gearMesh.position.set(0, 20, 80);
      group.add(gearMesh);
      break;
    }

    case 'sg90_servo': {
      const sgGeo = new THREE.BoxGeometry(12, 22, 24);
      const bluePlastic = new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        transparent: true,
        opacity: 0.85,
        roughness: 0.2,
      });
      const sgMesh = new THREE.Mesh(sgGeo, bluePlastic);
      sgMesh.position.set(0, 48, 95);
      group.add(sgMesh);
      break;
    }

    case 'line_sensor': {
      // 5-Line Sensor PCB Bar
      const barGeo = new THREE.BoxGeometry(90, 3, 18);
      const barMesh = new THREE.Mesh(barGeo, blackMat);
      barMesh.position.set(0, -38, 75);
      group.add(barMesh);

      // 5 IR LED Pairs
      for (let i = -2; i <= 2; i++) {
        const irGeo = new THREE.CylinderGeometry(2, 2, 4, 8);
        const irMesh = new THREE.Mesh(irGeo, redNeonMat);
        irMesh.position.set(i * 18, -41, 75);
        group.add(irMesh);
      }
      break;
    }

    case 'tyres_7x2': {
      // 4 Wheels (FL, FR, RL, RR) matching image off-road tires & red glowing rims!
      const wheelCoords = [
        { x: -68, z: 85 }, // Front Left
        { x: 68, z: 85 },  // Front Right
        { x: -68, z: -65 },// Rear Left
        { x: 68, z: -65 }, // Rear Right
      ];

      wheelCoords.forEach(({ x, z }) => {
        // Rubber Tire Outer Ring
        const tireGeo = new THREE.CylinderGeometry(28, 28, 16, 24);
        tireGeo.rotateZ(Math.PI / 2);
        const tireMesh = new THREE.Mesh(tireGeo, rubberTireMat);
        tireMesh.position.set(x, -18, z);
        tireMesh.castShadow = true;
        group.add(tireMesh);

        // Black Mesh Rim Hub
        const hubGeo = new THREE.CylinderGeometry(18, 18, 17, 16);
        hubGeo.rotateZ(Math.PI / 2);
        const hubMesh = new THREE.Mesh(hubGeo, blackMat);
        hubMesh.position.set(x, -18, z);
        group.add(hubMesh);

        // Neon Red Glowing Rim Ring Accent
        const ringGeo = new THREE.TorusGeometry(18.5, 1.8, 12, 32);
        const ringMesh = new THREE.Mesh(ringGeo, redNeonMat);
        ringMesh.rotation.y = Math.PI / 2;
        ringMesh.position.set(x + (x > 0 ? 9 : -9), -18, z);
        group.add(ringMesh);
      });
      break;
    }

    case 'battery_12v': {
      // 12V 1.3Ah Battery Rectangular Block
      const battGeo = new THREE.BoxGeometry(50, 32, 75);
      const battMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.4 });
      const battMesh = new THREE.Mesh(battGeo, battMat);
      battMesh.position.set(0, -10, -5);
      battMesh.castShadow = true;
      group.add(battMesh);

      // Red & Black Power Spade Terminals
      const termRedGeo = new THREE.BoxGeometry(6, 8, 4);
      const termRedMat = new THREE.MeshStandardMaterial({ color: 0xef4444 });
      const termRed = new THREE.Mesh(termRedGeo, termRedMat);
      termRed.position.set(-15, 8, 30);
      group.add(termRed);

      const termBlackMat = new THREE.MeshStandardMaterial({ color: 0x000000 });
      const termBlack = new THREE.Mesh(termRedGeo, termBlackMat);
      termBlack.position.set(15, 8, 30);
      group.add(termBlack);
      break;
    }

    case 'power_subsystem': {
      // Rear Power Panel: ON/OFF Rocker Switch & DC Jack & Fuse Holder
      const panelGeo = new THREE.BoxGeometry(40, 20, 4);
      const panelMesh = new THREE.Mesh(panelGeo, blackMat);
      panelMesh.position.set(0, 0, -88);
      group.add(panelMesh);

      // Red Toggle Rocker Switch
      const switchGeo = new THREE.BoxGeometry(8, 12, 4);
      const switchMesh = new THREE.Mesh(switchGeo, redNeonMat);
      switchMesh.position.set(-10, 0, -89);
      group.add(switchMesh);

      // Metallic DC Charging Jack
      const jackGeo = new THREE.CylinderGeometry(4, 4, 6, 12);
      jackGeo.rotateX(Math.PI / 2);
      const jackMesh = new THREE.Mesh(jackGeo, metalSilverMat);
      jackMesh.position.set(10, 0, -89);
      group.add(jackMesh);
      break;
    }
  }
}

// ==========================================
// ROKO DECAL CANVAS GENERATOR (PIXEL GRAPHICS)
// ==========================================
function createRokoDecalTexture(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Background gradient: White top / Black bottom split
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.4, '#e2e8f0');
  grad.addColorStop(0.45, '#1e293b');
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Red Diagonal Slash Stripes (/// ROKO Logo)
  ctx.fillStyle = '#ff1e43';
  ctx.beginPath();
  ctx.moveTo(80, 200);
  ctx.lineTo(130, 200);
  ctx.lineTo(210, 360);
  ctx.lineTo(160, 360);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(140, 200);
  ctx.lineTo(175, 200);
  ctx.lineTo(255, 360);
  ctx.lineTo(220, 360);
  ctx.closePath();
  ctx.fill();

  // ROKO Text Branding
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 48px Rajdhani, sans-serif';
  ctx.fillText('ROKO', 200, 240);

  ctx.fillStyle = '#64748b';
  ctx.font = '600 20px Inter, sans-serif';
  ctx.fillText('DELIVERY VEHICLE', 200, 270);

  // Red & Dark Gray Pixel Graphic Pattern Grid matching Image 1!
  const pixelSizes = [16, 24, 32];
  ctx.fillStyle = '#ff1e43';
  for (let i = 0; i < 45; i++) {
    const px = Math.floor(Math.random() * 300) + 200;
    const py = Math.floor(Math.random() * 300) + 200;
    const size = pixelSizes[Math.floor(Math.random() * pixelSizes.length)];
    ctx.fillStyle = Math.random() > 0.4 ? '#ff1e43' : (Math.random() > 0.5 ? '#334155' : '#e2e8f0');
    ctx.fillRect(px, py, size, size);
  }

  return canvas;
}

// ==========================================
// GUIDE LINES & WIRING OVERLAY HELPERS
// ==========================================
function buildGuideLines(components: RoverComponent[]): THREE.LineSegments {
  const positions: number[] = [];

  components.forEach((comp) => {
    // 2 vertices per line: origin (0,0,0) to target explodedOffset
    positions.push(0, 0, 0);
    positions.push(...comp.explodedOffset);
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));

  const mat = new THREE.LineDashedMaterial({
    color: 0xff3355,
    dashSize: 4,
    gapSize: 4,
    opacity: 0.6,
    transparent: true,
  });

  const lines = new THREE.LineSegments(geo, mat);
  lines.computeLineDistances();
  return lines;
}

function updateGuideLinesPositions(lines: THREE.LineSegments, progress: number) {
  const posAttr = lines.geometry.attributes.position as THREE.BufferAttribute;
  let idx = 0;

  ROVER_COMPONENTS.forEach((comp) => {
    // Original assembled position
    posAttr.setXYZ(idx++, 0, 0, 0);
    // Exploded current position
    posAttr.setXYZ(
      idx++,
      comp.explodedOffset[0] * progress,
      comp.explodedOffset[1] * progress,
      comp.explodedOffset[2] * progress
    );
  });

  posAttr.needsUpdate = true;
  lines.computeLineDistances();
}

function buildWiringDiagramGroup(): THREE.Group {
  const group = new THREE.Group();

  // Define wiring connections between components
  const connections = [
    { from: [0, -10, -5], to: [0, 0, -88], color: 0xef4444 }, // Battery -> Power Switch (Red 12V)
    { from: [0, 0, -88], to: [-22, 5, -20], color: 0xef4444 }, // Switch -> Buck Converter #1 (12V Input)
    { from: [0, 0, -88], to: [22, 5, -20], color: 0xef4444 }, // Switch -> Buck Converter #2 (12V Input)
    { from: [0, 0, -88], to: [-26, 8, 10], color: 0xef4444 }, // Switch -> BTS7960 Driver Left (12V Power)
    { from: [0, 0, -88], to: [26, 8, 10], color: 0xef4444 }, // Switch -> BTS7960 Driver Right (12V Power)
    { from: [-22, 5, -20], to: [0, 20, 0], color: 0x10b981 }, // Buck #1 -> ESP32-S3 (5V Power)
    { from: [0, 20, 0], to: [-26, 8, 10], color: 0x3b82f6 }, // ESP32 -> BTS7960 Left (PWM Signal)
    { from: [0, 20, 0], to: [26, 8, 10], color: 0x3b82f6 }, // ESP32 -> BTS7960 Right (PWM Signal)
    { from: [0, 20, 0], to: [0, 0, 70], color: 0x3b82f6 }, // ESP32 -> MG995 Steering Servo (PWM Signal)
    { from: [0, 20, 0], to: [0, 48, 95], color: 0x3b82f6 }, // ESP32 -> SG90 Visor Servo (PWM Signal)
    { from: [0, 20, 0], to: [0, -38, 75], color: 0xf59e0b }, // ESP32 -> 5-Line IR Sensor Array (5x Data Lines)
    { from: [-26, 8, 10], to: [-42, -5, -60], color: 0xf43f5e }, // BTS7960 Left -> Left Motors
    { from: [26, 8, 10], to: [42, -5, -60], color: 0xf43f5e }, // BTS7960 Right -> Right Motors
  ];

  connections.forEach(({ from, to, color }) => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(...from),
      new THREE.Vector3((from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + 25, (from[2] + to[2]) / 2),
      new THREE.Vector3(...to)
    );

    const points = curve.getPoints(30);
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({ color, linewidth: 3 });
    const line = new THREE.Line(geo, mat);
    group.add(line);
  });

  return group;
}
