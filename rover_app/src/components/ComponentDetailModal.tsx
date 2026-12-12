import type { RoverComponent } from '../data/componentsData';
import { X, Cpu, Wrench, Radio } from 'lucide-react';

interface ComponentDetailModalProps {
  component: RoverComponent | null;
  onClose: () => void;
}

export const ComponentDetailModal: React.FC<ComponentDetailModalProps> = ({ component, onClose }) => {
  if (!component) return null;

  return (
    <div className="fixed bottom-20 left-6 z-40 max-w-md w-full bg-slate-900/95 backdrop-blur-xl border border-rose-500/40 rounded-2xl p-5 text-slate-100 shadow-2xl shadow-slate-950/80 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold tracking-widest text-rose-400 uppercase bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
              {component.category.replace('_', ' ')}
            </span>
            <h3 className="text-base font-bold text-white mt-0.5">{component.name}</h3>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Bill Price Badge */}
      <div className="mt-4 p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
        <div>
          <span className="text-xs text-slate-400">Receipt Pricing</span>
          <div className="text-lg font-bold text-rose-400 font-mono">
            {component.totalPrice > 0 ? `₹${component.totalPrice} INR` : 'Included with Chassis'}
            {component.qty > 1 && (
              <span className="text-xs text-slate-400 font-normal ml-2">({component.qty} units @ ₹{component.unitPrice})</span>
            )}
          </div>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-slate-400 block">Source</span>
          <span className="text-xs font-semibold text-slate-200">{component.billSource}</span>
        </div>
      </div>

      {/* Description */}
      <p className="text-xs text-slate-300 mt-3 leading-relaxed">
        {component.description}
      </p>

      {/* Technical Specifications */}
      <div className="mt-4">
        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Wrench className="w-3.5 h-3.5 text-rose-400" />
          Technical Specifications
        </h4>
        <div className="grid grid-cols-2 gap-2 text-xs">
          {Object.entries(component.specs).map(([key, value]) => (
            <div key={key} className="p-2 rounded-lg bg-slate-800/50 border border-slate-700/40">
              <span className="text-[10px] text-slate-400 block">{key}</span>
              <span className="font-semibold text-slate-200 text-xs truncate block">{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Wiring & Circuit Info */}
      <div className="mt-3 p-3 rounded-xl bg-indigo-950/30 border border-indigo-500/20 text-xs">
        <div className="font-semibold text-indigo-300 mb-1 flex items-center gap-1.5">
          <Radio className="w-3.5 h-3.5 text-indigo-400" />
          Wiring & Interface Connection
        </div>
        <div className="text-slate-300 text-[11px] leading-relaxed">
          {component.wiringInfo}
        </div>
      </div>
    </div>
  );
};
