import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  MapPin, 
  Clock, 
  Truck, 
  Play, 
  CheckCircle2, 
  PhoneCall, 
  ShieldCheck, 
  Compass, 
  AlertCircle 
} from 'lucide-react';
import { databaseService } from '../firebase';
import { Booking } from '../types';

interface TrackingProps {
  onBack: () => void;
  activeBooking: Booking | null;
  onStatusChange: () => void;
}

export default function TrackingScreen({ onBack, activeBooking, onStatusChange }: TrackingProps) {
  const [booking, setBooking] = useState<Booking | null>(activeBooking);
  const [simStep, setSimStep] = useState(0); // For live map checkpoint simulation
  const [localStatus, setLocalStatus] = useState<'pending' | 'started' | 'completed'>(activeBooking?.status || 'pending');

  useEffect(() => {
    setBooking(activeBooking);
    if (activeBooking) {
      setLocalStatus(activeBooking.status);
      if (activeBooking.status === 'started') {
        setSimStep(1); // mid way on highway
      } else if (activeBooking.status === 'completed') {
        setSimStep(2); // arrived at end city
      } else {
        setSimStep(0); // loaded at origin
      }
    }
  }, [activeBooking]);

  if (!booking) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-[#FAFCFF] p-6 text-center text-slate-500">
        <AlertCircle className="h-12 w-12 text-slate-350 mb-3 animate-pulse" />
        <h4 className="font-extrabold text-[#0A2540]">No Current Active Booking</h4>
        <p className="text-xs mt-1 max-w-[220px]">Book a delivery cargo on the dashboard load panel to verify tracking loops.</p>
        <button 
          onClick={onBack}
          className="mt-4 bg-[#0F52BA] text-white px-5 py-2.5 rounded-xl font-bold text-xs"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  // Simulates status update in the Database (triggers real-time react updates)
  const handleSimulateStatus = async (newStatus: 'pending' | 'started' | 'completed') => {
    try {
      await databaseService.updateBookingStatus(booking.id, newStatus);
      setLocalStatus(newStatus);
      if (newStatus === 'started') {
        setSimStep(1);
      } else if (newStatus === 'completed') {
        setSimStep(2);
      } else {
        setSimStep(0);
      }
      onStatusChange();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FAFCFF] text-slate-800 overflow-y-auto">
      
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
            <h2 className="text-sm font-black tracking-tight uppercase">Trip Watch Tracker</h2>
            <p className="text-[9px] text-blue-200 uppercase font-mono tracking-wider">GPS Live Telemetry</p>
          </div>
        </div>
        <span className="text-xs font-bold font-mono text-amber-400">
          ID: {booking.id.toUpperCase()}
        </span>
      </div>

      {/* Booking Status Progress Steps */}
      <div className="bg-white border-b border-slate-100 p-4 shrink-0">
        <div className="flex justify-between items-center w-full max-w-xs mx-auto">
          
          <div className="flex flex-col items-center">
            <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs border-2 ${
              localStatus === 'pending' || localStatus === 'started' || localStatus === 'completed'
                ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
                : 'bg-white text-slate-400 border-slate-200'
            }`}>
              1
            </div>
            <span className="text-[10px] text-slate-500 font-bold mt-1.5 font-sans">Booked</span>
          </div>

          <div className={`flex-grow h-1.5 mx-2 rounded ${
            localStatus === 'started' || localStatus === 'completed' ? 'bg-amber-400' : 'bg-slate-200'
          }`} />

          <div className="flex flex-col items-center">
            <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs border-2 ${
              localStatus === 'started' || localStatus === 'completed'
                ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
                : 'bg-white text-slate-400 border-slate-200'
            }`}>
              2
            </div>
            <span className="text-[10px] text-slate-500 font-bold mt-1.5 font-sans">In Transit</span>
          </div>

          <div className={`flex-grow h-1.5 mx-2 rounded ${
            localStatus === 'completed' ? 'bg-emerald-500' : 'bg-slate-200'
          }`} />

          <div className="flex flex-col items-center">
            <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs border-2 ${
              localStatus === 'completed'
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white text-slate-400 border-slate-200'
            }`}>
              3
            </div>
            <span className="text-[10px] text-slate-500 font-bold mt-1.5 font-sans">Delivered</span>
          </div>

        </div>
      </div>

      {/* Live Map Preview Illustration Section */}
      <div className="p-4 space-y-4">
        
        {/* Dynamic Map canvas wrapper */}
        <div className="bg-[#DFEAF5] rounded-3xl h-52 relative overflow-hidden border-2 border-white shadow-inner shadow-slate-900/10 flex flex-col justify-between p-4">
          
          {/* Abstract topography curves in map background */}
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <svg className="w-full h-full text-blue-900" viewBox="0 0 400 200" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M 0 50 Q 100 80 200 40 T 400 90" />
              <path d="M 0 100 Q 120 150 220 110 T 400 140" strokeWidth="0.5" />
              <path d="M 0 160 Q 140 180 280 130 T 400 180" />
            </svg>
          </div>

          {/* Animated highway lane line */}
          <div className="absolute top-[48%] left-0 right-0 h-4 bg-[#475569] pointer-events-none flex items-center justify-between px-1">
            <div className="absolute inset-0 flex justify-between px-4 items-center">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-1 w-4 bg-amber-400 opacity-80 rounded" />
              ))}
            </div>
          </div>

          {/* Point A (Pickup Pin Label) */}
          <div className="absolute left-[8%] top-[25%] z-10 flex flex-col items-center text-center">
            <div className="bg-blue-600 text-white p-1 rounded-full shadow border border-white">
              <MapPin className="h-4 w-4" />
            </div>
            <span className="text-[8px] bg-white font-extrabold text-blue-900 px-1.5 py-0.5 rounded shadow mt-1 font-mono uppercase truncate max-w-[80px]">
              {booking.fromLocation.split(',')[0]}
            </span>
          </div>

          {/* Animated Cargo Truck Logo sliding on highway checkpoints */}
          <motion.div 
            animate={{ 
              left: simStep === 0 ? "18%" : simStep === 1 ? "48%" : "72%",
              top: simStep === 0 ? "35%" : simStep === 1 ? "42%" : "35%"
            }}
            transition={{ type: 'spring', stiffness: 50, damping: 12 }}
            className="absolute z-20 shrink-0 flex flex-col items-center pointer-events-none"
          >
            <div className="bg-[#050B14] border border-amber-400 text-amber-500 p-2.5 rounded-2xl shadow-xl shadow-slate-900/30 flex items-center justify-center">
              <Truck className="h-5 w-5 animate-pulse" />
            </div>
            <div className="h-2 w-2 bg-[#050B14] transform rotate-45 -mt-1 border-r border-b border-amber-400" />
          </motion.div>

          {/* Point B (Delivery Pin Label) */}
          <div className="absolute right-[8%] top-[25%] z-10 flex flex-col items-center text-center">
            <div className="bg-amber-500 text-white p-1 rounded-full shadow border border-white">
              <MapPin className="h-4 w-4" />
            </div>
            <span className="text-[8px] bg-white font-extrabold text-amber-900 px-1.5 py-0.5 rounded shadow mt-1 font-mono uppercase truncate max-w-[80px]">
              {booking.toLocation.split(',')[0]}
            </span>
          </div>

          {/* Live telemetry speed display */}
          <div className="w-full flex justify-between z-10 mt-auto bg-slate-900/80 text-white p-2 rounded-xl backdrop-blur-sm border border-slate-750 font-mono text-[9px] tracking-wide">
            <span className="text-emerald-400">GPS CONNECTED • ACTIVE LINK</span>
            <span>Est Speed: {localStatus === 'started' ? '48 KM/HR' : '0 KM/HR'}</span>
          </div>

        </div>

        {/* Live status Simulation Controllers for testing */}
        <div className="bg-slate-100 p-3 rounded-2xl border border-slate-200">
          <p className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest text-center mb-2">Simulate Fleet Operations Context</p>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleSimulateStatus('pending')}
              className={`py-2 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                localStatus === 'pending'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white text-slate-650 border border-slate-205'
              }`}
            >
              At Loading Dock
            </button>
            <button
              onClick={() => handleSimulateStatus('started')}
              className={`py-2 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                localStatus === 'started'
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'bg-white text-slate-655 border border-slate-205'
              }`}
            >
              Dispatched Driver
            </button>
            <button
              onClick={() => handleSimulateStatus('completed')}
              className={`py-2 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                localStatus === 'completed'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white text-slate-660 border border-slate-205'
              }`}
            >
              Confirm Arrived
            </button>
          </div>
        </div>

        {/* Dynamic Route Info Summary Cards */}
        <div className="bg-white rounded-3xl p-5 shadow-lg shadow-blue-100/20 border border-slate-100 space-y-4">
          
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <div>
              <span className="text-[9px] text-[#0F52BA] font-extrabold uppercase font-mono block">expected delivery</span>
              <p className="text-xs font-black text-slate-850 mt-0.5">{booking.expectedDeliveryTime}</p>
            </div>
            
            <div className="text-right">
              <span className="text-[9px] text-slate-400 font-mono block">remaining time</span>
              <p className="text-xs font-black text-[#0F52BA] mt-0.5">{localStatus === 'completed' ? 'Arrived' : booking.remainingTime}</p>
            </div>
          </div>

          <div className="space-y-3.5 text-xs">
            
            <div className="flex items-start gap-3">
              <div className="h-6 w-6 rounded-full bg-blue-50 text-[#0F52BA] shrink-0 flex items-center justify-center font-bold text-[10px]">A</div>
              <div>
                <p className="text-[9px] text-slate-440 uppercase font-mono font-bold">origin warehouse</p>
                <p className="font-extrabold text-slate-800 mt-0.5 text-xs">{booking.fromLocation}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="h-6 w-6 rounded-full bg-amber-50 text-amber-600 shrink-0 flex items-center justify-center font-bold text-[10px]">B</div>
              <div>
                <p className="text-[9px] text-slate-440 uppercase font-mono font-bold">destination dump</p>
                <p className="font-extrabold text-slate-800 mt-0.5 text-xs">{booking.toLocation}</p>
              </div>
            </div>

            {/* Driver Detail Card for callouts */}
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex justify-between items-center my-2">
              <div className="flex items-center gap-2.5">
                <div className="h-10 w-10 rounded-full bg-[#0A2540] text-amber-400 flex items-center justify-center font-bold text-xs">
                  {booking.driverName.charAt(0)}
                </div>
                <div>
                  <h5 className="font-extrabold text-slate-800 text-xs">{booking.driverName}</h5>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase font-mono">{booking.vehicleNumber}</span>
                </div>
              </div>
              
              <a 
                href={`tel:${booking.driverPhone}`}
                className="bg-white border hover:bg-slate-50 border-slate-205 p-2.5 rounded-full text-slate-800 active:scale-95 transition-all shadow-sm"
              >
                <PhoneCall className="h-4.5 w-4.5" />
              </a>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
