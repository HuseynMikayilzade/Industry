import { motion } from 'framer-motion';

export const ConveyorViz = ({ tags }: { tags: Record<string, any> }) => {
  const sensor = tags['SENSOR'];
  const pos = tags['BOX_POS'] || 0;

  // Generate an array of boxes based on infinite pos (Moving Left to Right)
  // Boxes are spaced by 50 units. Sensor is at 85.
  // A box's screen position is `bp = pos - i*50 + 85`.
  const boxes = [];
  const startIdx = Math.floor((pos - 35) / 50);
  const endIdx = Math.floor((pos + 105) / 50);
  
  for (let i = startIdx; i <= endIdx; i++) {
     const bp = pos - (i * 50) + 85;
     boxes.push({ id: i, bp });
  }

  return (
    <div className="w-full h-full min-h-[220px] flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-inner p-4">
      
      {/* Machine Wrapper - keeps everything aligned from the bottom up */}
      <div className="relative w-full max-w-md h-40 mt-4 overflow-hidden mask-edges">
        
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
           {boxes.map(({id, bp}) => (
             <div 
               key={id}
               className={`absolute bottom-full mb-1 flex flex-col items-center transition-all duration-100 ease-linear`}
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
               className={`w-[200%] h-full flex items-center`}
               style={{ transform: `translateX(-${(pos % 100) / 2}%)` }}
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
                 className={`w-5 h-5 rounded-full border-4 border-slate-600 bg-slate-800 shadow-md flex items-center justify-center`}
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
    <div className="w-full h-full min-h-[220px] flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-inner p-4">
      <div className="relative w-full max-w-sm h-48 flex justify-center items-end">
        
        {/* Pipe Network */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-56 h-12 border-b-8 border-x-8 border-slate-700 rounded-b-lg z-0" />

        {/* Pump 1 */}
        <div className="absolute bottom-0 left-4 flex flex-col items-center z-10">
          <motion.div 
            animate={{ rotate: p1 ? 360 : 0 }} 
            transition={{ repeat: Infinity, duration: 0.5, ease: "linear" }}
            className={`w-12 h-12 rounded-full border-4 shadow-lg flex items-center justify-center ${p1 ? 'bg-emerald-600 border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-slate-800 border-slate-600'}`}
          >
             <div className="w-full h-2 bg-slate-900/50" />
          </motion.div>
          <div className="w-16 h-6 bg-slate-700 mt-1 rounded-sm border border-slate-600 flex justify-center items-center text-xs font-bold text-slate-300">P1</div>
        </div>

        {/* Main Tank */}
        <div className="relative w-32 h-40 bg-slate-800/80 rounded-t-sm rounded-b-xl border-4 border-slate-600 shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] z-20 overflow-hidden flex flex-col justify-end">
          {/* Liquid */}
          <div 
            className="w-full bg-cyan-500/60 transition-all duration-300 relative"
            style={{ height: `${level}%` }}
          >
            {/* Surface wave effect */}
            <div className="absolute top-0 w-full h-2 bg-cyan-400/50" />
          </div>
          {/* Glass Reflection */}
          <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent w-1/3 pointer-events-none" />
          {/* Measurement marks */}
          <div className="absolute left-1 bottom-2 top-2 flex flex-col justify-between py-2">
             {[...Array(5)].map((_, i) => <div key={i} className="w-2 h-px bg-slate-400/50" />)}
          </div>
        </div>

        {/* Pump 2 */}
        <div className="absolute bottom-0 right-4 flex flex-col items-center z-10">
          <motion.div 
            animate={{ rotate: p2 ? 360 : 0 }} 
            transition={{ repeat: Infinity, duration: 0.5, ease: "linear" }}
            className={`w-12 h-12 rounded-full border-4 shadow-lg flex items-center justify-center ${p2 ? 'bg-emerald-600 border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-slate-800 border-slate-600'}`}
          >
             <div className="w-full h-2 bg-slate-900/50" />
          </motion.div>
          <div className="w-16 h-6 bg-slate-700 mt-1 rounded-sm border border-slate-600 flex justify-center items-center text-xs font-bold text-slate-300">P2</div>
        </div>

      </div>
    </div>
  );
};

export const TemperatureViz = ({ tags }: { tags: Record<string, any> }) => {
  const temp = tags['TEMP'] || 0;
  const fan = tags['FAN_RUN'];
  const alarm = tags['ALARM_HIGH'];

  return (
    <div className="w-full h-full min-h-[220px] flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-inner p-4 relative">
      
      {/* Alarm Beacon */}
      <div className="absolute top-6 right-6 flex flex-col items-center">
        <div className="w-8 h-8 rounded-t-full bg-slate-800 border border-slate-600 relative overflow-hidden flex justify-center">
           <div className={`absolute bottom-0 w-full h-full transition-colors duration-300 ${alarm ? 'bg-rose-500 animate-pulse' : 'bg-slate-700'}`} />
           {alarm && <div className="absolute top-1 w-2 h-2 bg-white/80 rounded-full shadow-[0_0_10px_#fff]" />}
        </div>
        <div className="w-10 h-2 bg-slate-700 rounded-sm border border-slate-600" />
      </div>

      <div className="flex gap-12 items-center">
        {/* Thermostat Display */}
        <div className="w-40 h-40 rounded-full bg-slate-800 border-8 border-slate-700 shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] relative flex flex-col items-center justify-center">
          <div className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Temp</div>
          <div className="text-4xl font-mono text-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]">
            {temp.toFixed(1)}°
          </div>
          {/* Ring indicator */}
          <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
            <circle cx="50%" cy="50%" r="46%" fill="none" stroke="#334155" strokeWidth="4" />
            <circle cx="50%" cy="50%" r="46%" fill="none" stroke={temp > 50 ? '#f43f5e' : '#22d3ee'} strokeWidth="4" strokeDasharray="300" strokeDashoffset={300 - (Math.min(temp, 100) / 100) * 300} className="transition-all duration-300" />
          </svg>
        </div>

        {/* Industrial Fan */}
        <div className={`w-32 h-32 rounded-full border-4 shadow-xl relative flex justify-center items-center overflow-hidden p-2 ${fan ? 'bg-slate-800 border-emerald-500/50' : 'bg-slate-800 border-slate-600'}`}>
          {/* Grill */}
          <div className="absolute inset-0 z-10 bg-[radial-gradient(circle,transparent_60%,#1e293b_100%)] opacity-80" />
          {[...Array(4)].map((_,i) => <div key={i} className="absolute w-full h-1 bg-slate-900/50 z-20" style={{ transform: `rotate(${i*45}deg)` }} />)}
          
          {fan ? (
            <motion.div 
              animate={{ rotate: 360 }} 
              transition={{ repeat: Infinity, duration: 0.2, ease: "linear" }}
              className="w-full h-full relative"
            >
               {[...Array(5)].map((_, i) => (
                  <div key={i} className="absolute top-1/2 left-1/2 w-[45%] h-8 bg-slate-400 rounded-full origin-left -translate-y-1/2 shadow-inner" style={{ transform: `rotate(${i * 72}deg)` }}>
                     <div className="w-full h-1/2 bg-slate-300/30 rounded-t-full" />
                  </div>
               ))}
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-500 shadow-lg border-2 border-slate-400" />
            </motion.div>
          ) : (
            <div className="w-full h-full relative">
               {[...Array(5)].map((_, i) => (
                  <div key={i} className="absolute top-1/2 left-1/2 w-[45%] h-8 bg-slate-500 rounded-full origin-left -translate-y-1/2 shadow-inner" style={{ transform: `rotate(${i * 72}deg)` }}>
                     <div className="w-full h-1/2 bg-slate-400/20 rounded-t-full" />
                  </div>
               ))}
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-600 shadow-lg border-2 border-slate-500" />
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export const TankMixerViz = ({ tags }: { tags: Record<string, any> }) => {
  const level = tags['LEVEL'] || 0;
  const fill = tags['FILL_VALVE'];
  const drain = tags['DRAIN_VALVE'];
  const mix = tags['MIXER_RUN'];

  return (
    <div className="w-full h-full min-h-[220px] flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-inner p-4 relative">
      <div className="relative w-full max-w-sm h-56 flex flex-col items-center">
        
        {/* Fill Valve Assembly */}
        <div className="absolute top-0 left-1/4 -translate-x-1/2 flex flex-col items-center z-10">
           <div className="w-8 h-6 bg-slate-700 border-x border-t border-slate-600 rounded-t-sm flex justify-center items-center">
              <div className={`w-3 h-3 rounded-full shadow-inner ${fill ? 'bg-blue-500 shadow-[0_0_10px_#3b82f6]' : 'bg-slate-800'}`} />
           </div>
           <div className="w-4 h-8 bg-slate-500 border-x border-slate-400 relative">
              {fill && <motion.div initial={{height:0}} animate={{height:32}} className="absolute top-full left-0 w-full bg-blue-500/80 blur-[1px] origin-top z-0" />}
           </div>
        </div>

        {/* Mixer Motor Assembly */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center z-20">
           <div className="w-16 h-12 bg-slate-700 rounded-t-lg border-x border-t border-slate-600 flex justify-center items-center relative overflow-hidden">
              {/* Motor vents */}
              <div className="flex gap-1 w-full px-2 opacity-50">
                {[...Array(5)].map((_,i) => <div key={i} className="h-6 w-1 bg-slate-900 rounded-full" />)}
              </div>
           </div>
           {/* Shaft coupling */}
           <div className="w-6 h-4 bg-slate-400" />
           {/* Long Mixer Shaft */}
           <div className="w-2 h-32 bg-slate-300 relative z-10 flex justify-center">
              <motion.div 
                animate={{ rotateY: mix ? 360 : 0 }} 
                transition={{ repeat: Infinity, duration: 0.5, ease: "linear" }}
                className="absolute bottom-4 w-24 h-4 flex justify-between"
                style={{ transformStyle: 'preserve-3d' }}
              >
                 <div className="w-10 h-full bg-slate-400 rounded-sm shadow-md" style={{ transform: 'rotateX(45deg)' }} />
                 <div className="w-10 h-full bg-slate-400 rounded-sm shadow-md" style={{ transform: 'rotateX(-45deg)' }} />
              </motion.div>
           </div>
        </div>

        {/* Main Tank */}
        <div className="absolute top-16 w-48 h-40 bg-slate-800/60 rounded-b-3xl border-4 border-slate-600 shadow-[inset_0_0_30px_rgba(0,0,0,0.8)] z-0 overflow-hidden flex flex-col justify-end border-t-0">
          <div className="absolute top-0 w-full h-2 bg-slate-600" /> {/* Top rim */}
          
          {/* Liquid */}
          <div 
            className="w-full bg-indigo-500/60 transition-all duration-300 relative"
            style={{ height: `${level}%` }}
          >
            {/* Mixing particles / waves */}
            {mix && <motion.div animate={{x: [-10, 10, -10]}} transition={{repeat: Infinity, duration: 1}} className="absolute top-0 w-[150%] h-4 bg-indigo-400/40 blur-sm -ml-4" />}
          </div>
          {/* Glass Reflection */}
          <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent w-1/3 pointer-events-none" />
        </div>

        {/* Drain Valve Assembly */}
        <div className="absolute bottom-0 right-1/4 translate-x-1/2 flex flex-col items-center z-10">
           <div className="w-4 h-8 bg-slate-500 border-x border-slate-400 relative">
              {drain && <motion.div initial={{height:0}} animate={{height:32}} className="absolute top-full left-0 w-full bg-indigo-500/80 blur-[1px] origin-top z-0" />}
           </div>
           <div className="w-8 h-6 bg-slate-700 border-x border-b border-slate-600 rounded-b-sm flex justify-center items-center">
              <div className={`w-3 h-3 rounded-full shadow-inner ${drain ? 'bg-amber-500 shadow-[0_0_10px_#f59e0b]' : 'bg-slate-800'}`} />
           </div>
        </div>

      </div>
    </div>
  );
};

export const BottleConveyorViz = ({ tags }: { tags: Record<string, any> }) => {
  const fill = tags['FILL_VALVE'];
  const pos = tags['BOTTLE_POS'] || 0;
  const count = tags['COUNT'] || 0;

  // Moving Left to Right
  // The nozzle is at 50.
  // A bottle's screen position is `bp = pos - i*40 + 50`.
  const bottles = [];
  const startIdx = Math.floor((pos - 70) / 40);
  const endIdx = Math.floor((pos + 70) / 40);
  
  for (let i = startIdx; i <= endIdx; i++) {
     const bp = pos - (i * 40) + 50;
     bottles.push({ id: i, bp });
  }

  return (
    <div className="w-full h-full min-h-[220px] flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-inner p-4">
      
      {/* Machine Wrapper - keeps everything aligned from the bottom up */}
      <div className="relative w-full max-w-md h-48 mt-4 overflow-hidden mask-edges">
        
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
           {bottles.map(({id, bp}) => {
             const isFilled = id < count; // Any bottle whose id is smaller than the total filled count is filled
             const isFilling = fill && Math.abs(bp - 50) < 0.1;
             
             return (
               <div 
                 key={id}
                 className={`absolute bottom-full mb-1 w-8 h-16 flex flex-col items-center transition-all duration-100 ease-linear`}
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
               className={`w-[200%] h-full flex items-center`}
               style={{ transform: `translateX(-${(pos % 100) / 2}%)` }}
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
                 className={`w-5 h-5 rounded-full border-4 border-slate-600 bg-slate-800 shadow-md flex items-center justify-center`}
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
  const pNorm = Math.min(pressure, 12) / 12; // 0-1 normalized
  const needleAngle = pNorm * 270 - 135;

  return (
    <div className="w-full h-full min-h-[220px] flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-inner p-4">
      <div className="flex gap-10 items-center">
        
        {/* Compressor Unit */}
        <div className="flex flex-col items-center">
          <motion.div 
            animate={{ scale: comp ? [1, 1.05, 1] : 1 }} 
            transition={{ repeat: Infinity, duration: 0.3 }}
            className={`w-20 h-20 rounded-xl border-4 shadow-lg flex flex-col items-center justify-center gap-1 relative overflow-hidden ${comp ? 'bg-emerald-900/60 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.4)]' : 'bg-slate-800 border-slate-600'}`}
          >
            {/* Compressor fins */}
            {[...Array(4)].map((_, i) => (
              <div key={i} className={`w-14 h-1 rounded-full ${comp ? 'bg-emerald-400/50' : 'bg-slate-600'}`} />
            ))}
            {/* Vibration lines */}
            {comp && (
              <>
                <motion.div animate={{x: [-2, 2, -2]}} transition={{repeat: Infinity, duration: 0.1}} className="absolute -left-1 top-1/2 w-2 h-6 flex flex-col gap-1">
                  {[...Array(3)].map((_,i) => <div key={i} className="w-full h-px bg-emerald-400/60" />)}
                </motion.div>
                <motion.div animate={{x: [2, -2, 2]}} transition={{repeat: Infinity, duration: 0.1}} className="absolute -right-1 top-1/2 w-2 h-6 flex flex-col gap-1">
                  {[...Array(3)].map((_,i) => <div key={i} className="w-full h-px bg-emerald-400/60" />)}
                </motion.div>
              </>
            )}
          </motion.div>
          <div className="w-20 h-6 bg-slate-700 mt-1 rounded-sm border border-slate-600 flex justify-center items-center text-xs font-bold text-slate-300">KOMP</div>
        </div>

        {/* Pipe connecting compressor to gauge */}
        <div className="w-12 h-2 bg-slate-600 rounded-full relative">
          {comp && <motion.div animate={{x: [0, 48, 0]}} transition={{repeat: Infinity, duration: 1, ease: "linear"}} className="absolute top-0 left-0 w-3 h-full bg-emerald-400/40 rounded-full" />}
        </div>

        {/* Pressure Gauge */}
        <div className="w-36 h-36 rounded-full bg-slate-800 border-8 border-slate-600 shadow-[inset_0_0_30px_rgba(0,0,0,0.8)] relative flex flex-col items-center justify-center">
          {/* Scale marks */}
          {[...Array(13)].map((_, i) => {
            const angle = (i / 12) * 270 - 135;
            const isMajor = i % 3 === 0;
            return (
              <div key={i} className="absolute w-full h-full" style={{ transform: `rotate(${angle}deg)` }}>
                <div className={`absolute top-2 left-1/2 -translate-x-1/2 ${isMajor ? 'w-0.5 h-3 bg-slate-400' : 'w-px h-2 bg-slate-500'}`} />
              </div>
            );
          })}
          
          {/* Needle */}
          <div className="absolute w-1 h-12 origin-bottom rounded-t-full" style={{ 
            transform: `rotate(${needleAngle}deg)`, 
            bottom: '50%',
            background: pNorm > 0.8 ? '#f43f5e' : pNorm > 0.5 ? '#f59e0b' : '#22d3ee'
          }} />
          
          {/* Center cap */}
          <div className="w-4 h-4 bg-slate-400 rounded-full z-10 shadow-lg border border-slate-300" />
          
          {/* Digital readout */}
          <div className="absolute bottom-5 bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
            <span className="text-sm font-mono text-cyan-400">{pressure.toFixed(1)}</span>
            <span className="text-[8px] text-slate-500 ml-1">bar</span>
          </div>

          {/* Ring color indicator */}
          <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
            <circle cx="50%" cy="50%" r="42%" fill="none" stroke="#334155" strokeWidth="3" />
            <circle cx="50%" cy="50%" r="42%" fill="none" stroke={pNorm > 0.8 ? '#f43f5e' : pNorm > 0.5 ? '#f59e0b' : '#22d3ee'} strokeWidth="3" strokeDasharray="280" strokeDashoffset={280 - pNorm * 280} className="transition-all duration-300" />
          </svg>
        </div>
      </div>
    </div>
  );
};

export const DualTankViz = ({ tags }: { tags: Record<string, any> }) => {
  const levelA = tags['TANK_A_LEVEL'] || 0;
  const levelB = tags['TANK_B_LEVEL'] || 0;
  const pump = tags['PUMP_RUN'];

  return (
    <div className="w-full h-full min-h-[220px] flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-inner p-4">
      <div className="relative w-full max-w-sm h-48 flex justify-center items-end gap-4">
        
        {/* Tank A */}
        <div className="flex flex-col items-center">
          <div className="text-xs font-bold text-slate-400 mb-1 uppercase tracking-widest">Çən A</div>
          <div className="relative w-24 h-36 bg-slate-800/80 rounded-t-sm rounded-b-xl border-4 border-slate-600 shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col justify-end">
            <div className="w-full bg-cyan-500/60 transition-all duration-300 relative" style={{ height: `${levelA}%` }}>
              <div className="absolute top-0 w-full h-2 bg-cyan-400/50" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent w-1/3 pointer-events-none" />
            <div className="absolute right-1 bottom-1 text-[10px] font-mono text-cyan-400/80">{levelA.toFixed(0)}%</div>
          </div>
        </div>

        {/* Pump in the middle */}
        <div className="flex flex-col items-center mb-8 z-10">
          {/* Pipes going left and right */}
          <div className="absolute top-16 w-full flex items-center justify-center">
            <div className="w-full h-2 bg-slate-600 rounded-full relative">
              {pump && <motion.div animate={{x: [0, 200]}} transition={{repeat: Infinity, duration: 2, ease: "linear"}} className="absolute top-0 left-0 w-6 h-full bg-cyan-400/30 rounded-full" />}
            </div>
          </div>
          <motion.div 
            animate={{ rotate: pump ? 360 : 0 }} 
            transition={{ repeat: Infinity, duration: 0.5, ease: "linear" }}
            className={`w-14 h-14 rounded-full border-4 shadow-lg flex items-center justify-center ${pump ? 'bg-emerald-600 border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-slate-800 border-slate-600'}`}
          >
            <div className="w-full h-2 bg-slate-900/50" />
          </motion.div>
          <div className="w-16 h-5 bg-slate-700 mt-1 rounded-sm border border-slate-600 flex justify-center items-center text-[10px] font-bold text-slate-300">NASOS</div>
        </div>

        {/* Tank B */}
        <div className="flex flex-col items-center">
          <div className="text-xs font-bold text-slate-400 mb-1 uppercase tracking-widest">Çən B</div>
          <div className="relative w-24 h-36 bg-slate-800/80 rounded-t-sm rounded-b-xl border-4 border-slate-600 shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col justify-end">
            <div className="w-full bg-indigo-500/60 transition-all duration-300 relative" style={{ height: `${levelB}%` }}>
              <div className="absolute top-0 w-full h-2 bg-indigo-400/50" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent w-1/3 pointer-events-none" />
            <div className="absolute right-1 bottom-1 text-[10px] font-mono text-indigo-400/80">{levelB.toFixed(0)}%</div>
          </div>
        </div>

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
    <div className="w-full h-full min-h-[220px] flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-inner p-4 relative">
      
      {/* Motion Sensor */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 flex flex-col items-center z-20">
        <div className={`w-10 h-6 rounded-t-full border-2 flex justify-center items-end pb-0.5 ${sensor ? 'bg-amber-900/60 border-amber-500' : 'bg-slate-800 border-slate-600'}`}>
          <div className={`w-3 h-3 rounded-full transition-colors duration-300 ${sensor ? 'bg-amber-400 shadow-[0_0_10px_#f59e0b]' : 'bg-slate-700'}`} />
        </div>
        {/* Sensor detection waves */}
        {sensor && (
          <div className="relative w-20 h-8">
            {[...Array(3)].map((_, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0.6, scale: 0.5 }}
                animate={{ opacity: 0, scale: 1.5 }}
                transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.5 }}
                className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full border-b-2 border-amber-500/40 rounded-b-full"
              />
            ))}
          </div>
        )}
      </div>

      <div className="relative w-full max-w-sm h-36 mt-10">
        {/* Door Frame */}
        <div className="absolute inset-0 border-t-8 border-x-8 border-slate-500 rounded-t-lg bg-slate-950/50">
          
          {/* Left Door Panel */}
          <div 
            className="absolute top-0 left-0 w-1/2 h-full bg-gradient-to-r from-slate-600 to-slate-700 border-r border-slate-500/50 transition-all duration-500 ease-in-out overflow-hidden"
            style={{ transform: `translateX(-${pos}%)` }}
          >
            {/* Door texture lines */}
            {[...Array(3)].map((_, i) => (
              <div key={i} className="absolute w-px h-full bg-slate-500/30" style={{ left: `${(i+1)*25}%` }} />
            ))}
            {/* Door handle */}
            <div className="absolute top-1/2 right-2 -translate-y-1/2 w-2 h-6 bg-slate-400 rounded-sm shadow-md" />
            {/* Direction arrow */}
            {openM && <motion.div animate={{x: [-5, 0]}} transition={{repeat: Infinity, duration: 0.5}} className="absolute top-1/2 right-6 -translate-y-1/2 text-emerald-400 text-lg font-bold">‹</motion.div>}
          </div>
          
          {/* Right Door Panel */}
          <div 
            className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-slate-600 to-slate-700 border-l border-slate-500/50 transition-all duration-500 ease-in-out overflow-hidden"
            style={{ transform: `translateX(${pos}%)` }}
          >
            {[...Array(3)].map((_, i) => (
              <div key={i} className="absolute w-px h-full bg-slate-500/30" style={{ left: `${(i+1)*25}%` }} />
            ))}
            <div className="absolute top-1/2 left-2 -translate-y-1/2 w-2 h-6 bg-slate-400 rounded-sm shadow-md" />
            {closeM && <motion.div animate={{x: [5, 0]}} transition={{repeat: Infinity, duration: 0.5}} className="absolute top-1/2 left-6 -translate-y-1/2 text-blue-400 text-lg font-bold">›</motion.div>}
          </div>

          {/* Floor line */}
          <div className="absolute bottom-0 w-full h-1 bg-slate-400/30" />
        </div>

        {/* Motor indicators */}
        <div className="absolute -bottom-6 left-0 flex justify-between w-full px-4">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${openM ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'}`} />
            <span className="text-[10px] text-slate-400 font-bold">AÇIQ</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400 font-bold">BAĞLI</span>
            <div className={`w-3 h-3 rounded-full ${closeM ? 'bg-blue-500 shadow-[0_0_8px_#3b82f6]' : 'bg-slate-700'}`} />
          </div>
        </div>
      </div>
    </div>
  );
};
