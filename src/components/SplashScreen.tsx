import { useEffect } from 'react';
import { motion } from 'motion/react';
import { Truck, ShieldCheck, ArrowRight, TrendingUp } from 'lucide-react';

interface SplashProps {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: SplashProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 3200);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="flex flex-col items-center justify-between h-full bg-gradient-to-b from-[#0A2540] via-[#0E355E] to-[#124b82] text-white p-6 relative overflow-hidden">
      {/* Abstract Highway Lines Background */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-1/4 left-0 w-full h-[2px] bg-white transform rotate-3"></div>
        <div className="absolute top-2/4 left-0 w-full h-[3px] bg-white transform -rotate-2 dashed-border"></div>
        <div className="absolute top-3/4 left-0 w-full h-[1px] bg-white transform rotate-6"></div>
      </div>

      {/* Decorative Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      {/* Top Tag/Status bar spacing */}
      <div className="w-full flex justify-between items-center text-xs text-blue-200 mt-4 tracking-wider font-mono">
        <span>SVR LOGISTICS GROUP</span>
        <span className="flex items-center gap-1">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          SECURE TRANSIT
        </span>
      </div>

      {/* Middle Logo & Title Block */}
      <div className="flex flex-col items-center justify-center flex-grow -mt-10">
        <motion.div
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="bg-white text-[#0A2540] p-5 rounded-3xl shadow-2xl mb-6 border-4 border-amber-400"
        >
          <motion.div
            animate={{ 
              x: [-10, 10, -10],
              y: [0, -3, 0]
            }}
            transition={{
              repeat: Infinity,
              duration: 2.2,
              ease: "easeInOut"
            }}
          >
            <Truck className="h-20 w-20 text-[#0F52BA]" />
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="text-center"
        >
          <h1 className="text-4xl font-extrabold tracking-tight mb-2 flex items-center justify-center gap-2">
            SVR <span className="text-amber-400 font-black">TRANSPORT</span>
          </h1>
          <p className="text-blue-100/90 text-sm font-medium tracking-wide max-w-[260px] mx-auto leading-relaxed">
            Your Trusted Transport Partner
          </p>
        </motion.div>

        {/* Animated truck crossing the bottom */}
        <div className="w-48 h-1 bg-white/20 rounded-full mt-10 overflow-hidden relative">
          <motion.div
            initial={{ left: "-100%" }}
            animate={{ left: "100%" }}
            transition={{ repeat: Infinity, duration: 1.8, ease: "linear" }}
            className="absolute top-0 h-full w-1/3 bg-amber-400 rounded-full"
          />
        </div>
      </div>

      {/* Bottom Information */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.8 }}
        className="w-full text-center pb-8 z-10"
      >
        <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full border border-white/10 backdrop-blur-md mb-4 text-xs font-semibold text-blue-200">
          <TrendingUp className="h-3 text-amber-400" />
          <span>India&apos;s Growing Transport Network</span>
        </div>
        <p className="text-xs text-blue-200/60 font-mono tracking-widest uppercase">
          V1.0.4 • Powered by Firebase Cloud
        </p>
      </motion.div>
    </div>
  );
}
