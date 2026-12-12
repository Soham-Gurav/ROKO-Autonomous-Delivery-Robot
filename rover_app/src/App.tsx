import { useState, useEffect } from 'react';
import { Rover3DViewer } from './components/Rover3DViewer';
import { HeaderBar } from './components/HeaderBar';
import { ControlsDock } from './components/ControlsDock';
import { BOMPanel } from './components/BOMPanel';
import { ComponentDetailModal } from './components/ComponentDetailModal';
import { ROVER_COMPONENTS } from './data/componentsData';

export function App() {
  const [explosionProgress, setExplosionProgress] = useState<number>(0.65); // Default nicely exploded view
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);

  // Display modes
  const [xrayMode, setXrayMode] = useState<boolean>(false);
  const [neonMode, setNeonMode] = useState<boolean>(true);
  const [wiringMode, setWiringMode] = useState<boolean>(false);
  const [wireframeMode, setWireframeMode] = useState<boolean>(false);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [isBomOpen, setIsBomOpen] = useState<boolean>(true);

  // --- Auto-Play Loop Effect ---
  useEffect(() => {
    if (!isPlaying) return;

    const startTime = performance.now();
    let frameId: number;

    const animateLoop = (time: number) => {
      const elapsed = (time - startTime) / 1000;
      // Smooth oscillating sine wave between 0.0 and 1.0
      const prog = (Math.sin(elapsed * 0.8 - Math.PI / 2) + 1) / 2;
      setExplosionProgress(prog);
      frameId = requestAnimationFrame(animateLoop);
    };

    frameId = requestAnimationFrame(animateLoop);
    return () => cancelAnimationFrame(frameId);
  }, [isPlaying]);

  const selectedComponent = ROVER_COMPONENTS.find((c) => c.id === selectedComponentId) || null;

  return (
    <div className="w-screen h-screen overflow-hidden bg-slate-950 font-sans select-none flex flex-col">
      {/* Top Header Bar */}
      <HeaderBar
        xrayMode={xrayMode}
        onToggleXray={() => setXrayMode(!xrayMode)}
        neonMode={neonMode}
        onToggleNeon={() => setNeonMode(!neonMode)}
        wiringMode={wiringMode}
        onToggleWiring={() => setWiringMode(!wiringMode)}
        wireframeMode={wireframeMode}
        onToggleWireframe={() => setWireframeMode(!wireframeMode)}
        isBomOpen={isBomOpen}
        onToggleBom={() => setIsBomOpen(!isBomOpen)}
        onResetCamera={() => {
          setSelectedComponentId(null);
        }}
      />

      {/* Main 3D Viewport */}
      <main className="flex-1 w-full h-full relative">
        <Rover3DViewer
          explosionProgress={explosionProgress}
          selectedComponentId={selectedComponentId}
          onSelectComponent={setSelectedComponentId}
          xrayMode={xrayMode}
          neonMode={neonMode}
          wiringMode={wiringMode}
          autoRotate={autoRotate}
          wireframeMode={wireframeMode}
        />
      </main>

      {/* Floating Component Inspection Modal */}
      <ComponentDetailModal
        component={selectedComponent}
        onClose={() => setSelectedComponentId(null)}
      />

      {/* Bottom Controls Dock */}
      <ControlsDock
        explosionProgress={explosionProgress}
        onProgressChange={(val) => {
          setIsPlaying(false);
          setExplosionProgress(val);
        }}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying(!isPlaying)}
        autoRotate={autoRotate}
        onToggleAutoRotate={() => setAutoRotate(!autoRotate)}
      />

      {/* Side BOM Panel */}
      <BOMPanel
        selectedComponentId={selectedComponentId}
        onSelectComponent={(id) => {
          setSelectedComponentId(id);
        }}
        isOpen={isBomOpen}
        onToggle={() => setIsBomOpen(!isBomOpen)}
      />
    </div>
  );
}

export default App;
