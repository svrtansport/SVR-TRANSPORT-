import { motion } from 'motion/react';
import { ArrowLeft, Clock, MapPin, Navigation, Compass, IndianRupee, Landmark, HelpCircle } from 'lucide-react';
import { LoadPost } from '../types';

interface RentDisplayProps {
  onBack: () => void;
  onContinue: () => void;
  selectedLoad: LoadPost | null;
  selectedVehicleType: string;
}

export default function RentDisplayScreen({
  onBack,
  onContinue,
  selectedLoad,
  selectedVehicleType
}: RentDisplayProps) {
  const fromLoc = selectedLoad?.fromLocation || 'Mumbai, MH';
  const toLoc = selectedLoad?.toLocation || 'Delhi NCR';
  const proposedRent = selectedLoad?.expectedRent || 38000;

  // Let's compute a mock realistic distance/duration based on city initials
  const rawDist = Math.floor(400 + Math.random() * 1200);
  const hourDuration = Math.floor(rawDist / 50); // average 50km/hr for trucks in India
  const isDays = hourDuration > 24;
  const timeStr = isDays 
    ? `${Math.floor(hourDuration / 24)} Days, ${hourDuration % 24} Hours`
    : `${hourDuration} Hours`;

  // Dynamic Rent Breakdown computation conforming to the 7th screen goals
  const basePrice = Math.floor(proposedRent * 0.72);
  const fuelCharge = Math.floor(proposedRent * 0.18);
  const tollTax = Math.floor(proposedRent * 0.06);
  const platformFee = Math.floor(proposedRent * 0.04);
  const totalInvoicedValue = basePrice + fuelCharge + tollTax + platformFee;

  // Render high quality localized SVG drawings of specific trucks based on selected type
  const renderTruckGraphic = () => {
    switch (selectedVehicleType) {
      case 'Mini Truck':
        return (
          <svg className="w-40 h-20 text-blue-600" viewBox="0 0 160 80" fill="currentColor">
            <rect x="20" y="40" width="70" height="25" rx="2" fill="#0F52BA" />
            <path d="M90 45 L115 45 L125 55 L125 65 L90 65 Z" fill="#1A365D" />
            <rect x="30" y="30" width="55" height="15" fill="#3B82F6" opacity="0.3" id="cargo-load" />
            <circle cx="40" cy="65" r="8" fill="#1E293B" />
            <circle cx="105" cy="65" r="8" fill="#1E293B" />
            <rect x="95" y="48" width="15" height="8" fill="white" opacity="0.5" />
          </svg>
        );
      case 'Container':
        return (
          <svg className="w-40 h-20 text-amber-600" viewBox="0 0 160 80" fill="currentColor">
            <rect x="15" y="25" width="85" height="35" rx="3" fill="#D97706" />
            <rect x="100" y="38" width="30" height="22" rx="2" fill="#1E293B" />
            <path d="M130 42 L145 42 L150 50 L150 60 L130 60 Z" fill="#0F172A" />
            <circle cx="35" cy="60" r="9" fill="#0F172A" />
            <circle cx="55" cy="60" r="9" fill="#0F172A" />
            <circle cx="85" cy="60" r="9" fill="#0F172A" />
            <circle cx="130" cy="60" r="9" fill="#0F172A" />
            <line x1="15" y1="25" x2="15" y2="60" stroke="#F59E0B" strokeWidth="2" />
            <line x1="57" y1="25" x2="57" y2="60" stroke="#F59E0B" strokeWidth="2" />
          </svg>
        );
      case 'Tanker':
        return (
          <svg className="w-40 h-20 text-slate-500" viewBox="0 0 160 80" fill="currentColor">
            <rect x="15" y="28" width="85" height="30" rx="15" fill="#64748B" />
            <rect x="100" y="38" width="25" height="20" rx="2" fill="#1E293B" />
            <path d="M125 42 L138 42 L143 48 L143 58 L125 58 Z" fill="#0F172A" />
            <circle cx="35" cy="58" r="9" fill="#0F172A" />
            <circle cx="55" cy="58" r="9" fill="#0F172A" />
            <circle cx="80" cy="58" r="9" fill="#0F172A" />
            <circle cx="120" cy="58" r="9" fill="#0F172A" />
            <span className="text-[7px] text-white">HAZMAT</span>
          </svg>
        );
      case 'Trailer':
        return (
          <svg className="w-44 h-20 text-cyan-600" viewBox="0 0 180 80" fill="currentColor">
            <rect x="10" y="44" width="115" height="15" fill="#0891B2" />
            <rect x="15" y="25" width="105" height="20" fill="indigo" opacity="0.4" />
            <rect x="125" y="35" width="25" height="24" rx="2" fill="#1E293B" />
            <path d="M150 39 L162 39 L168 46 L168 59 L150 59 Z" fill="#010409" />
            <circle cx="30" cy="59" r="8" fill="#111" />
            <circle cx="48" cy="59" r="8" fill="#111" />
            <circle cx="85" cy="59" r="8" fill="#111" />
            <circle cx="102" cy="59" r="8" fill="#111" />
            <circle cx="145" cy="59" r="8" fill="#111 text-slate-100" />
          </svg>
        );
      case 'Pickup':
        return (
          <svg className="w-40 h-20 text-emerald-600" viewBox="0 0 160 80" fill="currentColor">
            <rect x="25" y="42" width="60" height="20" fill="#059669" />
            <path d="M85 45 L105 45 L112 52 L112 62 L85 62 Z" fill="#1E293B" />
            <rect x="30" y="32" width="50" height="12" fill="#10B981" opacity="0.3" />
            <circle cx="45" cy="62" r="7.5" fill="#111" />
            <circle cx="98" cy="62" r="7.5" fill="#111" />
          </svg>
        );
      default: // Open Truck default high quality CAD vector
        return (
          <svg className="w-40 h-20 text-blue-800" viewBox="0 0 160 80" fill="currentColor">
            <rect x="20" y="35" width="80" height="25" rx="1" fill="#1E293B" />
            <rect x="100" y="38" width="25" height="22" rx="2" fill="#1E293B" />
            <path d="M125 42 L138 42 L143 47 L143 60 L125 60 Z" fill="#0F172A" />
            <circle cx="40" cy="60" r="9" fill="#0F172A" />
            <circle cx="60" cy="60" r="9" fill="#0F172A" />
            <circle cx="85" cy="60" r="9" fill="#0F172A" />
            <circle cx="120" cy="60" r="9" fill="#0F172A" />
            <rect x="25" y="25" width="70" height="12" fill="#4B5563" />
          </svg>
        );
    }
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
            <h2 className="text-sm font-black tracking-tight uppercase">Fare Display Overview</h2>
            <p className="text-[9px] text-blue-200 uppercase font-mono tracking-wider">Computed Logistics Rate</p>
          </div>
        </div>
        <HelpCircle className="h-4.5 w-4.5 text-blue-300" />
      </div>

      <div className="flex-grow flex flex-col justify-between p-4 overflow-y-auto space-y-4">
        
        {/* Route Details Card */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-50 text-[#0F52BA] rounded-xl border border-blue-105">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="text-xs font-bold text-slate-800">{fromLoc.split(',')[0]}</span>
                <span className="text-slate-400 font-mono text-[10px]">➔</span>
                <span className="text-xs font-bold text-slate-800">{toLoc.split(',')[0]}</span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium">Verified National Highway Code Route</p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs font-black text-[#0F52BA] block font-mono">{rawDist} KM</span>
            <span className="text-[9px] text-slate-400 uppercase font-mono">Trip Distance</span>
          </div>
        </div>

        {/* Dynamic Truck Visual Stage */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute top-3 left-3">
            <span className="text-[9px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded uppercase tracking-wide">
              {selectedVehicleType}
            </span>
          </div>

          {/* Render Vector */}
          <div className="py-4">
            {renderTruckGraphic()}
          </div>

          <div className="flex items-center gap-2 text-slate-500 text-xs mt-2 bg-slate-50 px-4 py-1.5 rounded-full border border-slate-100">
            <Clock className="h-4 w-4 text-[#0F52BA]" />
            <span className="font-semibold">Estimated Transit: <strong className="text-slate-800 font-bold">{timeStr}</strong></span>
          </div>
        </div>

        {/* Rent breakdown Section */}
        <div className="bg-white rounded-2xl p-5 shadow-lg shadow-blue-100/20 border border-slate-100 space-y-3.5">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">
            FREIGHT RATE AUDIT BREAKDOWN
          </h4>

          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between items-center text-slate-500">
              <span>Base Haul Freight:</span>
              <span className="font-bold text-slate-800 font-mono">₹{basePrice.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between items-center text-slate-500">
              <span>National Fuel Surcharge (18%):</span>
              <span className="font-bold text-slate-800 font-mono">₹{fuelCharge.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between items-center text-slate-500">
              <span>NHAI Electronic Toll & Green Taxes:</span>
              <span className="font-bold text-slate-800 font-mono">₹{tollTax.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between items-center text-slate-500">
              <span>SVR Group Facilitator Fee (4%):</span>
              <span className="font-bold text-[#0F52BA] font-mono">₹{platformFee.toLocaleString('en-IN')}</span>
            </div>

            <div className="border-t border-dashed border-slate-200 my-2 pt-3 flex justify-between items-center">
              <span className="font-extrabold text-sm text-slate-800">GUARANTEED RATE:</span>
              <div className="text-right">
                <span className="text-lg font-black text-[#0F52BA] block font-mono">₹{totalInvoicedValue.toLocaleString('en-IN')}</span>
                <span className="text-[8px] text-slate-400 uppercase block tracking-widest font-mono">ALL TAXES INCLUDED</span>
              </div>
            </div>
          </div>
        </div>

        {/* Regulatory insurance advice badge */}
        <div className="bg-emerald-50 rounded-2xl p-3 border border-emerald-200/50 flex gap-2 items-start text-xs text-emerald-800">
          <Landmark className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Free Goods Cover included:</strong> Supported by SVR Group Guarantee for damage protection worth up to ₹5,00,000 for verified shipments.
          </p>
        </div>

        {/* Bottom Continue Action */}
        <button
          onClick={onContinue}
          className="w-full bg-[#0F52BA] hover:bg-blue-700 text-white font-extrabold py-4 rounded-xl shadow-lg shadow-blue-500/20 text-xs tracking-wider uppercase font-mono cursor-pointer transition-all flex items-center justify-center gap-1.5"
        >
          <span>Find Drivers & Book Now</span>
          <ArrowLeft className="h-4 w-4 transform rotate-180" />
        </button>

      </div>
    </div>
  );
}
