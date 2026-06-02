import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  query, 
  where,
  addDoc
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { UserProfile, LoadPost, VehiclePost, Booking, Driver } from './types';

// Let's check if we are in Mock mode
const isMockMode = 
  !firebaseConfig || 
  firebaseConfig.apiKey === 'placeholder-api-key' || 
  firebaseConfig.apiKey.includes('placeholder') || 
  firebaseConfig.projectId === 'placeholder-project-id';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

// Global Firebase exports
let app;
let auth: any = null;
let db: any = null;

if (!isMockMode) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
    auth = getAuth(app);
  } catch (error) {
    console.warn("Failed to initialize physical Firebase instance. Falling back to local/storage mode.", error);
  }
}

// Standard Firestore Error Handling Wrapper conforming to the skill's guidelines
function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid || 'anonymous-local',
      email: auth?.currentUser?.email || null,
      emailVerified: auth?.currentUser?.emailVerified || false,
      isAnonymous: auth?.currentUser?.isAnonymous || true,
    },
    operationType,
    path
  };
  console.error('SVR Transport Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// --- LOCAL STORAGE MOCK DB IMPLEMENTATION ---
// Preseeding a list of professional Indian truckers and routes
const MOCK_DRIVERS: Driver[] = [
  {
    id: "drv_001",
    name: "Rajesh Kumar",
    rating: 4.9,
    vehicleNumber: "HR-55-A-4821",
    truckType: "Open Truck",
    loadCapacity: 15,
    currentLocation: "Delhi NCR",
    rentAmount: 38000,
    phone: "+91 98765 43210"
  },
  {
    id: "drv_002",
    name: "Manpreet Singh",
    rating: 4.8,
    vehicleNumber: "PB-10-CD-9345",
    truckType: "Container",
    loadCapacity: 22,
    currentLocation: "Ludhiana, Punjab",
    rentAmount: 54000,
    phone: "+91 98212 90123"
  },
  {
    id: "drv_003",
    name: "Suresh Patil",
    rating: 4.7,
    vehicleNumber: "MH-12-Q-7788",
    truckType: "Tanker",
    loadCapacity: 18,
    currentLocation: "Mumbai Port",
    rentAmount: 62000,
    phone: "+91 91234 56789"
  },
  {
    id: "drv_004",
    name: "Venkatesh Rao",
    rating: 4.9,
    vehicleNumber: "KA-03-MY-8812",
    truckType: "Trailer",
    loadCapacity: 25,
    currentLocation: "Bengaluru, Karnataka",
    rentAmount: 75000,
    phone: "+91 99887 76655"
  },
  {
    id: "drv_005",
    name: "Arjun Sharma",
    rating: 4.6,
    vehicleNumber: "DL-1-MA-5512",
    truckType: "Pickup",
    loadCapacity: 3,
    currentLocation: "Noida Sector 63",
    rentAmount: 12000,
    phone: "+91 95400 12345"
  },
  {
    id: "drv_006",
    name: "Ramesh Patel",
    rating: 4.8,
    vehicleNumber: "GJ-01-XX-9022",
    truckType: "Mini Truck",
    loadCapacity: 1.5,
    currentLocation: "Ahmedabad, Gujarat",
    rentAmount: 7500,
    phone: "+91 98980 11223"
  },
  {
    id: "drv_007",
    name: "Karan Singh",
    rating: 4.7,
    vehicleNumber: "RJ-14-GH-2341",
    truckType: "Open Truck",
    loadCapacity: 10,
    currentLocation: "Jaipur, Rajasthan",
    rentAmount: 24000,
    phone: "+91 94140 98765"
  }
];

const INITIAL_LOADS: LoadPost[] = [
  {
    id: "ld_001",
    fromLocation: "Mumbai, MH",
    toLocation: "Delhi NCR",
    materialType: "Steel Pipes",
    weight: 18,
    truckType: "Open Truck",
    expectedRent: 42000,
    loadDate: "2026-06-05",
    notes: "Requires waterproof tarpaulin cover. Immediate loading.",
    postedBy: "system_loader_1",
    posterName: "Garg Steel Corp",
    posterPhone: "+91 98888 77777",
    status: "active",
    createdAt: new Date().toISOString()
  },
  {
    id: "ld_002",
    fromLocation: "Ahmedabad, GJ",
    toLocation: "Bengaluru, KA",
    materialType: "FMCG Goods",
    weight: 9,
    truckType: "Container",
    expectedRent: 35000,
    loadDate: "2026-06-07",
    notes: "Boxed cartons. Safe delivery needed.",
    postedBy: "system_loader_2",
    posterName: "Vikas Logistics Ltd",
    posterPhone: "+91 99990 12345",
    status: "active",
    createdAt: new Date().toISOString()
  }
];

const INITIAL_VEHICLES: VehiclePost[] = [
  {
    id: "vh_001",
    vehicleNumber: "MH-43-Y-5050",
    truckType: "Trailer",
    capacity: 25,
    currentLocation: "Pune, MH",
    ownerId: "system_owner_1",
    ownerName: "National Highway Carrier",
    ownerPhone: "+91 97777 66666",
    status: "available",
    createdAt: new Date().toISOString()
  },
  {
    id: "vh_002",
    vehicleNumber: "HR-38-F-2319",
    truckType: "Mini Truck",
    capacity: 2,
    currentLocation: "Gurugram, HR",
    ownerId: "system_owner_2",
    ownerName: "Yadav Cargo Express",
    ownerPhone: "+91 96666 55555",
    status: "available",
    createdAt: new Date().toISOString()
  }
];

// Seed storage directories if empty
const initializeLocalStorageDb = () => {
  if (!localStorage.getItem('svr_users')) {
    localStorage.setItem('svr_users', JSON.stringify({}));
  }
  if (!localStorage.getItem('svr_loads')) {
    localStorage.setItem('svr_loads', JSON.stringify(INITIAL_LOADS));
  }
  if (!localStorage.getItem('svr_vehicles')) {
    localStorage.setItem('svr_vehicles', JSON.stringify(INITIAL_VEHICLES));
  }
  if (!localStorage.getItem('svr_bookings')) {
    localStorage.setItem('svr_bookings', JSON.stringify([]));
  }
  if (!localStorage.getItem('svr_drivers')) {
    localStorage.setItem('svr_drivers', JSON.stringify(MOCK_DRIVERS));
  }
};

initializeLocalStorageDb();

// Helper to raise mock reactive events to notify listeners of changes
const triggerStorageUpdateEvent = (key: string) => {
  const event = new CustomEvent('svr_db_update', { detail: { key } });
  window.dispatchEvent(event);
};

// Unified DB Interaction Utilities
export const databaseService = {
  isMock: () => isMockMode,

  // Authentication Helpers
  signInMockPhoneNumber: async (phoneNumber: string): Promise<string> => {
    // Generate/retrieve mock unique user ID based on phone number
    const safePhone = phoneNumber.replace(/[^0-9]/g, '');
    const mockUid = `usr_${safePhone || '9999999999'}`;
    localStorage.setItem('svr_current_user_id', mockUid);
    localStorage.setItem('svr_current_phone', phoneNumber);
    return mockUid;
  },

  getCurrentUserId: (): string | null => {
    if (!isMockMode && auth?.currentUser) {
      return auth.currentUser.uid;
    }
    return localStorage.getItem('svr_current_user_id') || null;
  },

  getCurrentPhone: (): string => {
    if (!isMockMode && auth?.currentUser) {
      return auth.currentUser.phoneNumber || '+91 99999 99999';
    }
    return localStorage.getItem('svr_current_phone') || '+91 99999 99999';
  },

  // Logout Helper
  logout: () => {
    if (!isMockMode && auth) {
      auth.signOut();
    }
    localStorage.removeItem('svr_current_user_id');
    localStorage.removeItem('svr_current_phone');
    triggerStorageUpdateEvent('auth');
  },

  // 1. User Profiles Collection
  registerUser: async (profile: UserProfile): Promise<void> => {
    if (!isMockMode && db) {
      const path = `users/${profile.id}`;
      try {
        await setDoc(doc(db, 'users', profile.id), profile);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    } else {
      const users = JSON.parse(localStorage.getItem('svr_users') || '{}');
      users[profile.id] = profile;
      localStorage.setItem('svr_users', JSON.stringify(users));
      triggerStorageUpdateEvent('users');
    }
  },

  getUserProfile: async (userId: string): Promise<UserProfile | null> => {
    if (!isMockMode && db) {
      const path = `users/${userId}`;
      try {
        const snap = await getDoc(doc(db, 'users', userId));
        if (snap.exists()) {
          return snap.data() as UserProfile;
        }
        return null;
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
      }
    } else {
      const users = JSON.parse(localStorage.getItem('svr_users') || '{}');
      return users[userId] || null;
    }
  },

  // 2. Loads Collection
  postLoad: async (load: LoadPost): Promise<void> => {
    if (!isMockMode && db) {
      const path = `loads/${load.id}`;
      try {
        await setDoc(doc(db, 'loads', load.id), load);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    } else {
      const loads = JSON.parse(localStorage.getItem('svr_loads') || '[]');
      loads.unshift(load);
      localStorage.setItem('svr_loads', JSON.stringify(loads));
      triggerStorageUpdateEvent('loads');
    }
  },

  getLoads: async (): Promise<LoadPost[]> => {
    if (!isMockMode && db) {
      const path = 'loads';
      try {
        const snap = await getDocs(collection(db, 'loads'));
        const list: LoadPost[] = [];
        snap.forEach(docSnap => {
          list.push(docSnap.data() as LoadPost);
        });
        // Sort descending by date
        return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    } else {
      return JSON.parse(localStorage.getItem('svr_loads') || '[]');
    }
  },

  // 3. Vehicles Collection
  postVehicle: async (vehicle: VehiclePost): Promise<void> => {
    if (!isMockMode && db) {
      const path = `vehicles/${vehicle.id}`;
      try {
        await setDoc(doc(db, 'vehicles', vehicle.id), vehicle);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    } else {
      const vehicles = JSON.parse(localStorage.getItem('svr_vehicles') || '[]');
      vehicles.unshift(vehicle);
      localStorage.setItem('svr_vehicles', JSON.stringify(vehicles));
      triggerStorageUpdateEvent('vehicles');
    }
  },

  getVehicles: async (): Promise<VehiclePost[]> => {
    if (!isMockMode && db) {
      const path = 'vehicles';
      try {
        const snap = await getDocs(collection(db, 'vehicles'));
        const list: VehiclePost[] = [];
        snap.forEach(docSnap => {
          list.push(docSnap.data() as VehiclePost);
        });
        return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    } else {
      return JSON.parse(localStorage.getItem('svr_vehicles') || '[]');
    }
  },

  // 4. Bookings Collection
  createBooking: async (booking: Booking): Promise<void> => {
    if (!isMockMode && db) {
      const path = `bookings/${booking.id}`;
      try {
        await setDoc(doc(db, 'bookings', booking.id), booking);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    } else {
      const bookings = JSON.parse(localStorage.getItem('svr_bookings') || '[]');
      bookings.unshift(booking);
      localStorage.setItem('svr_bookings', JSON.stringify(bookings));
      triggerStorageUpdateEvent('bookings');
    }
  },

  getBookings: async (customerId: string): Promise<Booking[]> => {
    if (!isMockMode && db) {
      const path = 'bookings';
      try {
        // Fetch all, filter locally or query
        const snap = await getDocs(collection(db, 'bookings'));
        const list: Booking[] = [];
        snap.forEach(docSnap => {
          const b = docSnap.data() as Booking;
          if (b.customerId === customerId) {
            list.push(b);
          }
        });
        return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    } else {
      const bookings = JSON.parse(localStorage.getItem('svr_bookings') || '[]');
      return bookings.filter((b: Booking) => b.customerId === customerId);
    }
  },

  updateBookingStatus: async (bookingId: string, status: 'pending' | 'started' | 'completed'): Promise<void> => {
    if (!isMockMode && db) {
      const path = `bookings/${bookingId}`;
      try {
        await updateDoc(doc(db, 'bookings', bookingId), { status });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    } else {
      const bookings = JSON.parse(localStorage.getItem('svr_bookings') || '[]');
      const index = bookings.findIndex((b: Booking) => b.id === bookingId);
      if (index !== -1) {
        bookings[index].status = status;
        localStorage.setItem('svr_bookings', JSON.stringify(bookings));
        triggerStorageUpdateEvent('bookings');
      }
    }
  },

  // 5. Drivers Pool Collection
  getDrivers: async (): Promise<Driver[]> => {
    if (!isMockMode && db) {
      const path = 'drivers';
      try {
        const snap = await getDocs(collection(db, 'drivers'));
        const list: Driver[] = [];
        snap.forEach(docSnap => {
          list.push(docSnap.data() as Driver);
        });
        if (list.length > 0) return list;
      } catch (error) {
        console.warn('Could not read drivers online. Seeding mock sample.');
      }
    }
    // Return custom set as fallback
    return MOCK_DRIVERS;
  }
};
