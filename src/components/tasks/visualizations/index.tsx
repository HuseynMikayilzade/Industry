import { motion } from 'framer-motion';

export const ConveyorViz = ({ tags }: { tags: Record<string, any> }) => {
  const sensor = tags['SENSOR'];
  const pos = tags['BOX_POS'] || 0;

  // Calculate positions for multiple boxes (spaced by 33 units)
  const boxes = [-66, -33, 0, 33, 66].map(offset => {
    let p = pos + offset;
    while (p < -20) p += 100;
    while (p > 120) p -= 100;
    return p;
  }).sort((a,b) => a-b);

  const getTransition = (p: number) => {
    if (p < 5 || p > 95) return 'transition-none';
    return 'transition-all duration-100 ease-linear';
  };

  return (
    <div className="w-full h-full min-h-[220px] flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-inner p-4">
      
      {/* Machine Wrapper - keeps everything aligned from the bottom up */}
      <div className="relative w-full max-w-md h-40 mt-4">
        
        {/* Sensor Assembly - Placed exactly at the detection zone (left: 85%) */}
        <div className="absolute bottom-[96px] left-[85%] -translate-x-1/2 flex flex-col items-center z-20">
          <div className="w-12 h-6 bg-slate-700 rounded-md border-b-2 border-slate-600 shadow-md flex justify-center items-center">
             <div className={`w-3 h-3 rounded-full shadow-inner transition-colors duration-300 ${sensor ? 'bg-rose-500 shadow-[0_0_15px_#f43f5e]' : 'bg-slate-800'}`} />
          </div>
          <div className="w-2 h-4 bg-slate-500 rounded-b-sm border-x border-b border-slate-400" />
        </div>
        
        {/* Laser Beam connecting sensor to belt */}
        <div className={`absolute bottom-12 left-[85%] -translate-x-1/2 w-[2px] h-[48px] origin-top transition-all duration-300 ${sensor ? 'bg-rose-500 shadow-[0_0_8px_#f43f5e]' : 'bg-rose-500/20'}`} />

        {/* Conveyor Belt System */}
        <div className="absolute bottom-0 w-full h-12">
           {/* Boxes */}
           {boxes.map((bp, i) => (
             <div 
               key={i}
               className={`absolute bottom-full mb-1 flex flex-col items-center ${getTransition(bp)}`}
               style={{ left: `${bp}%`, transform: 'translateX(-50%)' }}
             >
               <div className="w-12 h-10 bg-amber-700 rounded-sm border-t-2 border-l-2 border-amber-600 shadow-lg relative flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 border-[3px] border-amber-800/30 m-1 border-dashed opacity-50" />
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-amber-900/40" strokeWidth="2"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>
               </div>
             </div>
           ))}

           {/* The Belt */}
           <div className="w-full h-4 bg-slate-800 rounded-full border border-slate-700 relative overflow-hidden flex items-center shadow-lg">
             <div 
               className={`w-[200%] h-full flex items-center ${getTransition(pos)}`}
               style={{ transform: `translateX(-${pos / 2}%)` }}
             >
               {[...Array(20)].map((_, i) => (
                 <div key={i} className="flex-1 h-full border-r-2 border-slate-900/50 skew-x-12" />
               ))}
             </div>
           </div>
           {/* Rollers */}
           <div className="flex justify-between px-2 mt-1">
             {[...Array(6)].map((_, i) => (
               <div 
                 key={i}
                 className={`w-5 h-5 rounded-full border-4 border-slate-600 bg-slate-800 shadow-md flex items-center justify-center ${getTransition(pos)}`}
                 style={{ transform: `rotate(${pos * 10.8}deg)` }}
               >
                 <div className="w-1 h-1 bg-slate-500 rounded-full" />
               </div>
             ))}
           </div>
        </div>
      </div>
    </div>
  );
};

export const TankDualPumpViz = ({ tags }: { tags: Record<string, any> }) => {
  const level = tags['LEVEL'] || 0;
  const p1 = tags['PUMP1_RUN'];
  const p2 = tags['PUMP2_RUN'];
  return (
    <div className="w-full h-full min-h-[150px] flex items-end justify-center bg-slate-900 rounded border border-slate-800 p-4 gap-4">
      <div className="w-12 h-12 rounded-full border-4 border-slate-700 flex items-center justify-center" style={{ borderColor: p1 ? '#10b981' : '#334155' }}>P1</div>
      <div className="w-24 h-32 border-4 border-slate-600 rounded-b-xl relative overflow-hidden bg-slate-800/50">
        <div className="absolute bottom-0 w-full bg-cyan-500/50 transition-all duration-300" style={{ height: `${level}%` }} />
      </div>
      <div className="w-12 h-12 rounded-full border-4 border-slate-700 flex items-center justify-center" style={{ borderColor: p2 ? '#10b981' : '#334155' }}>P2</div>
    </div>
  );
};

export const TemperatureViz = ({ tags }: { tags: Record<string, any> }) => {
  const temp = tags['TEMP'] || 0;
  const fan = tags['FAN_RUN'];
  const alarm = tags['ALARM_HIGH'];
  return (
    <div className="w-full h-full min-h-[150px] flex flex-col items-center justify-center bg-slate-900 rounded border border-slate-800 gap-4">
      <div className={`w-8 h-8 rounded-full ${alarm ? 'bg-rose-500 shadow-[0_0_15px_#f43f5e] animate-pulse' : 'bg-slate-700'}`} />
      <div className="text-3xl font-mono text-cyan-400">{temp.toFixed(1)}°C</div>
      <motion.div 
        animate={{ rotate: fan ? 360 : 0 }} 
        transition={{ repeat: Infinity, duration: 0.5, ease: "linear" }}
        className="text-emerald-400"
      >
         <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/><path d="M12 12 8 8"/><path d="M12 12l4 4"/><path d="M12 12l-4 4"/><path d="M12 12l4-4"/></svg>
      </motion.div>
    </div>
  );
};

export const TankMixerViz = ({ tags }: { tags: Record<string, any> }) => {
  const level = tags['LEVEL'] || 0;
  const fill = tags['FILL_VALVE'];
  const drain = tags['DRAIN_VALVE'];
  const mix = tags['MIXER_RUN'];
  return (
    <div className="w-full h-full min-h-[150px] flex flex-col items-center justify-center bg-slate-900 rounded border border-slate-800 relative">
      <div className="absolute top-2 left-1/4 w-8 h-8" style={{ background: fill ? '#3b82f6' : '#475569' }} />
      <div className="w-32 h-32 border-4 border-slate-600 rounded-b-xl relative overflow-hidden bg-slate-800/50 mt-4">
        <div className="absolute bottom-0 w-full bg-cyan-500/50 transition-all duration-300" style={{ height: `${level}%` }} />
        <motion.div 
          animate={{ rotate: mix ? 360 : 0 }} 
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-2 bg-slate-400 rounded-full"
        />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-1/2 bg-slate-500" />
      </div>
      <div className="absolute bottom-2 right-1/4 w-8 h-8" style={{ background: drain ? '#f59e0b' : '#475569' }} />
    </div>
  );
};

export const BottleConveyorViz = ({ tags }: { tags: Record<string, any> }) => {
  const fill = tags['FILL_VALVE'];
  const pos = tags['BOTTLE_POS'] || 0;

  // Calculate positions for multiple bottles (spaced by 40 units)
  // The active bottle (that hits the sensor) is at `pos`.
  const bottles = [-80, -40, 0, 40, 80].map(offset => {
    let p = pos + offset;
    // Wrap around to keep continuous stream
    while (p < -20) p += 100;
    while (p > 120) p -= 100;
    return p;
  }).sort((a,b) => a-b);

  // Disable CSS transition when jumping across the boundary
  const getTransition = (p: number) => {
    // If it's near the edges, we might have just wrapped around
    if (p < 5 || p > 95) return 'transition-none';
    return 'transition-all duration-100 ease-linear';
  };

  return (
    <div className="w-full h-full min-h-[220px] flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-inner p-4">
      
      {/* Machine Wrapper - keeps everything aligned from the bottom up */}
      <div className="relative w-full max-w-md h-48 mt-4">
        
        {/* Filler Nozzle Assembly */}
        <div className="absolute bottom-[120px] left-1/2 -translate-x-1/2 flex flex-col items-center z-20">
          <div className="w-16 h-4 bg-slate-700 rounded-t-md border-t border-x border-slate-600 shadow-md" />
          <div className="w-8 h-10 bg-gradient-to-b from-slate-600 to-slate-500 border-x border-slate-400 relative flex justify-center">
             {/* Valve indicator light */}
             <div className={`absolute top-2 w-3 h-3 rounded-full shadow-inner ${fill ? 'bg-blue-400 shadow-[0_0_10px_#60a5fa]' : 'bg-slate-800'}`} />
          </div>
          <div className="w-3 h-6 bg-slate-400 rounded-b-sm border-x border-b border-slate-300 relative">
            {/* Liquid stream */}
            {fill && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 20, opacity: 1 }}
                className="absolute top-full left-0 w-full bg-blue-500/80 blur-[1px] origin-top z-10"
                style={{ boxShadow: '0 0 10px rgba(59, 130, 246, 0.5)' }}
              />
            )}
          </div>
        </div>

        {/* Sensor Laser - connects nozzle to belt */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-[2px] h-[72px] bg-rose-500/30 z-0"></div>

        {/* Conveyor Belt System */}
        <div className="absolute bottom-0 w-full h-12">
           {/* Bottles */}
           {bottles.map((bp, i) => {
             const isFilled = bp > 50.1;
             const isFilling = fill && Math.abs(bp - 50) < 0.1;
             
             return (
               <div 
                 key={i}
                 className={`absolute bottom-full mb-1 w-8 h-16 flex flex-col items-center ${getTransition(bp)}`}
                 style={{ left: `${bp}%`, transform: 'translateX(-50%)' }}
               >
                 <div className="w-3 h-4 bg-white/20 rounded-t-sm border-t border-x border-white/30 backdrop-blur-sm" />
                 <div className="w-full flex-1 bg-white/10 rounded-b-lg border border-white/20 backdrop-blur-md relative overflow-hidden shadow-[inset_0_-5px_15px_rgba(255,255,255,0.1)]">
                   {/* Liquid inside bottle */}
                   <div 
                     className="absolute bottom-0 w-full bg-blue-500/60 transition-all duration-300 ease-out"
                     style={{ 
                       height: isFilled ? '80%' : isFilling ? '80%' : '0%',
                       transitionDuration: isFilling ? '3000ms' : '300ms'
                     }}
                   />
                   {/* Glass reflection */}
                   <div className="absolute top-0 left-1 w-1 h-full bg-gradient-to-b from-white/40 to-transparent rounded-full" />
                 </div>
               </div>
             );
           })}

           {/* The Belt */}
           <div className="w-full h-4 bg-slate-800 rounded-full border border-slate-700 relative overflow-hidden flex items-center shadow-lg">
             <div 
               className={`w-[200%] h-full flex items-center ${getTransition(pos)}`}
               style={{ transform: `translateX(-${pos / 2}%)` }}
             >
               {[...Array(20)].map((_, i) => (
                 <div key={i} className="flex-1 h-full border-r-2 border-slate-900/50 skew-x-12" />
               ))}
             </div>
           </div>
           {/* Rollers */}
           <div className="flex justify-between px-2 mt-1">
             {[...Array(6)].map((_, i) => (
               <div 
                 key={i}
                 className={`w-5 h-5 rounded-full border-4 border-slate-600 bg-slate-800 shadow-md flex items-center justify-center ${getTransition(pos)}`}
                 style={{ transform: `rotate(${pos * 10.8}deg)` }}
               >
                 <div className="w-1 h-1 bg-slate-500 rounded-full" />
               </div>
             ))}
           </div>
        </div>
      </div>
    </div>
  );
};

export const PressureViz = ({ tags }: { tags: Record<string, any> }) => {
  const pressure = tags['PRESSURE'] || 0;
  const comp = tags['COMP_RUN'];
  return (
    <div className="w-full h-full min-h-[150px] flex items-center justify-center bg-slate-900 rounded border border-slate-800 gap-8">
      <motion.div 
        animate={{ scale: comp ? [1, 1.1, 1] : 1 }} 
        transition={{ repeat: Infinity, duration: 0.5 }}
        className="w-16 h-16 rounded-lg border-4 border-slate-600 flex items-center justify-center text-xs font-bold"
        style={{ borderColor: comp ? '#10b981' : '#475569', color: comp ? '#10b981' : '#475569' }}
      >
        COMP
      </motion.div>
      <div className="w-24 h-24 rounded-full border-4 border-slate-600 relative bg-slate-800 flex items-center justify-center">
        <div className="absolute w-1 h-10 bg-rose-500 rounded-t-full origin-bottom" style={{ transform: `rotate(${(pressure / 12) * 270 - 135}deg)`, bottom: '50%' }} />
        <div className="w-3 h-3 bg-slate-400 rounded-full z-10" />
        <div className="absolute bottom-2 text-xs font-mono">{pressure.toFixed(1)}</div>
      </div>
    </div>
  );
};

export const DualTankViz = ({ tags }: { tags: Record<string, any> }) => {
  const levelA = tags['TANK_A_LEVEL'] || 0;
  const levelB = tags['TANK_B_LEVEL'] || 0;
  const pump = tags['PUMP_RUN'];
  return (
    <div className="w-full h-full min-h-[150px] flex items-center justify-center bg-slate-900 rounded border border-slate-800 gap-2 p-2">
      <div className="w-16 h-24 border-4 border-slate-600 rounded-b-xl relative overflow-hidden bg-slate-800/50">
        <div className="absolute bottom-0 w-full bg-cyan-500/50 transition-all duration-300" style={{ height: `${levelA}%` }} />
        <div className="absolute top-1 left-1 text-[8px]">A</div>
      </div>
      <motion.div 
        animate={{ rotate: pump ? 360 : 0 }} 
        transition={{ repeat: Infinity, duration: 0.5, ease: "linear" }}
        className="w-8 h-8 rounded-full border-2 flex items-center justify-center text-[8px]"
        style={{ borderColor: pump ? '#10b981' : '#475569', color: pump ? '#10b981' : '#475569' }}
      >
        PUMP
      </motion.div>
      <div className="w-16 h-24 border-4 border-slate-600 rounded-b-xl relative overflow-hidden bg-slate-800/50">
        <div className="absolute bottom-0 w-full bg-cyan-500/50 transition-all duration-300" style={{ height: `${levelB}%` }} />
        <div className="absolute top-1 left-1 text-[8px]">B</div>
      </div>
    </div>
  );
};

export const AutoDoorViz = ({ tags }: { tags: Record<string, any> }) => {
  const pos = tags['DOOR_POS'] || 0;
  const openM = tags['OPEN_MOTOR'];
  const closeM = tags['CLOSE_MOTOR'];
  const sensor = tags['OBJECT_SENSOR'];
  return (
    <div className="w-full h-full min-h-[150px] flex flex-col items-center justify-center bg-slate-900 rounded border border-slate-800 relative">
      <div className="absolute top-2 w-4 h-4 rounded-full" style={{ background: sensor ? '#f59e0b' : '#475569' }} />
      <div className="w-3/4 h-24 border-t-4 border-slate-600 relative mt-6 flex overflow-hidden">
        <div className="w-1/2 h-full bg-slate-700/50 border-r border-slate-500 transition-all duration-300 relative" style={{ transform: `translateX(-${pos}%)` }}>
          {openM && <div className="absolute top-1/2 right-2 text-emerald-400">←</div>}
        </div>
        <div className="w-1/2 h-full bg-slate-700/50 border-l border-slate-500 transition-all duration-300 relative" style={{ transform: `translateX(${pos}%)` }}>
          {closeM && <div className="absolute top-1/2 left-2 text-blue-400">←</div>}
        </div>
      </div>
    </div>
  );
};
