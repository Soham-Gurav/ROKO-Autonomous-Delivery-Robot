import React, { useState } from 'react';
import { ROVER_COMPONENTS, TOTAL_BILL_COST } from '../data/componentsData';
import { 
  Search, Cpu, Zap, Battery, Activity, Compass, Disc, Box, 
  ChevronRight, FileText 
} from 'lucide-react';

interface BOMPanelProps {
  selectedComponentId: string | null;
  onSelectComponent: (id: string | null) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export const BOMPanel: React.FC<BOMPanelProps> = ({
  selectedComponentId,
  onSelectComponent,
  isOpen,
  onToggle
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [receiptFilter, setReceiptFilter] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All Parts' },
    { id: 'microcontroller', label: 'Controller' },
    { id: 'motor_driver', label: 'Motor Drivers' },
    { id: 'power', label: 'Power System' },
    { id: 'actuator', label: 'Motors & Servos' },
    { id: 'sensor', label: 'Sensors' },
    { id: 'wheels', label: 'Wheels' },
    { id: 'chassis', label: 'Body & Chassis' },
  ];

  const filteredComponents = ROVER_COMPONENTS.filter((comp) => {
    const matchesSearch = comp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      comp.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === 'all' || comp.category === activeCategory;
    const matchesReceipt = receiptFilter === 'all' || 
      (receiptFilter === 'r1' && comp.billSource.includes('Macnet')) ||
      (receiptFilter === 'r2' && comp.billSource.includes('4306'));
    return matchesSearch && matchesCategory && matchesReceipt;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'microcontroller': return <Cpu className="w-4 h-4 text-emerald-400" />;
      case 'motor_driver': return <Zap className="w-4 h-4 text-amber-400" />;
      case 'power': return <Battery className="w-4 h-4 text-rose-400" />;
      case 'actuator': return <Activity className="w-4 h-4 text-cyan-400" />;
      case 'sensor': return <Compass className="w-4 h-4 text-purple-400" />;
      case 'wheels': return <Disc className="w-4 h-4 text-orange-400" />;
      default: return <Box className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div
      className={`fixed top-16 right-0 bottom-0 w-96 bg-slate-900/95 backdrop-blur-xl border-l border-slate-800 text-slate-100 flex flex-col z-30 transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      {/* Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20">
            <FileText className="w-5 h-5 text-rose-400" />
          </div>
          <div>
            <h2 className="font-bold text-sm tracking-wide text-slate-100 uppercase">Bill of Materials (BOM)</h2>
            <p className="text-xs text-slate-400">Extracted from Estimate Quotations</p>
          </div>
        </div>
        <button
          onClick={onToggle}
          className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Bill Cost Summary Card */}
      <div className="p-4 bg-gradient-to-r from-rose-950/40 via-slate-900 to-slate-950 border-b border-slate-800">
        <div className="flex justify-between items-end">
          <div>
            <span className="text-xs font-semibold text-rose-400 uppercase tracking-wider">Total Hardware Cost</span>
            <div className="text-2xl font-extrabold text-white tracking-tight flex items-baseline gap-1 mt-0.5">
              <span className="text-rose-400 font-mono">₹</span>
              <span>{TOTAL_BILL_COST.toLocaleString('en-IN')}</span>
              <span className="text-xs text-slate-400 font-normal">INR</span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400">Total Items</span>
            <div className="text-sm font-bold text-slate-200">{ROVER_COMPONENTS.length} Modules</div>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <button
            onClick={() => setReceiptFilter(receiptFilter === 'r1' ? 'all' : 'r1')}
            className={`flex-1 py-1 px-2 text-xs rounded border text-center transition-colors ${
              receiptFilter === 'r1'
                ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                : 'bg-slate-800/60 border-slate-700/50 text-slate-400 hover:text-slate-200'
            }`}
          >
            Receipt 1 (Macnet): ₹2,900
          </button>
          <button
            onClick={() => setReceiptFilter(receiptFilter === 'r2' ? 'all' : 'r2')}
            className={`flex-1 py-1 px-2 text-xs rounded border text-center transition-colors ${
              receiptFilter === 'r2'
                ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                : 'bg-slate-800/60 border-slate-700/50 text-slate-400 hover:text-slate-200'
            }`}
          >
            Receipt 2 (Power): ₹636
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-3 border-b border-slate-800 bg-slate-950/40">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search parts, specs, voltage..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700/60 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-rose-500"
          />
        </div>

        {/* Category Pills */}
        <div className="flex gap-1.5 overflow-x-auto mt-2.5 pb-1 scrollbar-thin scrollbar-thumb-slate-800">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                activeCategory === cat.id
                  ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/25'
                  : 'bg-slate-800/80 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Components List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin scrollbar-thumb-slate-800">
        {filteredComponents.map((comp) => {
          const isSelected = selectedComponentId === comp.id;
          return (
            <div
              key={comp.id}
              onClick={() => onSelectComponent(isSelected ? null : comp.id)}
              className={`p-3 rounded-xl border transition-all cursor-pointer relative overflow-hidden group ${
                isSelected
                  ? 'bg-rose-950/30 border-rose-500/80 shadow-lg shadow-rose-950/50'
                  : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-800/40'
              }`}
            >
              {/* Selected highlight line */}
              {isSelected && <div className="absolute left-0 top-0 bottom-0 w-1 bg-rose-500" />}

              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <div className="p-2 rounded-lg bg-slate-800/80 border border-slate-700/50 mt-0.5">
                    {getCategoryIcon(comp.category)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-xs text-slate-100 group-hover:text-rose-300 transition-colors">
                      {comp.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700/50">
                        Qty: {comp.qty}
                      </span>
                      <span className="text-[10px] text-slate-400 truncate max-w-[120px]">
                        {comp.billSource}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs font-bold text-rose-400 font-mono">
                    {comp.totalPrice > 0 ? `₹${comp.totalPrice}` : 'Included'}
                  </div>
                  {comp.qty > 1 && comp.unitPrice > 0 && (
                    <div className="text-[10px] text-slate-400">@ ₹{comp.unitPrice}/ea</div>
                  )}
                </div>
              </div>

              {/* Quick Specs Snippet */}
              <div className="mt-2 pt-2 border-t border-slate-800/60 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-400">
                {Object.entries(comp.specs).slice(0, 2).map(([key, val]) => (
                  <div key={key} className="truncate">
                    <span className="text-slate-400">{key}:</span>{' '}
                    <span className="text-slate-300">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
