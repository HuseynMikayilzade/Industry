import { useState, useEffect } from 'react';
import { Settings2, RefreshCcw } from 'lucide-react';
import { useStore } from '../../store/useStore';

export function PIDCard() {
  const { setpoint, kp, ki, kd, setSetpoint, setPID } = useStore();

  const [localSp, setLocalSp] = useState(setpoint.toString());
  const [localKp, setLocalKp] = useState(kp.toString());
  const [localKi, setLocalKi] = useState(ki.toString());
  const [localKd, setLocalKd] = useState(kd.toString());

  const handleSpChange = () => setSetpoint(parseFloat(localSp) || 0);
  const handlePidChange = () => setPID(parseFloat(localKp) || 0, parseFloat(localKi) || 0, parseFloat(localKd) || 0);

  useEffect(() => { setLocalSp(setpoint.toString()); }, [setpoint]);
  useEffect(() => {
    setLocalKp(kp.toString());
    setLocalKi(ki.toString());
    setLocalKd(kd.toString());
  }, [kp, ki, kd]);

  const inputClass = "w-full bg-[rgba(0,0,0,0.5)] border border-[rgba(0,255,255,0.2)] rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_8px_rgba(0,255,255,0.3)] transition-all duration-200";

  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Settings2 size={18} className="text-cyan-400" style={{ filter: 'drop-shadow(0 0 4px rgba(0,255,255,0.5))' }} />
          <h2 className="text-base font-semibold text-cyan-400 tracking-wider" style={{ fontFamily: 'Orbitron, sans-serif', textShadow: '0 0 8px rgba(0,255,255,0.3)' }}>PID Tənzimləyici</h2>
        </div>
        <button
          onClick={() => {
            setLocalKp('2'); setLocalKi('0.1'); setLocalKd('0.5');
            setPID(2, 0.1, 0.5);
          }}
          className="p-1.5 rounded-lg bg-[rgba(0,255,255,0.05)] text-slate-400 border border-[rgba(0,255,255,0.15)] hover:text-cyan-400 hover:border-cyan-400 hover:shadow-[0_0_8px_rgba(0,255,255,0.3)] transition-all"
          title="Auto Tune (Reset)"
        >
          <RefreshCcw size={14} />
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider" style={{ fontFamily: 'Rajdhani, sans-serif' }}>
            Hədəf Səviyyə (Setpoint) %
          </label>
          <input
            type="number"
            value={localSp}
            onChange={(e) => setLocalSp(e.target.value)}
            onBlur={handleSpChange}
            onKeyDown={(e) => e.key === 'Enter' && handleSpChange()}
            className={inputClass}
            style={{ fontFamily: 'Share Tech Mono, monospace' }}
            min="0" max="100" step="1"
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Kp', value: localKp, setter: setLocalKp, step: '0.1' },
            { label: 'Ki', value: localKi, setter: setLocalKi, step: '0.01' },
            { label: 'Kd', value: localKd, setter: setLocalKd, step: '0.1' },
          ].map(({ label, value, setter, step }) => (
            <div key={label}>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider" style={{ fontFamily: 'Rajdhani, sans-serif' }}>
                {label}
              </label>
              <input
                type="number"
                value={value}
                onChange={(e) => setter(e.target.value)}
                onBlur={handlePidChange}
                onKeyDown={(e) => e.key === 'Enter' && handlePidChange()}
                className={inputClass + ' text-sm px-2'}
                style={{ fontFamily: 'Share Tech Mono, monospace' }}
                step={step}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
