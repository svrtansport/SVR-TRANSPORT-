import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle, HelpCircle, ShieldCheck } from 'lucide-react';
import { LoadPost } from '../types';

interface VehicleTypeProps {
  onBack: () => void;
  onSelectVehicleType: (vehicleType: string) => void;
  selectedLoad: LoadPost | null;
}

interface VehicleOption {
  type: string;
  capacity: string;
  bestFor: string;
  iconBg: string;
  svgName: string;
}

const VEHICLE_OPTIONS: VehicleOption[] = [
  {
    type: 'Mini Truck',
    capacity: '1.5 - 2.5 Tons',
    bestFor: 'Intra-city deliveries, small carton boxes, furniture',
    iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-150',
    svgName: 'mini'
  },
  {
    type: 'Pickup',
    capacity: '2.5 - 4 Tons',
    bestFor: 'E-commerce dispatches, wholesale vegetables, light steel',
    iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-150',
    svgName: 'pickup'
  },
  {
    type: 'Open Truck',
    capacity: '9 - 16 Tons',
    bestFor: 'Raw iron, timber logs, brick yards, bulk heavy stones',
    iconBg: 'bg-blue-50 text-blue-600 border-blue-150',
    svgName: 'open'
  },
  {
    type: 'Container',
    capacity: '15 - 25 Tons',
    bestFor: 'Premium electronics, high-value FMCG, apparel cartons',
    iconBg: 'bg-amber-50 text-amber-600 border-amber-150',
    svgName: 'container'
  },
  {
    type: 'Trailer',
    capacity: '25 - 40 Tons',
    bestFor: 'Heavy industrial structures, concrete girders, import containers',
    iconBg: 'bg-cyan-50 text-cyan-600 border-cyan-155',
    svgName: 'trailer'
  },
  {
    type: 'Tanker',
    capacity: '18 - 25 Tons',
    bestFor: 'Petroleum products, milk logistics, chemical solvents',
    iconBg: 'bg-pink-50 text-pink-600 border-pink-150',
    svgName: 'tanker'
  }
];

export default function VehicleTypeScreen({ onBack, onSelectVehicleType, selectedLoad }: VehicleTypeProps) {
  const [selected, setSelected] = useState(selectedLoad?.truckType || 'Open Truck');

  const handleContinue = () => {
    onSelectVehicleType(selected);
  };

  return (
    <div className="flex flex-col h-full bg-[#FAFCFF] text-slate-800">
      
      {/* Top Header */}
      <div className="bg-[#0A2540] text-white px-5 py-4 shrink-0 flex items-center justify-between sticky top-0 z-20 shadow-md">
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={onBack}
            className="p-1 pb-1.5 hover:bg-white/10 rounded-full transition-all cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h2 className="text-sm font-black tracking-tight uppercase">Select Vehicle Class</h2>
            <p className="text-[9px] text-blue-200 uppercase font-mono tracking-wider">Marketplace Truck Registry</p>
          </div>
        </div>
        <HelpCircle className="h-4.5 w-4.5 text-blue-300" />
      </div>

      {/* Main selection container */}
      <div className="flex-grow flex flex-col justify-between p-4 overflow-y-auto">
        
        {/* Helper load reference context */}
        {selectedLoad && (
          <div className="bg-blue-50/50 rounded-2xl p-3 border border-blue-105 mb-3 flex items-center justify-between text-xs">
            <div>
              <span className="text-[9px] text-[#0F52BA] font-extrabold uppercase font-mono">Assigned Cargo</span>
              <p className="font-extrabold text-slate-800">{selectedLoad.materialType} ({selectedLoad.weight} Ton)</p>
            </div>
            <div className="text-right">
              <span className="text-[9px] text-slate-400 block font-mono">Proposed Budget</span>
              <p className="font-extrabold text-slate-800">₹{selectedLoad.expectedRent.toLocaleString('en-IN')}</p>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <div className="pl-1 py-1">
            <h4 className="text-sm font-black text-slate-800">Available Vehicle Dimensions</h4>
            <p className="text-xs text-slate-500 mt-0.5">Choose the appropriate fleet grade matching your bulk payload weight limits.</p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {VEHICLE_OPTIONS.map((opt) => (
              <div
                key={opt.type}
                onClick={() => setSelected(opt.type)}
                className={`flex gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                  selected === opt.type 
                    ? 'border-[#0F52BA] bg-blue-50/20 shadow-md shadow-blue-100/30' 
                    : 'border-slate-100 bg-white hover:border-slate-200'
                }`}
              >
                {/* Truck icon badge with custom background color */}
                <div className={`h-12 w-12 rounded-xl border shrink-0 flex items-center justify-center font-bold text-xs ${opt.iconBg}`}>
                  {/* Standardized simplified vector illustrations placeholder */}
                  <span className="font-mono text-[9px] uppercase tracking-wide">{opt.svgName}</span>
                </div>

                <div className="flex-grow text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold text-sm text-slate-800">{opt.type}</span>
                    {selected === opt.type && (
                      <CheckCircle className="h-4.5 w-4.5 text-[#0F52BA]" />
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2 mt-1 text-slate-500">
                    <span className="font-mono font-bold text-[#0F52BA] text-[10px] bg-slate-100 px-1.5 py-0.5 rounded">
                      Cap: {opt.capacity}
                    </span>
                    <span className="truncate max-w-[150px] font-medium text-[11px]">{opt.bestFor}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Continue triggers details display */}
        <button
          onClick={handleContinue}
          className="w-full mt-6 bg-[#0F52BA] hover:bg-blue-700 text-white font-extrabold py-4 rounded-xl shadow-lg shadow-blue-500/20 text-xs tracking-wider uppercase font-mono cursor-pointer transition-all flex items-center justify-center gap-2"
        >
          <span>Calculate Route & Rent</span>
        </button>

      </div>
    </div>
  );
}
