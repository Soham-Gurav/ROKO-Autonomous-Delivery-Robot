import React from 'react';
import { Layers, Eye, Zap, RefreshCw, FileText, Sparkles, Box } from 'lucide-react';

interface HeaderBarProps {
  xrayMode: boolean;
  onToggleXray: () => void;
  neonMode: boolean;
  onToggleNeon: () => void;
  wiringMode: boolean;
  onToggleWiring: () => void;
  wireframeMode: boolean;
  onToggleWireframe: () => void;
  isBomOpen: boolean;
  onToggleBom: () => void;
  onResetCamera: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  xrayMode,
  onToggleXray,
  neonMode,
  onToggleNeon,
  wiringMode,
  onToggleWiring,
  wireframeMode,
  onToggleWireframe,
  isBomOpen,
  onToggleBom,
  onResetCamera
}) => {
  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80 px-6 flex items-center justify-between z-40 text-slate-100">
      {/* Brand Title */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1 font-extrabold text-rose-500 text-lg tracking-widest font-mono">
          <span>///</span>
        </div>
        <div>
          <h1 className="font-extrabold text-base tracking-wider uppercase bg-gradient-to-r from-white via-slate-200 to-rose-400 bg-clip-text text-transparent">
            ROKO DELIVERY VEHICLE
          </h1>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="flex items-center gap-1 text-rose-400 font-mono">
              <Box className="w-3 h-3" /> Rover.stl
            </span>
            <span>•</span>
            <span>3D Animated Exploded CAD View</span>
          </div>
        </div>
      </div>

      {/* Action Toolbar */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleXray}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all border ${
            xrayMode
              ? 'bg-rose-500/20 border-rose-500/60 text-rose-300 shadow-lg shadow-rose-500/20'
              : 'bg-slate-900 border-slate-700/60 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Eye className="w-4 h-4" />
          <span>X-Ray Glass</span>
        </button>

        <button
          onClick={onToggleWiring}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all border ${
            wiringMode
              ? 'bg-indigo-500/20 border-indigo-500/60 text-indigo-300 shadow-lg shadow-indigo-500/20'
              : 'bg-slate-900 border-slate-700/60 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Zap className="w-4 h-4 text-amber-400" />
          <span>Wiring Circuit</span>
        </button>

        <button
          onClick={onToggleNeon}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all border ${
            neonMode
              ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/40 border-rose-400'
              : 'bg-slate-900 border-slate-700/60 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4 text-yellow-300" />
          <span>Neon Glow</span>
        </button>

        <button
          onClick={onToggleWireframe}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all border ${
            wireframeMode
              ? 'bg-cyan-500/20 border-cyan-500/60 text-cyan-300'
              : 'bg-slate-900 border-slate-700/60 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>CAD Mesh</span>
        </button>

        <button
          onClick={onResetCamera}
          className="p-2 rounded-lg bg-slate-900 border border-slate-700/60 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          title="Reset Camera View"
        >
          <RefreshCw className="w-4 h-4" />
        </button>

        <div className="h-6 w-px bg-slate-800 mx-1" />

        <button
          onClick={onToggleBom}
          className={`px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-all border ${
            isBomOpen
              ? 'bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-500/30'
              : 'bg-rose-500/10 border-rose-500/40 text-rose-300 hover:bg-rose-500/20'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>BOM Parts List</span>
        </button>
      </div>
    </header>
  );
};
