/**
 * SVR TRANSPORT - Application Type Definitions
 */

export interface UserProfile {
  id: string;
  companyName: string;
  ownerName: string;
  gstNumber?: string;
  location: string;
  phoneNumber: string;
  createdAt: string;
}

export interface LoadPost {
  id: string;
  fromLocation: string;
  toLocation: string;
  materialType: string;
  weight: number; // in tons
  truckType: string;
  expectedRent: number;
  loadDate: string;
  notes?: string;
  postedBy: string; // User ID
  posterName: string;
  posterPhone: string;
  status: 'active' | 'booked' | 'cancelled';
  createdAt: string;
}

export interface VehiclePost {
  id: string;
  vehicleNumber: string;
  truckType: string; // Mini Truck, Pickup, etc.
  capacity: number; // in tons
  currentLocation: string;
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  status: 'available' | 'on-trip';
  createdAt: string;
}

export interface Booking {
  id: string;
  loadId?: string;
  vehicleId?: string;
  driverId?: string;
  customerId: string; // Loader's User ID
  driverName: string;
  driverPhone: string;
  vehicleNumber: string;
  fromLocation: string;
  toLocation: string;
  materialType: string;
  weight: number;
  rentAmount: number;
  status: 'pending' | 'started' | 'completed';
  remainingTime: string; // e.g., "16 Hours" or "2 Days"
  expectedDeliveryTime: string; // e.g., "04 June 2026, 06:00 PM"
  createdAt: string;
}

export interface Driver {
  id: string;
  name: string;
  rating: number; // e.g. 4.8
  vehicleNumber: string;
  truckType: string;
  loadCapacity: number; // in tons
  currentLocation: string;
  rentAmount: number;
  phone: string;
}

export type ScreenType = 
  | 'splash'
  | 'login'
  | 'otp-verification'
  | 'company-setup'
  | 'dashboard'
  | 'post-load'
  | 'vehicle-type-select'
  | 'rent-display'
  | 'truck-booking'
  | 'tracking'
  | 'profile';
