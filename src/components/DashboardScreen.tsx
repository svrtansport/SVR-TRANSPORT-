import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  PlusCircle, 
  Search, 
  MapPin, 
  Calendar, 
  Truck, 
  ChevronRight, 
  PhoneCall, 
  DollarSign, 
  TrendingUp, 
  User, 
  SlidersHorizontal,
  Bookmark,
  Bell,
  Navigation,
  Globe2
} from 'lucide-react';
import { databaseService } from '../firebase';
import { LoadPost, VehiclePost, Booking, UserProfile } from '../types';

// Let's reference the specific generated image path as a static asset string to bypass TypeScript compilation blocks
const heroImage = '/src/assets/images/svr_truck_hero_1780394562746.png';

interface DashboardProps {
  userProfile: UserProfile;
  onNavigate: (screen: 'post-load' | 'vehicle-type-select' | 'tracking' | 'profile' | 'dashboard') => void;
  onSelectBooking: (booking: Booking) => void;
  onSelectLoadForDriverMatching: (load: LoadPost) => void;
  activeBookingId: string | null;
}

export default function DashboardScreen({ 
  userProfile, 
  onNavigate, 
  onSelectBooking,
  onSelectLoadForDriverMatching,
  activeBookingId
}: DashboardProps) {
  const [activeSegment, setActiveSegment] = useState<'loads' | 'vehicles' | 'bookings'>('loads');
  const [loads, setLoads] = useState<LoadPost[]>([]);
  const [vehicles, setVehicles] = useState<VehiclePost[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Load marketplace data
  const loadData = async () => {
    setLoading(true);
    try {
      const allLoads = await databaseService.getLoads();
      const allVehicles = await databaseService.getVehicles();
      const userBookings = await databaseService.getBookings(userProfile.id);
      
      setLoads(allLoads);
      setVehicles(allVehicles);
      setBookings(userBookings);
    } catch (err) {
      console.error("Error fetching market data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    
    // Subscribe to mock update events to keep UI synchronized in real-time
    const handleDbUpdate = () => {
      loadData();
    };
    window.addEventListener('svr_db_update', handleDbUpdate);
    return () => window.removeEventListener('svr_db_update', handleDbUpdate);
  }, [userProfile.id]);

  // Filters
  const filteredLoads = loads.filter(ld => 
    ld.fromLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ld.toLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ld.materialType.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredVehicles = vehicles.filter(vh =>
    vh.currentLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
    vh.truckType.toLowerCase().includes(searchQuery.toLowerCase()) ||
    vh.vehicleNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-[#FAFCFF] text-slate-800 overflow-y-auto">
      
      {/* Phone Navigation Header Mock */}
      <div className="bg-[#0A2540] text-white px-5 py-4 shrink-0 flex justify-between items-center sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-2">
          <div className="bg-amber-400 p-1.5 rounded-lg text-[#0A2540]">
            <Truck className="h-4.5 w-4.5" />
          </div>
          <div>
            <h1 className="text-sm font-black tracking-tight font-sans">
              SVR <span className="text-amber-400">TRANSPORT</span>
            </h1>
            <p className="text-[10px] text-blue-200/80 font-mono">
              Base: {userProfile.location}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Notifications badge */}
          <div className="relative p-1.5 bg-white/10 rounded-full cursor-pointer hover:bg-white/20 transition-all">
            <Bell className="h-4 w-4 text-white" />
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 bg-[#0F52BA] rounded-full animate-ping" />
          </div>

          <div 
            onClick={() => onNavigate('profile')}
            className="flex items-center gap-1.5 bg-white/5 py-1 px-2.5 rounded-full border border-white/10 cursor-pointer hover:bg-white/10 transition-all"
          >
            <User className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-xs font-semibold max-w-[70px] truncate">{userProfile.ownerName.split(' ')[0]}</span>
          </div>
        </div>
      </div>

      {/* Main Container Scrolling Feed */}
      <div className="p-4 space-y-4 pb-20">

        {/* 1. Realistic Truck Image Banner */}
        <div className="relative rounded-2xl overflow-hidden shadow-lg shadow-blue-900/10 border border-slate-100 bg-[#0E355E]">
          <img 
            src={heroImage} 
            alt="SVR Modern Indian Truck" 
            referrerPolicy="no-referrer"
            className="w-full h-40 object-cover object-center opacity-85 hover:scale-105 transition-transform duration-700"
          />
          {/* Banner text overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A2540]/80 via-[#0A2540]/40 to-transparent flex flex-col justify-end p-4">
            <span className="bg-amber-400 text-[#0A2540] text-[10px] font-black tracking-wider px-2 py-0.5 rounded uppercase self-start mb-1 font-mono">
              Live Freight Marketplace
            </span>
            <h3 className="text-md sm:text-lg font-black text-white hover:text-amber-300 transition-colors">
              Book Trucks & Post Loads Globally
            </h3>
            <p className="text-[11px] text-blue-100/90 font-medium">
              Join {loads.length + 42} active loader networks today
            </p>
          </div>
        </div>

        {/* 2. Primary Service Quick Actions Selector */}
        <div className="bg-white rounded-2xl p-4 shadow-md shadow-blue-100/30 border border-slate-100">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1 mb-3">
            Quick Actions
          </h4>
          <div className="grid grid-cols-4 gap-2">
            
            <button 
              onClick={() => onNavigate('post-load')}
              className="flex flex-col items-center p-2 rounded-xl hover:bg-blue-50 active:scale-95 transition-all text-center cursor-pointer"
            >
              <div className="h-11 w-11 bg-blue-50 rounded-full flex items-center justify-center text-[#0F52BA] mb-2 border border-blue-100">
                <PlusCircle className="h-5.5 w-5.5" />
              </div>
              <span className="text-xs font-bold text-slate-700 leading-tight">Post Load</span>
            </button>

            <button 
              onClick={() => onNavigate('vehicle-type-select')}
              className="flex flex-col items-center p-2 rounded-xl hover:bg-amber-50 active:scale-95 transition-all text-center cursor-pointer"
            >
              <div className="h-11 w-11 bg-amber-50 rounded-full flex items-center justify-center text-amber-600 mb-2 border border-amber-100">
                <Truck className="h-5.5 w-5.5" />
              </div>
              <span className="text-xs font-bold text-slate-700 leading-tight">Find Trucks</span>
            </button>

            <button 
              onClick={() => {
                setActiveSegment('bookings');
              }}
              className="flex flex-col items-center p-2 rounded-xl hover:bg-emerald-50 active:scale-95 transition-all text-center cursor-pointer"
            >
              <div className="h-11 w-11 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 mb-2 border border-emerald-100">
                <Navigation className="h-5.5 w-5.5" />
              </div>
              <span className="text-xs font-bold text-slate-700 leading-tight">Track Trip</span>
            </button>

            <button 
              onClick={() => onNavigate('profile')}
              className="flex flex-col items-center p-2 rounded-xl hover:bg-slate-50 active:scale-95 transition-all text-center cursor-pointer"
            >
              <div className="h-11 w-11 bg-slate-50 rounded-full flex items-center justify-center text-slate-650 mb-2 border border-slate-200">
                <SlidersHorizontal className="h-5.5 w-5.5" />
              </div>
              <span className="text-xs font-bold text-slate-700 leading-tight">Preferences</span>
            </button>

          </div>
        </div>

        {/* 3. Operational Real-time Indian Highway Stats Panel */}
        <div className="bg-[#050B14] rounded-2xl p-4 text-white flex items-center justify-between border border-blue-500/10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-500/10 rounded-xl border border-blue-500/20 text-blue-400">
              <Globe2 className="h-5 w-5 animate-spin-slow" />
            </div>
            <div>
              <p className="text-[10px] text-white/50 font-mono tracking-wider">LIVE HIGHWAY STATUS</p>
              <h5 className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block animate-ping" />
                2,480+ Trucks In Route
              </h5>
            </div>
          </div>
          <div className="text-right font-mono">
            <span className="text-xs text-amber-400 font-bold block">★ 4.9 Premium</span>
            <span className="text-[9px] text-white/40 block">Vahak Rated</span>
          </div>
        </div>

        {/* 4. Search Bar Filter */}
        <div className="relative shadow-sm shadow-blue-100">
          <Search className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activeSegment === 'loads' 
                ? "Search load locations or material..."
                : activeSegment === 'vehicles'
                ? "Search truck type or location..."
                : "Search trip locations..."
            }
            className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-[#0F52BA] transition-all font-medium text-slate-700"
          />
        </div>

        {/* 5. Marketplace Feed Segments Selection */}
        <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-100">
          <button
            onClick={() => setActiveSegment('loads')}
            className={`flex-1 text-center py-2.5 rounded-lg text-xs font-black tracking-wide transition-all cursor-pointer ${
              activeSegment === 'loads' 
                ? 'bg-[#0F52BA] text-white shadow-md' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Freight Load Board
          </button>
          <button
            onClick={() => setActiveSegment('vehicles')}
            className={`flex-1 text-center py-2.5 rounded-lg text-xs font-black tracking-wide transition-all cursor-pointer ${
              activeSegment === 'vehicles' 
                ? 'bg-[#0F52BA] text-white shadow-md' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Available Vehicles
          </button>
          <button
            onClick={() => setActiveSegment('bookings')}
            className={`flex-1 text-center py-2.5 rounded-lg text-xs font-black tracking-wide transition-all cursor-pointer ${
              activeSegment === 'bookings' 
                ? 'bg-[#0F52BA] text-white shadow-md' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            My Bookings ({bookings.length})
          </button>
        </div>

        {/* 6. Dynamic Market Feed Item Renderer */}
        <div className="space-y-3">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-10 space-y-3 text-slate-400">
              <div className="h-8 w-8 border-4 border-[#0F52BA] border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-medium">Updating Logistics Market Feed...</p>
            </div>
          ) : activeSegment === 'loads' ? (
            /* LOADS SEGMENT */
            filteredLoads.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl text-center border border-dashed border-slate-200">
                <SlidersHorizontal className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                <p className="text-xs text-slate-500 font-medium">No matching loads posted on the market yet.</p>
                <button
                  onClick={() => onNavigate('post-load')}
                  className="mt-3 text-xs bg-blue-50 text-[#0F52BA] font-bold px-4 py-2 rounded-lg hover:bg-blue-100 transition-all cursor-pointer"
                >
                  Post First Cargo Load
                </button>
              </div>
            ) : (
              filteredLoads.map((ld) => (
                <div 
                  key={ld.id}
                  className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md border border-slate-100 hover:border-blue-100 transition-all flex flex-col justify-between relative group overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/5 rounded-bl-full group-hover:bg-blue-500/10 transition-colors pointer-events-none" />
                  
                  {/* Top Header Card */}
                  <div className="flex justify-between items-start mb-2">
                    <span className="bg-blue-50 text-[10px] font-bold text-[#0F52BA] px-2.5 py-0.5 rounded-full uppercase tracking-wider font-mono">
                      {ld.materialType}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {ld.loadDate}
                    </span>
                  </div>

                  {/* Route information bar */}
                  <div className="flex items-center gap-2 my-2 py-1">
                    <div className="flex flex-col items-center shrink-0">
                      <div className="h-2 w-2 rounded-full bg-[#0F52BA] border border-white" />
                      <div className="w-[1.5px] h-6 bg-dashed bg-slate-300 my-0.5" />
                      <div className="h-2 w-2 rounded-full bg-amber-500 border border-white" />
                    </div>
                    <div className="flex-grow">
                      <div className="text-xs font-extrabold text-slate-800">{ld.fromLocation}</div>
                      <div className="text-xs font-extrabold text-amber-600 mt-1">{ld.toLocation}</div>
                    </div>
                  </div>

                  {/* Pricing and Weight Details */}
                  <div className="grid grid-cols-3 gap-2 border-t border-slate-100 mt-2 pt-2 text-center bg-slate-50/50 rounded-xl p-2">
                    <div>
                      <span className="text-[9px] text-slate-400 block uppercase font-mono">Payload</span>
                      <span className="text-xs font-bold text-slate-800">{ld.weight} Ton</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 block uppercase font-mono">Truck Cap</span>
                      <span className="text-xs font-bold text-slate-800">{ld.truckType}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-[#0F52BA] block uppercase font-mono font-bold">Est. Offer</span>
                      <span className="text-xs font-extrabold text-[#0F52BA]">₹{ld.expectedRent.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  {/* Poster details and Actions */}
                  <div className="flex justify-between items-center mt-3 pt-1">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <div className="h-5 w-5 bg-slate-100 rounded-full flex items-center justify-center font-bold text-[9px] border border-slate-200 uppercase">
                        {ld.posterName.charAt(0)}
                      </div>
                      <span className="font-semibold">{ld.posterName}</span>
                    </div>

                    <button
                      onClick={() => onSelectLoadForDriverMatching(ld)}
                      className="inline-flex items-center gap-1 bg-[#0F52BA] text-white text-[10px] font-bold px-3 py-1.5 rounded-lg shadow-sm shadow-blue-500/10 cursor-pointer active:scale-95 transition-all text-xs"
                    >
                      <span>Match Truck</span>
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))
            )
          ) : activeSegment === 'vehicles' ? (
            /* VEHICLES SEGMENT */
            filteredVehicles.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl text-center border border-dashed border-slate-200">
                <Truck className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                <p className="text-xs text-slate-500 font-medium">No transporters have listed their trucks today.</p>
                <button
                  onClick={() => onNavigate('vehicle-type-select')}
                  className="mt-3 text-xs bg-amber-50 text-amber-600 font-bold px-4 py-2 rounded-lg hover:bg-amber-100 transition-all cursor-pointer"
                >
                  Locate Transport Vehicles
                </button>
              </div>
            ) : (
              filteredVehicles.map((vh) => (
                <div 
                  key={vh.id} 
                  className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md border border-slate-100 transition-all flex flex-col justify-between"
                >
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <div className="bg-amber-50 p-1.5 rounded-lg text-amber-600">
                        <Truck className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold text-slate-800">{vh.vehicleNumber}</h4>
                        <span className="text-[10px] text-slate-400 uppercase font-mono">{vh.truckType} • verified</span>
                      </div>
                    </div>
                    <span className="bg-emerald-50 text-emerald-600 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono">
                      {vh.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-600 py-2">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="font-semibold">Current Location: <strong className="text-slate-800">{vh.currentLocation}</strong></span>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 mt-2.5">
                    <div>
                      <span className="text-[9px] text-slate-400 block uppercase font-mono">Load Capacity</span>
                      <p className="text-xs font-bold text-slate-700">{vh.capacity} Metric Tons</p>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 block uppercase font-mono">Transporter Contact</span>
                      <p className="text-xs font-bold text-[#0F52BA]">{vh.ownerPhone}</p>
                    </div>
                    
                    <a 
                      href={`tel:${vh.ownerPhone}`}
                      className="bg-slate-50 hover:bg-slate-100 p-2 rounded-xl text-slate-600 hover:text-slate-900 border border-slate-200 transition-all cursor-pointer active:scale-95"
                    >
                      <PhoneCall className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              ))
            )
          ) : (
            /* BOOKINGS SEGMENT */
            filteredVehicles.length === 0 ? null : (
              bookings.length === 0 ? (
                <div className="bg-white p-8 rounded-2xl text-center border border-dashed border-slate-200">
                  <Bookmark className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs text-slate-500 font-medium">You do not have any bookings yet.</p>
                  <p className="text-[10px] text-slate-405 mt-1">Book a matching load from the cargo list to test real-time GPS tracking simulations.</p>
                </div>
              ) : (
                bookings.map((bk) => (
                  <div 
                    key={bk.id}
                    onClick={() => {
                      onSelectBooking(bk);
                      onNavigate('tracking');
                    }}
                    className={`bg-white rounded-2xl p-4 shadow-sm hover:shadow-md border transition-all flex flex-col justify-between cursor-pointer ${
                      activeBookingId === bk.id ? 'border-[#0F52BA] bg-blue-50/10' : 'border-slate-105'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-[9px] font-mono text-slate-400 tracking-wider">BOOKING ID: {bk.id}</span>
                        <h4 className="text-xs font-black text-[#0A2540]">{bk.materialType} • {bk.weight} Ton</h4>
                      </div>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider font-mono ${
                        bk.status === 'started' 
                          ? 'bg-amber-50 text-amber-600 animate-pulse' 
                          : bk.status === 'completed'
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-blue-50 text-blue-600'
                      }`}>
                        {bk.status === 'started' ? '● IN TRANSIT' : bk.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 border-y border-slate-100 py-2.5 my-2.5">
                      <div className="flex flex-col items-center">
                        <MapPin className="h-3.5 w-3.5 text-blue-600" />
                        <div className="w-[1px] h-3 bg-slate-300" />
                        <MapPin className="h-3.5 w-3.5 text-amber-600" />
                      </div>
                      <div className="flex-grow text-xs leading-tight">
                        <p className="font-bold text-slate-750">Pick: <strong className="text-slate-900">{bk.fromLocation}</strong></p>
                        <p className="font-bold text-slate-750 mt-1">Drop: <strong className="text-slate-900">{bk.toLocation}</strong></p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                        <Truck className="h-3.5 w-3.5 text-slate-400" />
                        <span>Driver: {bk.driverName} ({bk.vehicleNumber})</span>
                      </div>
                      
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block uppercase font-mono">Freight Price</span>
                        <span className="font-extrabold text-sm text-[#0F52BA]">₹{bk.rentAmount.toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    {bk.status === 'started' && (
                      <div className="bg-amber-50 text-amber-900 text-[10px] font-bold p-2 rounded-xl mt-3 flex justify-between items-center">
                        <span>Expected Delivery: {bk.expectedDeliveryTime}</span>
                        <span className="bg-amber-500 text-white px-2 py-0.5 rounded-full font-mono text-[9px] tracking-wide animate-pulse">LIVE TRACKING</span>
                      </div>
                    )}
                  </div>
                ))
              )
            )
          )}
        </div>

      </div>
    </div>
  );
}
