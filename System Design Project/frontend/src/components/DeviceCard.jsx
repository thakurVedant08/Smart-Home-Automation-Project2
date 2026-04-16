import React from 'react';
import { 
    Lightbulb, 
    Wind, 
    Tv, 
    Wifi, 
    MoreHorizontal, 
    Circle,
    Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const DeviceCard = ({ device, onToggle, onOptions }) => {
  const isON = device.status === 'ON';
  const isPending = device.status === 'PENDING';

  // Specific image icons matching reference
  const icons = {
    light: <Lightbulb className={`h-8 w-8 transition-all ${isON ? 'text-yellow-400 drop-shadow-[0_0_10px_white]' : 'text-slate-600'}`} />,
    fan: <Wind className={`h-8 w-8 transition-all ${isON ? 'text-blue-400 animate-spin-slow' : 'text-slate-600'}`} />,
    ac: <Wind className={`h-8 w-8 transition-all ${isON ? 'text-cyan-400' : 'text-slate-600'}`} />,
    tv: <Tv className={`h-8 w-8 transition-all ${isON ? 'text-indigo-400' : 'text-slate-600'}`} />,
    wifi: <Wifi className={`h-8 w-8 transition-all ${isON ? 'text-green-400 font-bold' : 'text-slate-600'}`} />
  };

  const getIcon = () => icons[device.id] || <Zap className="h-8 w-8 text-slate-600" />;

  return (
     <motion.div 
      whileHover={{ y: -5, scale: 1.02 }}
      onClick={isPending ? null : onToggle}
      className={`glass-card-premium relative group cursor-pointer overflow-hidden transition-all duration-500 min-h-[220px] flex flex-col justify-between ${isON ? 'bg-white/10 ring-2 ring-primary-500/20' : ''}`}
    >
      {/* Background Gradient matching images */}
      <AnimatePresence>
        {isON && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.15 }}
            exit={{ opacity: 0 }}
            className={`absolute inset-0 bg-gradient-to-br from-primary-500 to-indigo-600 blur-[80px] -z-10`}
          ></motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-between items-start">
        <div className={`h-14 w-14 rounded-[1.2rem] flex items-center justify-center transition-all duration-500 bg-white/5 border border-white/5 group-hover:bg-white/10 group-hover:border-white/20`}>
          <div className={`${isON ? 'text-primary-400 drop-shadow-[0_0_10px_#0ea5e9]' : 'text-slate-600'}`}>
            {icons[device.type?.toLowerCase()] || <Zap size={24} />}
          </div>
        </div>
        <button onClick={(e) => { e.stopPropagation(); if(onOptions) onOptions(); }} className="p-2 text-slate-600 hover:text-white transition-colors z-10 cursor-pointer">
          <MoreHorizontal size={20} />
        </button>
      </div>

      <div className="space-y-1">
        <h4 className="text-lg font-bold tracking-tight">{device.name}</h4>
        <p className={`text-[9px] font-black uppercase tracking-[0.2em] transition-colors ${isON ? 'text-primary-400' : 'text-slate-600'}`}>
           {isPending ? 'Connecting...' : isON ? 'Active Node' : 'Standby Grid'}
        </p>
      </div>

      {/* 🟢 PREMIUM APPLE-STYLE TOGGLE SWITCH */}
      <div className="flex items-center justify-between pt-4 border-t border-white/5">
        <span className="text-[10px] font-black text-slate-500 uppercase">{device.room}</span>
        <div className={`h-6 w-11 rounded-full transition-all duration-500 flex items-center p-1 ${isON ? 'bg-primary-600' : 'bg-white/10'}`}>
            <motion.div 
                animate={{ x: isON ? 20 : 0 }}
                className="h-4 w-4 bg-white rounded-full shadow-lg"
            />
        </div>
      </div>
    </motion.div>
  );
};

export default DeviceCard;
