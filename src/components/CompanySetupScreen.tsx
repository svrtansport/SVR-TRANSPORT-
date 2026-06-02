import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Building, User, MapPin, ClipboardList, ArrowRight, ShieldAlert } from 'lucide-react';
import { databaseService } from '../firebase';
import { UserProfile } from '../types';

interface SetupProps {
  userId: string;
  onSetupComplete: (profile: UserProfile) => void;
}

export default function CompanySetupScreen({ userId, onSetupComplete }: SetupProps) {
  const [companyName, setCompanyName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const phone = databaseService.getCurrentPhone();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) {
      setErrorMsg('Please specify your registered Company Name.');
      return;
    }
    if (!ownerName.trim()) {
      setErrorMsg('Please specify the Owner Name.');
      return;
    }
    if (!location.trim()) {
      setErrorMsg('Please enter your primary base location/city.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    const newProfile: UserProfile = {
      id: userId,
      companyName: companyName.trim(),
      ownerName: ownerName.trim(),
      gstNumber: gstNumber.trim() || undefined,
      location: location.trim(),
      phoneNumber: phone,
      createdAt: new Date().toISOString()
    };

    try {
      await databaseService.registerUser(newProfile);
      // Wait for tiny visual effect
      await new Promise((r) => setTimeout(r, 1000));
      setLoading(false);
      onSetupComplete(newProfile);
    } catch (err: any) {
      setLoading(false);
      setErrorMsg('Failed to register details. Ensure you have network connectivity.');
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FAFCFF] p-6 text-slate-800">
      
      {/* Top Progress steps */}
      <div className="flex items-center gap-3 w-full justify-center pt-4 mb-4">
        <div className="h-2 w-12 bg-emerald-500 rounded-full" />
        <div className="h-2 w-12 bg-blue-600 rounded-full animate-pulse" />
        <div className="h-2 w-12 bg-slate-200 rounded-full" />
      </div>

      <div className="mb-4 text-center">
        <h2 className="text-2xl font-extrabold text-[#0A2540]">
          Company Setup
        </h2>
        <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
          Complete registration to post loads, access available vehicles, and book verified trips on SVR.
        </p>
      </div>

      {/* Main Registration Form */}
      <form onSubmit={handleSubmit} className="flex-grow flex flex-col justify-between mt-2">
        <div className="bg-white rounded-3xl p-6 shadow-xl shadow-blue-100/30 border border-slate-100 space-y-4">
          
          {/* Company Name */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600">
              Company Name <span className="text-red-500">*</span>
            </label>
            <div className="relative flex items-center rounded-2xl bg-slate-50 border border-slate-200 focus-within:border-blue-500 focus-within:bg-white transition-all pl-3">
              <Building className="h-4 w-4 text-slate-400 absolute left-4" />
              <input
                type="text"
                placeholder="e.g. SVR Transport Corp"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full py-3.5 pl-10 pr-4 bg-transparent text-sm font-semibold outline-none text-slate-850"
                required
              />
            </div>
          </div>

          {/* Owner Name */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600">
              Owner Name <span className="text-red-500">*</span>
            </label>
            <div className="relative flex items-center rounded-2xl bg-slate-50 border border-slate-200 focus-within:border-blue-500 focus-within:bg-white transition-all pl-3">
              <User className="h-4 w-4 text-slate-400 absolute left-4" />
              <input
                type="text"
                placeholder="e.g. Shrikant V. Rawat"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full py-3.5 pl-10 pr-4 bg-transparent text-sm font-semibold outline-none"
                required
              />
            </div>
          </div>

          {/* GST Number */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="block text-xs font-semibold text-slate-600">
                GST Number <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-1.5 py-0.5 rounded">
                TAX COMPLIANT
              </span>
            </div>
            <div className="relative flex items-center rounded-2xl bg-slate-50 border border-slate-200 focus-within:border-blue-500 focus-within:bg-white transition-all pl-3">
              <ClipboardList className="h-4 w-4 text-slate-400 absolute left-4" />
              <input
                type="text"
                placeholder="e.g. 27AAAAA1111A1Z1"
                value={gstNumber}
                onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                className="w-full py-3.5 pl-10 pr-4 bg-transparent text-sm font-bold font-mono outline-none tracking-wide text-blue-800"
              />
            </div>
          </div>

          {/* Location Base */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600">
              Base Location / City <span className="text-red-500">*</span>
            </label>
            <div className="relative flex items-center rounded-2xl bg-slate-50 border border-slate-200 focus-within:border-blue-500 focus-within:bg-white transition-all pl-3">
              <MapPin className="h-4 w-4 text-slate-400 absolute left-4" />
              <input
                type="text"
                placeholder="e.g. Pune, Maharashtra"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full py-3.5 pl-10 pr-4 bg-transparent text-sm font-semibold outline-none"
                required
              />
            </div>
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-100">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

        </div>

        {/* Continue Submit Action Button */}
        <button
          type="submit"
          disabled={loading || !companyName.trim() || !ownerName.trim() || !location.trim()}
          className="w-full bg-[#0F52BA] hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 mt-6 cursor-pointer disabled:bg-slate-350 transition-all font-sans"
        >
          {loading ? (
            <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <span>Continue to Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
