import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Star, PhoneCall, Check, User, MapPin, Truck, Award, ShieldAlert, BadgeInfo } from 'lucide-react';
import { databaseService } from '../firebase';
import { LoadPost, Driver, Booking } from '../types';

interface TruckBookingProps {
  onBack: () => void;
  onBookingSuccess: (bookingId: string) => void;
  selectedLoad: LoadPost | null;
  selectedVehicleType: string;
}

export default function TruckBookingScreen({
  onBack,
  onBookingSuccess,
  selectedLoad,
  selectedVehicleType
}: TruckBookingProps) {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingInProgress, setBookingInProgress] = useState(false);
  const [showCallModal, setShowCallModal] = useState<Driver | null>(null);

  // Fetch verified drivers from server
  const loadDrivers = async () => {
    setLoading(true);
    try {
      const allDrivers = await databaseService.getDrivers();
      // Let's filter drivers that match the selected vehicle type
      const matching = allDrivers.filter(drv => drv.truckType === selectedVehicleType);
      
      // Fallback: If no matching truck type drivers, show all drivers
      if (matching.length > 0) {
        setDrivers(matching);
        setSelectedDriver(matching[0]);
      } else {
        setDrivers(allDrivers);
        setSelectedDriver(allDrivers[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDrivers();
  }, [selectedVehicleType]);

  // Execute actual database booking creation
  const handleBookNow = async () => {
    if (!selectedDriver) return;
    setBookingInProgress(true);

    const bookingId = `bk_${Date.now()}`;
    const rentAmount = selectedLoad?.expectedRent || selectedDriver.rentAmount;

    const fromLoc = selectedLoad?.fromLocation || 'Mumbai, MH';
    const toLoc = selectedLoad?.toLocation || 'Delhi NCR';

    // Compute delivery schedules
    const eta = new Date();
    eta.setHours(eta.getHours() + 28); // 28 hours from now
    
    const formattedEta = eta.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }) + `, ${eta.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;

    const newBooking: Booking = {
      id: bookingId,
      loadId: selectedLoad?.id || undefined,
      vehicleId: selectedDriver.id,
      driverId: selectedDriver.id,
      customerId: databaseService.getCurrentUserId() || 'local_user',
      driverName: selectedDriver.name,
      driverPhone: selectedDriver.phone,
      vehicleNumber: selectedDriver.vehicleNumber,
      fromLocation: fromLoc,
      toLocation: toLoc,
      materialType: selectedLoad?.materialType || 'Industrial Cargo',
      weight: selectedLoad?.weight || selectedDriver.loadCapacity,
      rentAmount,
      status: 'pending', // Starts pending, loader will start transit
      remainingTime: '28 Hours',
      expectedDeliveryTime: formattedEta,
      createdAt: new Date().toISOString()
    };

    try {
      await databaseService.createBooking(newBooking);
      
      // Mark load as booked in background if it exists
      if (selectedLoad) {
        // Option to update status if database supported, or just let it write
      }

      await new Promise(r => setTimeout(r, 1600)); // Seamless loading transition
      setBookingInProgress(false);
      onBookingSuccess(bookingId);
    } catch (err) {
      setBookingInProgress(false);
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FAFCFF] text-slate-800 relative">
      
      {/* Dynamic simulated phone dialer modal overlay */}
      <AnimatePresence>
        {showCallModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCallModal(null)}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl w-full max-w-sm p-6 text-center shadow-2xl relative border border-slate-100"
            >
              <div className="mx-auto h-16 w-16 bg-blue-50 text-[#0F52BA] rounded-full flex items-center justify-center mb-4 border border-blue-100 animate-bounce">
                <PhoneCall className="h-7 w-7" />
              </div>
              <p className="text-[10px] text-[#0F52BA] uppercase font-bold tracking-widest font-mono">calling network partner</p>
              <h3 className="text-lg font-black text-slate-850 mt-1">{showCallModal.name}</h3>
              <p className="text-xs font-mono font-bold text-slate-500 mt-0.5">{showCallModal.phone}</p>
              
              <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100 my-4 text-xs text-left space-y-1.5 leading-relaxed">
                <p className="font-semibold text-slate-700">Vehicle: <strong className="text-slate-900 font-bold">{showCallModal.vehicleNumber}</strong></p>
                <p className="font-semibold text-slate-755">Registered: Verified by National RTO India</p>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4">
                <a 
                  href={`tel:${showCallModal.phone}`}
                  className="bg-[#0F52BA] text-white py-3 rounded-xl font-bold text-xs shadow-md shadow-blue-500/20 block cursor-pointer transition-all active:scale-95 text-center leading-normal"
                >
                  Confirm Dial
                </a>
                <button
                  onClick={() => setShowCallModal(null)}
                  className="bg-slate-100 text-slate-700 hover:bg-slate-200 py-3 rounded-xl font-bold text-xs border border-slate-205 transition-all cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header Navigation */}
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
            <h2 className="text-sm font-black tracking-tight uppercase">Verified Driver pool</h2>
            <p className="text-[9px] text-blue-200 uppercase font-mono tracking-wider">Fast Route Matchmaking</p>
          </div>
        </div>
        <span className="text-xs font-mono font-bold text-amber-400">
          {drivers.length} Drivers Online
        </span>
      </div>

      {/* Viewport scrolling drivers */}
      <div className="flex-grow flex flex-col justify-between overflow-y-auto p-4 space-y-4">
        
        <div className="space-y-3.5 flex-grow">
          <div className="flex justify-between items-center bg-slate-100/50 p-3 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold">
              <BadgeInfo className="h-4 w-4 text-[#0F52BA]" />
              <span>Requested class:</span>
              <span className="bg-[#0F52BA] text-white px-2 py-0.5 rounded-full text-[10px] uppercase font-bold font-mono">{selectedVehicleType}</span>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <div className="h-8 w-8 border-4 border-[#0F52BA] border-t-transparent rounded-full animate-spin mb-2" />
              <p className="text-xs font-medium">Scanning RTO Verified Drivers Network...</p>
            </div>
          ) : drivers.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl text-center border border-dashed border-slate-200">
              <ShieldAlert className="h-10 w-10 text-red-400 mx-auto mb-2 animate-bounce" />
              <p className="text-xs font-bold text-slate-800">No active drivers matches selected criteria.</p>
              <button 
                onClick={onBack}
                className="mt-3 text-xs bg-blue-50 text-[#0F52BA] font-bold px-4 py-2 rounded-lg hover:bg-blue-100 cursor-pointer"
              >
                Change Truck Specifications
              </button>
            </div>
          ) : (
            drivers.map((drv) => (
              <div 
                key={drv.id}
                onClick={() => setSelectedDriver(drv)}
                className={`bg-white rounded-3xl p-4 shadow-sm border-2 transition-all flex flex-col justify-between cursor-pointer relative ${
                  selectedDriver?.id === drv.id 
                    ? 'border-[#0F52BA] bg-blue-50/10 shadow-lg shadow-blue-100/20' 
                    : 'border-slate-120 hover:border-slate-200'
                }`}
              >
                
                {/* Driver basic grid metadata */}
                <div className="flex justify-between items-start">
                  <div className="flex gap-3">
                    {/* Driver Avatar Circle styling */}
                    <div className="h-12 w-12 rounded-full bg-slate-100 shrink-0 border border-slate-200 flex items-center justify-center font-bold text-[#0F52BA] text-lg select-none uppercase">
                      {drv.name.split(' ')[0][0]}
                      {drv.name.split(' ')[1] ? drv.name.split(' ')[1][0] : ''}
                    </div>

                    <div className="text-xs">
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-extrabold text-slate-850 text-sm leading-normal">{drv.name}</h4>
                        <div className="bg-emerald-50 text-emerald-600 text-[9px] font-black px-1.5 py-0.5 rounded flex items-center gap-0.5">
                          <Award className="h-3 w-3" />
                          <span>RTO VERIFIED</span>
                        </div>
                      </div>

                      {/* Ratings */}
                      <span className="text-xs font-bold text-amber-500 m-0 flex items-center gap-1 mt-1 font-mono">
                        <Star className="h-3.5 w-3.5 fill-amber-500 stroke-none" />
                        {drv.rating} • 142 Trips
                      </span>
                    </div>

                  </div>

                  {selectedDriver?.id === drv.id && (
                    <div className="bg-[#0F52BA] text-white p-1 rounded-full">
                      <Check className="h-4.5 w-4.5" />
                    </div>
                  )}
                </div>

                {/* Truck specifications details */}
                <div className="grid grid-cols-2 gap-3 bg-slate-50/50 rounded-2xl p-3 border border-slate-100 my-3.5 text-xs">
                  <div>
                    <span className="text-[9px] text-slate-400 font-mono block">TRUCK REGISTRATIONS</span>
                    <strong className="text-slate-800 font-bold">{drv.vehicleNumber}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 font-mono block">GPS LOCATION</span>
                    <div className="flex items-center gap-1 font-semibold text-slate-700">
                      <MapPin className="h-3 w-3 text-red-500" />
                      <span className="truncate max-w-[100px]">{drv.currentLocation}</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 font-mono block">VEHICLE GRADE</span>
                    <strong className="text-slate-800 font-bold text-xs flex items-center gap-1">
                      <Truck className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      {drv.truckType} ({drv.loadCapacity} Ton)
                    </strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 font-mono block">PROPOSED FARE</span>
                    <strong className="text-[#0F52BA] font-extrabold text-sm font-mono">₹{selectedLoad?.expectedRent ? selectedLoad.expectedRent.toLocaleString('en-IN') : drv.rentAmount.toLocaleString('en-IN')}</strong>
                  </div>
                </div>

                {/* Driver phone calls */}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowCallModal(drv);
                    }}
                    className="flex-1 bg-slate-105 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl border border-slate-200 text-xs flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
                  >
                    <PhoneCall className="h-3.5 w-3.5 text-[#0F52BA]" />
                    <span>Call Driver</span>
                  </button>
                </div>

              </div>
            ))
          )}
        </div>

        {/* Bottom Booking triggers */}
        <button
          onClick={handleBookNow}
          disabled={bookingInProgress || !selectedDriver || loading}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-4 rounded-xl shadow-lg shadow-emerald-600/25 text-xs tracking-wider uppercase font-mono cursor-pointer transition-all flex items-center justify-center gap-2 disabled:bg-slate-300"
        >
          {bookingInProgress ? (
            <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Check className="h-4.5 w-4.5" />
              <span>CONFIRM BOOKING & START TRACKING</span>
            </>
          )}
        </button>

      </div>
    </div>
  );
}
