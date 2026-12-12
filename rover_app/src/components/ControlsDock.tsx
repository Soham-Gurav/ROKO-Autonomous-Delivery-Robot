import React from 'react';
import { Play, Pause, RotateCw, Sliders } from 'lucide-react';

interface ControlsDockProps {
  explosionProgress: number;
  onProgressChange: (val: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
}

export const ControlsDock: React.FC<ControlsDockProps> = ({
  explosionProgress,
  onProgressChange,
  isPlaying,
  onTogglePlay,
  autoRotate,
  onToggleAutoRotate
}) => {
  const percentage = Math.round(explosionProgress * 100);

  const presets = [
    { label: '0% Assembled', val: 0.0 },
    { label: '35% Outer Shells', val: 0.35 },
    { label: '70% Modules', val: 0.70 },
    { label: '100% Full Explode', val: 1.0 },
  ];

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 max-w-2xl w-full px-4">
      <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-2xl p-4 shadow-2xl shadow-slate-950 text-slate-100 flex flex-col gap-3">
        {/* Top Control Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={onTogglePlay}
              className={`p-2.5 rounded-xl font-bold transition-all flex items-center gap-2 text-xs shadow-lg ${
                isPlaying
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-amber-500/25'
                  : 'bg-rose-500 text-white hover:bg-rose-400 shadow-rose-500/30'
              }`}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-slate-950" /> : <Play className="w-4 h-4 fill-white" />}
              <span>{isPlaying ? 'Pause Loop' : 'Auto Explode Loop'}</span>
            </button>

            <button
              onClick={onToggleAutoRotate}
              className={`p-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors border ${
                autoRotate
                  ? 'bg-rose-500/20 border-rose-500/60 text-rose-300'
                  : 'bg-slate-800/80 border-slate-700/60 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <RotateCw className={`w-4 h-4 ${autoRotate ? 'animate-spin' : ''}`} />
              <span>Orbit Camera</span>
            </button>
          </div>

          {/* Explosion Percentage Readout */}
          <div className="flex items-center gap-2 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800 font-mono text-xs">
            <Sliders className="w-3.5 h-3.5 text-rose-400" />
            <span className="text-slate-400">EXPLODE:</span>
            <span className="font-extrabold text-rose-400 text-sm">{percentage}%</span>
          </div>
        </div>

        {/* Explosion Range Slider */}
        <div className="relative flex items-center">
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={explosionProgress}
            onChange={(e) => onProgressChange(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500 focus:outline-none"
          />
        </div>

        {/* Step Preset Buttons */}
        <div className="grid grid-cols-4 gap-2">
          {presets.map((p) => {
            const isActive = Math.abs(explosionProgress - p.val) < 0.05;
            return (
              <button
                key={p.label}
                onClick={() => onProgressChange(p.val)}
                className={`py-1.5 px-2 rounded-lg text-xs font-medium transition-all text-center border ${
                  isActive
                    ? 'bg-rose-500/20 border-rose-500/80 text-rose-300 font-bold'
                    : 'bg-slate-800/50 border-slate-700/40 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
