import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building, 
  User, 
  MapPin, 
  PhoneCall, 
  FileCheck, 
  LogOut, 
  PlusCircle, 
  Truck, 
  ClipboardList, 
  SlidersHorizontal,
  Bookmark,
  Plus
} from 'lucide-react';
import { databaseService } from '../firebase';
import { UserProfile, LoadPost, VehiclePost } from '../types';

interface ProfileProps {
  userProfile: UserProfile;
  onLogout: () => void;
}

export default function ProfileScreen({ userProfile, onLogout }: ProfileProps) {
  const [loads, setLoads] = useState<LoadPost[]>([]);
  const [vehicles, setVehicles] = useState<VehiclePost[]>([]);
  const [viewSegment, setViewSegment] = useState<'loads' | 'vehicles'>('loads');
  
  // Post Vehicle Form state
  const [showPostVehicleModal, setShowPostVehicleModal] = useState(false);
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [truckType, setTruckType] = useState('Mini Truck');
  const [capacity, setCapacity] = useState('');
  const [currentLocation, setCurrentLocation] = useState('');
  const [loading, setLoading] = useState(false);

  const loadUserData = async () => {
    try {
      const allLoads = await databaseService.getLoads();
      const allVehicles = await databaseService.getVehicles();

      // Filter specifically posted by this user
      setLoads(allLoads.filter(ld => ld.postedBy === userProfile.id));
      setVehicles(allVehicles.filter(vh => vh.ownerId === userProfile.id));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadUserData();

    const handleUpdate = () => {
      loadUserData();
    };
    window.addEventListener('svr_db_update', handleUpdate);
    return () => window.removeEventListener('svr_db_update', handleUpdate);
  }, [userProfile.id]);

  // Handle Post Vehicle Form Submission
  const handlePostVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleNumber.trim() || !capacity || !currentLocation.trim()) {
      return;
    }
    setLoading(true);

    const vehicleId = `vh_${Date.now()}`;
    const newVehicle: VehiclePost = {
      id: vehicleId,
      vehicleNumber: vehicleNumber.trim().toUpperCase(),
      truckType,
      capacity: parseFloat(capacity),
      currentLocation: currentLocation.trim(),
      ownerId: userProfile.id,
      ownerName: userProfile.companyName,
      ownerPhone: userProfile.phoneNumber,
      status: 'available',
      createdAt: new Date().toISOString()
    };

    try {
      await databaseService.postVehicle(newVehicle);
      await new Promise(r => setTimeout(r, 1000));
      setLoading(false);
      setShowPostVehicleModal(false);
      // Reset form
      setVehicleNumber('');
      setCapacity('');
      setCurrentLocation('');
      loadUserData();
    } catch (err) {
      setLoading(false);
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FAFCFF] text-slate-800 overflow-y-auto">
      
      {/* Dynamic Pop-up Post Vehicle Modal Overlay */}
      <AnimatePresence>
        {showPostVehicleModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl relative border border-slate-100"
            >
              <h3 className="text-md font-extrabold text-[#0A2540] mb-4 flex items-center gap-2">
                <Truck className="h-5 w-5 text-[#0F52BA]" />
                <span>Post Transporter Truck</span>
              </h3>

              <form onSubmit={handlePostVehicle} className="space-y-4">
                
                {/* Vehicle plate number */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-500 block">Plate Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MH-12-CD-4512"
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-xs font-bold font-mono tracking-wide outline-none focus:border-blue-500"
                  />
                </div>

                {/* Truck specifications */}
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-500 block">Type</label>
                    <select
                      value={truckType}
                      onChange={(e) => setTruckType(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-3 text-xs font-bold outline-none"
                    >
                      <option value="Mini Truck">Mini Truck</option>
                      <option value="Pickup">Pickup</option>
                      <option value="Open Truck">Open Truck</option>
                      <option value="Container">Container</option>
                      <option value="Trailer">Trailer</option>
                      <option value="Tanker">Tanker</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-500 block">Cap (Tons)</label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 15"
                      value={capacity}
                      onChange={(e) => setCapacity(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-xs font-bold font-mono outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Current Location */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-500 block">Base Location</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Pune, Maharashtra"
                    value={currentLocation}
                    onChange={(e) => setCurrentLocation(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-xs font-semibold outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 mt-6 pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-[#0F52BA] text-white py-3 rounded-xl font-bold text-xs shadow-md shadow-blue-500/20 active:scale-95 transition-all text-center leading-normal"
                  >
                    {loading ? (
                      <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
                    ) : 'Register Truck'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPostVehicleModal(false)}
                    className="bg-slate-100 text-slate-750 hover:bg-slate-200 py-3 rounded-xl font-bold text-xs border border-slate-200"
                  >
                    Cancel
                  </button>
                </div>

              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Profile Header info card */}
      <div className="bg-gradient-to-b from-[#0A2540] to-[#0E355E] text-white p-6 shrink-0 relative overflow-hidden flex flex-col justify-between">
        
        {/* Top bar with back option / settings placeholder symbol */}
        <div className="flex justify-between items-center mb-6">
          <span className="text-[10px] font-mono tracking-widest text-blue-200 font-bold uppercase">svr company file</span>
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 px-3 py-1.5 rounded-full text-xs text-red-300 font-bold cursor-pointer hover:text-red-100 transition-all active:scale-95 ml-auto"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>

        {/* Corporate branding, profile title details */}
        <div className="flex items-start gap-4">
          <div className="h-16 w-16 bg-white text-[#0A2540] rounded-2xl shadow-xl flex items-center justify-center font-black text-2xl border-2 border-amber-400 select-none uppercase">
            {userProfile.companyName[0]}
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-black tracking-tight">{userProfile.companyName}</h2>
            <div className="flex items-center gap-1.5 text-xs text-blue-200 font-medium">
              <User className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <span>Owner: <strong className="text-white font-bold">{userProfile.ownerName}</strong></span>
            </div>
            
            <div className="flex items-center gap-1.5 text-[11px] text-blue-200/90 font-mono">
              <PhoneCall className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <span>Tel: {userProfile.phoneNumber}</span>
            </div>
          </div>
        </div>

        {/* Mini tax badge details */}
        <div className="flex justify-between items-center bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-3 mt-6">
          <div className="text-xs">
            <span className="text-[9px] text-blue-200/60 uppercase font-mono block">RTO tax registration</span>
            <span className="font-bold text-amber-400 font-mono tracking-wide">{userProfile.gstNumber || 'UNREGISTERED EXEMPT'}</span>
          </div>
          <div className="text-right text-xs">
            <span className="text-[9px] text-blue-200/60 uppercase font-mono block">operational base</span>
            <span className="font-bold flex items-center gap-1 justify-end">
              <MapPin className="h-3 w-3 text-red-500" />
              {userProfile.location}
            </span>
          </div>
        </div>

      </div>

      {/* Corporate loads / vehicles segment board select */}
      <div className="p-4 space-y-4">
        
        <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-205">
          <button
            onClick={() => setViewSegment('loads')}
            className={`flex-grow text-center py-2.5 rounded-lg text-xs font-black tracking-wide transition-all cursor-pointer ${
              viewSegment === 'loads' 
                ? 'bg-[#0F52BA] text-white shadow-md' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Posted Cargo Loads ({loads.length})
          </button>
          <button
            onClick={() => setViewSegment('vehicles')}
            className={`flex-grow text-center py-2.5 rounded-lg text-xs font-black tracking-wide transition-all cursor-pointer ${
              viewSegment === 'vehicles' 
                ? 'bg-[#0F52BA] text-white shadow-md' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Registered Trucks ({vehicles.length})
          </button>
        </div>

        {/* Action item buttons inside sections */}
        <div className="flex justify-between items-center py-1">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">
            {viewSegment === 'loads' ? 'active shipping board' : 'active truck line fleet'}
          </h4>

          {viewSegment === 'vehicles' && (
            <button
              onClick={() => setShowPostVehicleModal(true)}
              className="bg-[#0F52BA] text-white text-[10px] font-black px-3 py-1.5 rounded-lg shadow-sm shadow-blue-500/10 cursor-pointer hover:bg-blue-700 transition-all flex items-center gap-1"
            >
              <Plus className="h-3 w-3" />
              <span>ADD TRUCK</span>
            </button>
          )}
        </div>

        {/* Segment Board lists */}
        <div className="space-y-3">
          {viewSegment === 'loads' ? (
            loads.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl text-center border-2 border-dashed border-slate-200 text-slate-400">
                <ClipboardList className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs font-medium">You have not posted any loads yet.</p>
              </div>
            ) : (
              loads.map((ld) => (
                <div key={ld.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-1">
                    <span className="bg-blue-50 text-[10px] font-mono font-bold text-[#0F52BA] px-2.5 py-0.5 rounded-full uppercase">
                      {ld.materialType} • {ld.weight} Ton
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">{ld.loadDate}</span>
                  </div>

                  <div className="py-2 text-xs font-semibold leading-normal text-slate-700 space-y-1">
                    <p className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#0F52BA]" /> Origin: {ld.fromLocation}</p>
                    <p className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-500" /> Target: {ld.toLocation}</p>
                  </div>

                  <div className="flex justify-between items-center border-t border-slate-100 pt-2 px-1 text-xs">
                    <span className="text-[10px] text-slate-400 uppercase font-mono">{ld.truckType}</span>
                    <span className="font-extrabold text-[#0F52BA] font-mono">₹{ld.expectedRent.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              ))
            )
          ) : (
            vehicles.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl text-center border-2 border-dashed border-slate-200 text-slate-400">
                <Truck className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs font-medium">No transport trucks listed in this fleet.</p>
              </div>
            ) : (
              vehicles.map((vh) => (
                <div key={vh.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-amber-50 text-amber-600 rounded-xl border border-amber-100">
                      <Truck className="h-5 w-5" />
                    </div>
                    <div>
                      <h5 className="font-black text-slate-800 text-xs tracking-wide">{vh.vehicleNumber}</h5>
                      <p className="text-[10px] text-slate-400 uppercase font-mono mt-0.5">{vh.truckType} • {vh.capacity} Ton capacity</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="bg-emerald-50 text-emerald-600 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider font-mono">
                      {vh.status}
                    </span>
                    <span className="text-[9px] text-slate-400 block mt-1 font-mono uppercase">{vh.currentLocation.split(',')[0]}</span>
                  </div>
                </div>
              ))
            )
          )}
        </div>

      </div>

    </div>
  );
}
