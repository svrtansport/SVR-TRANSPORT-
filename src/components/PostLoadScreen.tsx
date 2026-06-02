import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  MapPin, 
  Box, 
  Weight, 
  Truck, 
  IndianRupee, 
  CalendarDays, 
  StickyNote, 
  ShieldCheck 
} from 'lucide-react';
import { databaseService } from '../firebase';
import { LoadPost, UserProfile } from '../types';

interface PostLoadProps {
  userProfile: UserProfile;
  onBack: () => void;
  onPostSuccess: () => void;
}

const TRUCK_TYPES = [
  'Mini Truck',
  'Pickup',
  'Open Truck',
  'Trailer',
  'Container',
  'Tanker'
];

export default function PostLoadScreen({ userProfile, onBack, onPostSuccess }: PostLoadProps) {
  const [fromLoc, setFromLoc] = useState('');
  const [toLoc, setToLoc] = useState('');
  const [materialType, setMaterialType] = useState('');
  const [weight, setWeight] = useState('');
  const [truckType, setTruckType] = useState(TRUCK_TYPES[0]);
  const [rent, setRent] = useState('');
  const [loadDate, setLoadDate] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fromLoc.trim() || !toLoc.trim() || !materialType.trim() || !weight || !rent || !loadDate) {
      setErrorMsg('Please complete all mandatory fields designated with red markers (*).');
      return;
    }

    setLoading(true);

    const loadId = `ld_${Date.now()}`;
    const newLoad: LoadPost = {
      id: loadId,
      fromLocation: fromLoc.trim(),
      toLocation: toLoc.trim(),
      materialType: materialType.trim(),
      weight: parseFloat(weight),
      truckType,
      expectedRent: parseFloat(rent),
      loadDate,
      notes: notes.trim() || undefined,
      postedBy: userProfile.id,
      posterName: userProfile.companyName,
      posterPhone: userProfile.phoneNumber,
      status: 'active',
      createdAt: new Date().toISOString()
    };

    try {
      await databaseService.postLoad(newLoad);
      await new Promise(r => setTimeout(r, 1200)); // Smooth transit animation
      setLoading(false);
      onPostSuccess();
    } catch (err) {
      setLoading(false);
      setErrorMsg('Failed to post load. Ensure fields have numerical values where expected.');
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FAFCFF] text-slate-800">
      
      {/* Page Header Bar */}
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
            <h2 className="text-sm font-black tracking-tight uppercase">Post Raw Load</h2>
            <p className="text-[9px] text-blue-200 uppercase font-mono tracking-wider">Logistics Board Index</p>
          </div>
        </div>
        <span className="text-[10px] bg-amber-400 text-[#0A2540] font-black px-2 py-0.5 rounded uppercase font-mono">
          loader mode
        </span>
      </div>

      {/* Main Posting Form Sheet */}
      <form onSubmit={handlePostSubmit} className="flex-grow flex flex-col justify-between overflow-y-auto p-4 space-y-4">
        
        {/* Input Details Group Sheet */}
        <div className="bg-white rounded-3xl p-5 shadow-lg shadow-blue-100/20 border border-slate-100 space-y-4 flex-grow">
          
          {/* Route Section */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 block">From Location <span className="text-red-500">*</span></label>
              <div className="relative flex items-center rounded-xl bg-slate-50 border border-slate-200 focus-within:border-blue-500 focus-within:bg-white transition-all pl-2">
                <MapPin className="h-3.5 w-3.5 text-blue-600 absolute left-3" />
                <input
                  type="text"
                  placeholder="e.g. Pune, MH"
                  value={fromLoc}
                  onChange={(e) => setFromLoc(e.target.value)}
                  className="w-full py-3.5 pl-8 pr-2 text-xs font-semibold outline-none text-slate-750"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 block">To Location <span className="text-red-500">*</span></label>
              <div className="relative flex items-center rounded-xl bg-slate-50 border border-slate-200 focus-within:border-blue-500 focus-within:bg-white transition-all pl-2">
                <MapPin className="h-3.5 w-3.5 text-amber-600 absolute left-3" />
                <input
                  type="text"
                  placeholder="e.g. Delhi NCR"
                  value={toLoc}
                  onChange={(e) => setToLoc(e.target.value)}
                  className="w-full py-3.5 pl-8 pr-2 text-xs font-semibold outline-none text-slate-750"
                  required
                />
              </div>
            </div>
          </div>

          {/* Material & Weight */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 block">Material Type <span className="text-red-500">*</span></label>
              <div className="relative flex items-center rounded-xl bg-slate-50 border border-slate-200 focus-within:border-blue-500 focus-within:bg-white transition-all pl-2">
                <Box className="h-3.5 w-3.5 text-slate-400 absolute left-3" />
                <input
                  type="text"
                  placeholder="e.g. Coal, Iron, FMCG"
                  value={materialType}
                  onChange={(e) => setMaterialType(e.target.value)}
                  className="w-full py-3.5 pl-8 pr-2 text-xs font-semibold outline-none text-slate-755"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 block">Weight <span className="text-slate-400 font-normal">(in Tons)</span> <span className="text-red-500">*</span></label>
              <div className="relative flex items-center rounded-xl bg-slate-50 border border-slate-200 focus-within:border-blue-500 focus-within:bg-white transition-all pl-2">
                <Weight className="h-3.5 w-3.5 text-slate-400 absolute left-3" />
                <input
                  type="number"
                  step="any"
                  placeholder="e.g. 15.5"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full py-3.5 pl-8 pr-2 text-xs font-bold font-mono outline-none text-slate-750"
                  required
                />
              </div>
            </div>
          </div>

          {/* Truck selection & Cost rent */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 block font-sans">Required Truck Type <span className="text-red-505">*</span></label>
              <div className="relative flex items-center rounded-xl bg-slate-50 border border-slate-200 focus-within:border-blue-500 focus-within:bg-white pl-2">
                <Truck className="h-3.5 w-3.5 text-slate-400 absolute left-3" />
                <select
                  value={truckType}
                  onChange={(e) => setTruckType(e.target.value)}
                  className="w-full py-3.5 pl-8 pr-2 bg-transparent text-xs font-bold outline-none text-slate-700"
                >
                  {TRUCK_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 block">Expected Rent <span className="text-amber-600 font-normal">(in ₹)</span> <span className="text-red-500">*</span></label>
              <div className="relative flex items-center rounded-xl bg-slate-50 border border-slate-200 focus-within:border-blue-500 focus-within:bg-white pl-2">
                <IndianRupee className="h-3.5 w-3.5 text-slate-400 absolute left-3" />
                <input
                  type="number"
                  placeholder="e.g. 35000"
                  value={rent}
                  onChange={(e) => setRent(e.target.value)}
                  className="w-full py-3.5 pl-8 pr-2 text-xs font-bold font-mono outline-none text-[#0F52BA]"
                  required
                />
              </div>
            </div>
          </div>

          {/* Date Picker */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 block">Expected Loading Date <span className="text-red-500">*</span></label>
            <div className="relative flex items-center rounded-xl bg-slate-50 border border-slate-200 focus-within:border-blue-500 focus-within:bg-white pl-2">
              <CalendarDays className="h-3.5 w-3.5 text-slate-400 absolute left-3" />
              <input
                type="date"
                value={loadDate}
                onChange={(e) => setLoadDate(e.target.value)}
                className="w-full py-3.5 pl-8 pr-3 text-xs font-bold font-mono outline-none text-slate-700"
                required
              />
            </div>
          </div>

          {/* Additional Notes */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 block">Additional Cargo Notes <span className="text-slate-400 font-normal">(Optional)</span></label>
            <div className="relative flex items-start rounded-xl bg-slate-50 border border-slate-200 focus-within:border-blue-500 focus-within:bg-white pl-2 pt-2">
              <StickyNote className="h-3.5 w-3.5 text-slate-400 absolute left-3 mt-1.5" />
              <textarea
                placeholder="e.g. Need waterproof tarpaulin cover, side door container, immediate dispatch..."
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full pl-8 pr-3 py-1 bg-transparent text-xs outline-none font-medium leading-relaxed resize-none text-slate-750"
              />
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs text-red-500 font-semibold pl-1">
              {errorMsg}
            </p>
          )}

        </div>

        {/* Submit Post Trigger button */}
        <button
          type="submit"
          disabled={loading || !fromLoc.trim() || !toLoc.trim() || !materialType.trim() || !weight || !rent || !loadDate}
          className="w-full bg-[#0F52BA] hover:bg-blue-700 text-white font-extrabold py-4 rounded-xl shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 mt-4 cursor-pointer disabled:bg-slate-300 transition-all text-xs"
        >
          {loading ? (
            <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <ShieldCheck className="h-4 w-4" />
              <span>POST LOAD AS VERIFIED CARGO</span>
            </>
          )}
        </button>

      </form>

    </div>
  );
}
