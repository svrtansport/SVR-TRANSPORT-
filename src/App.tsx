import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  Compass, 
  MapPin, 
  Truck, 
  User, 
  Navigation, 
  Bookmark, 
  Wifi, 
  Battery, 
  Signal,
  CreditCard
} from 'lucide-react';

import SplashScreen from './components/SplashScreen';
import LoginScreen from './components/LoginScreen';
import CompanySetupScreen from './components/CompanySetupScreen';
import DashboardScreen from './components/DashboardScreen';
import PostLoadScreen from './components/PostLoadScreen';
import VehicleTypeScreen from './components/VehicleTypeScreen';
import RentDisplayScreen from './components/RentDisplayScreen';
import TruckBookingScreen from './components/TruckBookingScreen';
import TrackingScreen from './components/TrackingScreen';
import ProfileScreen from './components/ProfileScreen';

import { ScreenType, UserProfile, LoadPost, Booking } from './types';
import { databaseService } from './firebase';

export default function App() {
  const [activeScreen, setActiveScreen] = useState<ScreenType>('splash');
  const [userId, setUserId] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [selectedLoad, setSelectedLoad] = useState<LoadPost | null>(null);
  const [selectedVehicleType, setSelectedVehicleType] = useState<string>('Open Truck');
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null);
  
  // Real-time status clock for mock carrier notch layout
  const [currentTime, setCurrentTime] = useState('');

  // Keep digital ticker clock updated every second
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }));
    };
    updateTime();
    const intervalRef = setInterval(updateTime, 1000);
    return () => clearInterval(intervalRef);
  }, []);

  // Check custom local storage authentication state on boot
  useEffect(() => {
    const checkSession = async () => {
      const savedUid = databaseService.getCurrentUserId();
      if (savedUid) {
        setUserId(savedUid);
        const profile = await databaseService.getUserProfile(savedUid);
        if (profile) {
          setUserProfile(profile);
          // Jump directly to dashboard if already verified
          setActiveScreen('dashboard');
        } else {
          setActiveScreen('company-setup');
        }
      }
    };
    // Let splash play before shifting views
    setTimeout(() => {
      checkSession();
    }, 3100);
  }, []);

  const handleSplashComplete = () => {
    if (userId && userProfile) {
      setActiveScreen('dashboard');
    } else if (userId && !userProfile) {
      setActiveScreen('company-setup');
    } else {
      setActiveScreen('login');
    }
  };

  const handleLoginSuccess = async (uid: string, isNewUser: boolean) => {
    setUserId(uid);
    if (!isNewUser) {
      const profile = await databaseService.getUserProfile(uid);
      if (profile) {
        setUserProfile(profile);
        setActiveScreen('dashboard');
        return;
      }
    }
    setActiveScreen('company-setup');
  };

  const handleSetupComplete = (profile: UserProfile) => {
    setUserProfile(profile);
    setActiveScreen('dashboard');
  };

  const handlePostLoadSuccess = () => {
    setActiveScreen('dashboard');
  };

  const handleVehicleTypeSelect = (vehicleType: string) => {
    setSelectedVehicleType(vehicleType);
    setActiveScreen('rent-display');
  };

  const handleRentDisplayContinue = () => {
    setActiveScreen('truck-booking');
  };

  const handleBookingCompleted = (bookingId: string) => {
    // Select the fresh booking 
    const lookupAndRedirect = async () => {
      const bookings = await databaseService.getBookings(userId || 'local_user');
      const fresh = bookings.find(b => b.id === bookingId);
      if (fresh) {
        setActiveBooking(fresh);
        setActiveScreen('tracking');
      } else {
        setActiveScreen('dashboard');
      }
    };
    lookupAndRedirect();
  };

  const handleTriggerMatchingFlow = (load: LoadPost) => {
    setSelectedLoad(load);
    setActiveScreen('vehicle-type-select');
  };

  const handleLogout = () => {
    databaseService.logout();
    setUserId(null);
    setUserProfile(null);
    setSelectedLoad(null);
    setActiveBooking(null);
    setActiveScreen('login');
  };

  // Screen Dispatch Selector
  const renderActiveScreen = () => {
    switch (activeScreen) {
      case 'splash':
        return <SplashScreen onComplete={handleSplashComplete} />;
      case 'login':
        return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
      case 'company-setup':
        return userId ? (
          <CompanySetupScreen userId={userId} onSetupComplete={handleSetupComplete} />
        ) : (
          <LoginScreen onLoginSuccess={handleLoginSuccess} />
        );
      case 'dashboard':
        return userProfile ? (
          <DashboardScreen 
            userProfile={userProfile} 
            onNavigate={(screen) => setActiveScreen(screen)}
            onSelectBooking={(bk) => setActiveBooking(bk)}
            onSelectLoadForDriverMatching={handleTriggerMatchingFlow}
            activeBookingId={activeBooking?.id || null}
          />
        ) : (
          <LoginScreen onLoginSuccess={handleLoginSuccess} />
        );
      case 'post-load':
        return userProfile ? (
          <PostLoadScreen 
            userProfile={userProfile} 
            onBack={() => setActiveScreen('dashboard')} 
            onPostSuccess={handlePostLoadSuccess} 
          />
        ) : (
          <LoginScreen onLoginSuccess={handleLoginSuccess} />
        );
      case 'vehicle-type-select':
        return (
          <VehicleTypeScreen 
            onBack={() => setActiveScreen('dashboard')} 
            onSelectVehicleType={handleVehicleTypeSelect}
            selectedLoad={selectedLoad}
          />
        );
      case 'rent-display':
        return (
          <RentDisplayScreen 
            onBack={() => setActiveScreen('vehicle-type-select')} 
            onContinue={handleRentDisplayContinue}
            selectedLoad={selectedLoad}
            selectedVehicleType={selectedVehicleType}
          />
        );
      case 'truck-booking':
        return (
          <TruckBookingScreen 
            onBack={() => setActiveScreen('rent-display')} 
            onBookingSuccess={handleBookingCompleted}
            selectedLoad={selectedLoad}
            selectedVehicleType={selectedVehicleType}
          />
        );
      case 'tracking':
        return (
          <TrackingScreen 
            onBack={() => setActiveScreen('dashboard')} 
            activeBooking={activeBooking}
            onStatusChange={async () => {
              if (activeBooking && userId) {
                // Reload booking status
                const bks = await databaseService.getBookings(userId);
                const updated = bks.find(b => b.id === activeBooking.id);
                if (updated) setActiveBooking(updated);
              }
            }}
          />
        );
      case 'profile':
        return userProfile ? (
          <ProfileScreen 
            userProfile={userProfile} 
            onLogout={handleLogout} 
          />
        ) : (
          <LoginScreen onLoginSuccess={handleLoginSuccess} />
        );
      default:
        return <SplashScreen onComplete={handleSplashComplete} />;
    }
  };

  // Check if current screen displays bottom navigation
  const showBottomNav = ['dashboard', 'tracking', 'profile'].includes(activeScreen);

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-2 sm:p-4 font-sans select-none antialiased">
      
      {/* High Fidelity Android Smartphone Frame simulator */}
      <div className="w-full max-w-[420px] h-[840px] bg-[#1a1f26] rounded-[42px] p-3 shadow-2xl relative border-4 border-slate-700/80 flex flex-col overflow-hidden">
        
        {/* Rear internal bezel border accent */}
        <div className="absolute inset-2 border-2 border-slate-800/50 rounded-[35px] pointer-events-none" />

        {/* Top Camera Slot / Bezel Notch */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-32 h-5.5 bg-black rounded-b-2xl z-50 flex items-center justify-center">
          <div className="h-2 w-2 rounded-full bg-slate-900 border border-slate-800" /> {/* Lens */}
          <div className="w-12 h-1 bg-slate-850 rounded ml-3" /> {/* Speaker grill */}
        </div>

        {/* Simulated Mobile Status Info Bar */}
        {activeScreen !== 'splash' && (
          <div className="bg-[#0A2540] text-blue-105 select-none px-6 pt-5 pb-1 relative z-40 shrink-0 flex items-center justify-between text-[11px] font-bold font-mono tracking-wider">
            <span>{currentTime || '10:00 AM'}</span>
            
            <div className="flex items-center gap-1.5 text-blue-200">
              <Signal className="h-3 w-3" />
              <span className="text-[9px] uppercase font-bold tracking-wide">SVR-5G</span>
              <Wifi className="h-3 w-3" />
              <Battery className="h-3.5 w-3.5 text-emerald-400 rotate-90 ml-0.5" />
            </div>
          </div>
        )}

        {/* Dynamic Screen Viewport Container */}
        <div className="flex-grow rounded-t-xl overflow-hidden relative flex flex-col bg-[#FAFCFF]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeScreen}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="flex-grow flex flex-col h-full overflow-hidden"
              style={{ contentVisibility: 'auto' }}
            >
              {renderActiveScreen()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Rounded Navigation Dock */}
        {showBottomNav && (
          <div className="bg-white border-t border-slate-100 px-6 py-2.5 shrink-0 z-40 grid grid-cols-3 gap-1 shadow-[0_-10px_20px_rgba(0,0,0,0.02)]">
            
            <button
              onClick={() => setActiveScreen('dashboard')}
              className={`flex flex-col items-center py-1 rounded-xl transition-all cursor-pointer ${
                activeScreen === 'dashboard' ? 'text-[#0F52BA]' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <Home className="h-5 w-5" />
              <span className="text-[10px] font-black tracking-wide mt-1">Cargo Board</span>
            </button>

            <button
              onClick={() => {
                if (activeBooking) {
                  setActiveScreen('tracking');
                } else {
                  // Direct navigation to tracking lists bookings
                  setActiveScreen('dashboard');
                }
              }}
              className={`flex flex-col items-center py-1 rounded-xl transition-all cursor-pointer ${
                activeScreen === 'tracking' ? 'text-[#0F52BA]' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <Navigation className="h-5 w-5" />
              <span className="text-[10px] font-black tracking-wide mt-1">Live Transit</span>
            </button>

            <button
              onClick={() => setActiveScreen('profile')}
              className={`flex flex-col items-center py-1 rounded-xl transition-all cursor-pointer ${
                activeScreen === 'profile' ? 'text-[#0F52BA]' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <User className="h-5 w-5" />
              <span className="text-[10px] font-black tracking-wide mt-1">My SVR</span>
            </button>

          </div>
        )}

        {/* Virtual Android Home Pill Button Bar */}
        <div className="h-6.5 w-full bg-[#1a1f26] shrink-0 z-50 flex items-center justify-center p-1.5 relative border-t border-slate-800">
          <div className="w-28 h-1 bg-slate-500/80 rounded-full" />
        </div>

      </div>
    </div>
  );
}
