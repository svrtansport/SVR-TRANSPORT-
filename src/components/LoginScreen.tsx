import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Truck, ChevronRight, Phone, Lock, MessageSquareCode, ShieldCheck, HelpCircle } from 'lucide-react';
import { databaseService } from '../firebase';

interface LoginProps {
  onLoginSuccess: (userId: string, isNewUser: boolean) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState(['', '', '', '', '', '']);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [showSmsNotification, setShowSmsNotification] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Handle phone format input
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    if (value.length <= 10) {
      setPhoneNumber(value);
    }
  };

  // Trigger Send OTP Simulation
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneNumber.length !== 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    setLoading(true);
    setErrorMsg('');

    try {
      // Create a random 6 digit OTP code
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(code);
      
      // Simulate network request delay
      await new Promise((resolve) => setTimeout(resolve, 1000));
      
      setOtpSent(true);
      setShowSmsNotification(true);
      setLoading(false);
    } catch (err: any) {
      setLoading(false);
      setErrorMsg('Failed to send OTP. Please try again.');
    }
  };

  // Handle single digit OTP box change
  const handleOtpBoxChange = (index: number, val: string) => {
    const sanitized = val.replace(/[^0-9]/g, '');
    const newOtp = [...otpCode];
    newOtp[index] = sanitized;
    setOtpCode(newOtp);
    setErrorMsg('');

    // Focus next box automatically
    if (sanitized && index < 5) {
      const nextInput = document.getElementById(`otp-box-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Backspace to focus previous box
    if (e.key === 'Backspace' && !otpCode[index] && index > 0) {
      const prevInput = document.getElementById(`otp-box-${index - 1}`);
      prevInput?.focus();
    }
  };

  // Submit and verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const enteredOtp = otpCode.join('');
    if (enteredOtp.length !== 6) {
      setErrorMsg('Please enter the complete 6-digit OTP.');
      return;
    }

    if (enteredOtp !== generatedOtp) {
      setErrorMsg('Invalid OTP code. Please look at the top notification banner.');
      return;
    }

    setLoading(true);
    try {
      // Authenticate via database service
      const uid = await databaseService.signInMockPhoneNumber(`+91${phoneNumber}`);
      
      // Check if user is already registered / has profiles
      const profile = await databaseService.getUserProfile(uid);
      const isNew = !profile;

      await new Promise((r) => setTimeout(r, 1200)); // Cool transition spinner
      setLoading(false);
      onLoginSuccess(uid, isNew);
    } catch (err: any) {
      setLoading(false);
      setErrorMsg('Verification failed. Please try again.');
    }
  };

  // Auto hide SMS notification after 10s
  useEffect(() => {
    if (showSmsNotification) {
      const timer = setTimeout(() => {
        setShowSmsNotification(false);
      }, 12000);
      return () => clearTimeout(timer);
    }
  }, [showSmsNotification]);

  return (
    <div className="flex flex-col h-full bg-[#FAFCFF] relative overflow-hidden text-slate-800">
      
      {/* Dynamic Pop-up SMS Notification Slide-Down representing standard device message */}
      <AnimatePresence>
        {showSmsNotification && (
          <motion.div
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            className="absolute top-4 left-4 right-4 bg-slate-900/95 text-white p-4 rounded-2xl shadow-2xl border border-blue-500/30 z-50 flex items-start gap-3 backdrop-blur-md"
          >
            <div className="bg-blue-600 p-2 rounded-xl text-white mt-1">
              <MessageSquareCode className="h-5 w-5" />
            </div>
            <div className="flex-grow">
              <div className="flex justify-between items-center mb-0.5">
                <span className="text-xs font-bold font-mono tracking-wider text-blue-400">SMS • SVRTRANS</span>
                <span className="text-[10px] text-slate-400 font-mono">Just Now</span>
              </div>
              <p className="text-xs text-slate-200">
                OTP code for logging into SVR TRANSPORT is <strong className="text-amber-400 text-sm tracking-widest font-mono font-bold">{generatedOtp}</strong>. Valid for 5 minutes.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Decorative colored grid pattern */}
      <div className="absolute top-0 left-0 right-0 h-44 bg-gradient-to-b from-[#0F52BA]/15 to-transparent pointer-events-none" />

      {/* Main Content Viewport */}
      <div className="flex-grow flex flex-col justify-between p-6 z-10 pt-10">
        
        {/* Top Header Logo Banner */}
        <div className="flex flex-col items-center text-center mt-6">
          <div className="bg-[#0F52BA] text-white p-4 rounded-2xl shadow-lg shadow-blue-500/20 mb-4 border border-blue-400/20">
            <Truck className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-2xl font-extrabold text-[#0A2540]">
            SVR <span className="text-[#0F52BA]">TRANSPORT</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1 font-medium tracking-wide">
            India&rsquo;s Digital Freight & Logistics Marketplace
          </p>
        </div>

        {/* Input Forms Card */}
        <div className="bg-white rounded-3xl p-6 shadow-xl shadow-blue-100/40 border border-slate-100 flex-grow max-h-[460px] flex flex-col mt-6">
          
          <div className="mb-4">
            <span className="bg-blue-50 text-[11px] font-bold text-[#0F52BA] px-2.5 py-1 rounded-full uppercase tracking-wider">
              Secure Auth Gate
            </span>
            <h3 className="text-xl font-bold text-slate-800 mt-2">
              {!otpSent ? 'Connect with Phone' : 'Enter OTP Verification'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {!otpSent 
                ? 'We will send a 6-digit verification code to confirm your phone.' 
                : `Enter the code sent to +91 ${phoneNumber}`}
            </p>
          </div>

          <AnimatePresence mode="wait">
            {!otpSent ? (
              /* Phone Input Screen Form */
              <motion.form
                key="phone-input"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleSendOtp}
                className="flex-grow flex flex-col justify-between"
              >
                <div className="space-y-4 pt-2">
                  <label className="block text-xs font-semibold text-slate-600">
                    Indian Mobile Number
                  </label>
                  <div className="relative flex items-center rounded-2xl bg-slate-50 border border-slate-200 focus-within:border-blue-500 focus-within:bg-white transition-all pl-4 shadow-inner">
                    <span className="text-slate-500 font-semibold font-mono border-r border-slate-300 pr-3 mr-3 text-sm">
                      +91
                    </span>
                    <Phone className="absolute left-16 h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={handlePhoneChange}
                      placeholder="Enter 10-digit number"
                      className="w-full py-4 pl-8 pr-4 bg-transparent text-slate-800 font-semibold text-sm outline-none font-mono tracking-wider"
                      required
                    />
                  </div>

                  {errorMsg && (
                    <p className="text-xs text-red-500 font-medium pl-1">
                      {errorMsg}
                    </p>
                  )}
                </div>

                {/* Send Button */}
                <button
                  type="submit"
                  disabled={loading || phoneNumber.length !== 10}
                  className="w-full mt-6 bg-[#0F52BA] hover:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-600/30 dynamic-click flex items-center justify-center gap-2 hover:shadow-xl disabled:bg-slate-300 disabled:shadow-none transition-all cursor-pointer"
                >
                  {loading ? (
                    <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Get OTP Code</span>
                      <ChevronRight className="h-5 w-5" />
                    </>
                  )}
                </button>
              </motion.form>
            ) : (
              /* OTP Box Input Screen Form */
              <motion.form
                key="otp-input"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={handleVerifyOtp}
                className="flex-grow flex flex-col justify-between"
              >
                <div className="space-y-4 pt-2">
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-semibold text-slate-600">
                      6-Digit OTP Code
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setOtpCode(['', '', '', '', '', '']);
                      }}
                      className="text-xs text-[#0F52BA] font-bold hover:underline"
                    >
                      Change Number
                    </button>
                  </div>

                  {/* Code Inputs Columns */}
                  <div className="grid grid-cols-6 gap-2">
                    {otpCode.map((digit, idx) => (
                      <input
                        key={idx}
                        id={`otp-box-${idx}`}
                        type="text"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpBoxChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className="h-12 text-center text-lg font-bold font-mono bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-[#0F52BA] focus:bg-white outline-none focus:shadow-md transition-all text-[#0F52BA]"
                      />
                    ))}
                  </div>

                  {/* Dynamic Alert Banner telling them code if they missed it */}
                  <div className="bg-amber-50 rounded-xl p-3 border border-amber-200/50 flex gap-2 items-start mt-2">
                    <MessageSquareCode className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-amber-800 leading-normal">
                      We simulated SMS delivery. Your OTP is and remains <strong className="font-mono text-xs">{generatedOtp}</strong> (sent to top notification). Enter it above to login.
                    </p>
                  </div>

                  {errorMsg && (
                    <p className="text-xs text-red-500 font-medium pl-1">
                      {errorMsg}
                    </p>
                  )}
                </div>

                {/* Verify Button */}
                <button
                  type="submit"
                  disabled={loading || otpCode.some(c => !c)}
                  className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-600/30 dynamic-click flex items-center justify-center gap-2 hover:shadow-xl disabled:bg-slate-300 disabled:shadow-none transition-all cursor-pointer"
                >
                  {loading ? (
                    <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      <span>Verify & Proceed</span>
                    </>
                  )}
                </button>
              </motion.form>
            )}
          </AnimatePresence>

        </div>

        {/* Footer info/regulatory compliance badges */}
        <div className="w-full text-center mt-6">
          <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-medium px-3 py-1 rounded-full bg-slate-100">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0F52BA]" />
            <span>Encrypted phone verification with Firestore</span>
          </div>
        </div>

      </div>
    </div>
  );
}
