import { useState, useEffect } from 'react';
import { Settings2, RefreshCcw } from 'lucide-react';
import { useStore } from '../../store/useStore';

export function PIDCard() {
  const { setpoint, kp, ki, kd, setSetpoint, setPID } = useStore();
  
  // Local state for inputs to avoid jumping during typing
  const [localSp, setLocalSp] = useState(setpoint.toString());
  const [localKp, setLocalKp] = useState(kp.toString());
  const [localKi, setLocalKi] = useState(ki.toString());
  const [localKd, setLocalKd] = useState(kd.toString());

  // Update store on blur or enter
  const handleSpChange = () => setSetpoint(parseFloat(localSp) || 0);
  const handlePidChange = () => setPID(parseFloat(localKp) || 0, parseFloat(localKi) || 0, parseFloat(localKd) || 0);

  // Sync if external change happens
  useEffect(() => { setLocalSp(setpoint.toString()); }, [setpoint]);
  useEffect(() => { 
    setLocalKp(kp.toString());
    setLocalKi(ki.toString());
    setLocalKd(kd.toString());
  }, [kp, ki, kd]);

  return (
    <div className="bg-slate-900/70 backdrop-blur-md rounded-2xl border border-slate-700/50 p-5 shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-sky-400">
          <Settings2 size={20} />
          <h2 className="text-lg font-semibold font-manrope text-slate-100">PID Tənzimləyici</h2>
        </div>
        <button 
          onClick={() => {
            setLocalKp('2'); setLocalKi('0.1'); setLocalKd('0.5');
            setPID(2, 0.1, 0.5);
          }}
          className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-sky-400 hover:bg-slate-700 transition-colors"
          title="Auto Tune (Reset)"
        >
          <RefreshCcw size={16} />
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Hədəf Səviyyə (Setpoint) %</label>
          <div className="flex items-center">
            <input 
              type="number"
              value={localSp}
              onChange={(e) => setLocalSp(e.target.value)}
              onBlur={handleSpChange}
              onKeyDown={(e) => e.key === 'Enter' && handleSpChange()}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 font-mono focus:outline-none focus:border-sky-500 transition-colors"
              min="0" max="100" step="1"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Kp</label>
            <input 
              type="number"
              value={localKp}
              onChange={(e) => setLocalKp(e.target.value)}
              onBlur={handlePidChange}
              onKeyDown={(e) => e.key === 'Enter' && handlePidChange()}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 text-slate-200 font-mono text-sm focus:outline-none focus:border-sky-500 transition-colors"
              step="0.1"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Ki</label>
            <input 
              type="number"
              value={localKi}
              onChange={(e) => setLocalKi(e.target.value)}
              onBlur={handlePidChange}
              onKeyDown={(e) => e.key === 'Enter' && handlePidChange()}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 text-slate-200 font-mono text-sm focus:outline-none focus:border-sky-500 transition-colors"
              step="0.01"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Kd</label>
            <input 
              type="number"
              value={localKd}
              onChange={(e) => setLocalKd(e.target.value)}
              onBlur={handlePidChange}
              onKeyDown={(e) => e.key === 'Enter' && handlePidChange()}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 text-slate-200 font-mono text-sm focus:outline-none focus:border-sky-500 transition-colors"
              step="0.1"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
