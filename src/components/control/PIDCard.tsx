import { useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { Settings2, RefreshCcw } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { useStore, DEFAULT_PID } from '../../store/useStore';

type Field = 'sp' | 'kp' | 'ki' | 'kd';

export function PIDCard() {
  const { setpoint, kp, ki, kd } = useStore(useShallow(s => ({ setpoint: s.setpoint, kp: s.kp, ki: s.ki, kd: s.kd })));
  const { setSetpoint, setPID } = useStore.getState();

  // Draft text while a field is being edited; otherwise the store value is shown.
  const [drafts, setDrafts] = useState<Partial<Record<Field, string>>>({});

  const storeValue: Record<Field, number> = { sp: setpoint, kp, ki, kd };
  const valueOf = (f: Field) => drafts[f] ?? String(storeValue[f]);
  const num = (f: Field) => {
    const v = parseFloat(valueOf(f));
    return Number.isFinite(v) ? v : storeValue[f];
  };

  const commit = (f: Field) => {
    if (drafts[f] === undefined) return;
    if (f === 'sp') setSetpoint(num('sp'));
    else setPID(Math.max(0, num('kp')), Math.max(0, num('ki')), Math.max(0, num('kd')));
    setDrafts(d => {
      const next = { ...d };
      delete next[f];
      return next;
    });
  };

  const resetGains = () => {
    setDrafts({});
    setPID(DEFAULT_PID.kp, DEFAULT_PID.ki, DEFAULT_PID.kd);
  };

  const inputClass = "w-full bg-[rgba(0,0,0,0.5)] border border-[rgba(0,255,255,0.2)] rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_8px_rgba(0,255,255,0.3)] transition-all duration-200";

  const fieldProps = (f: Field) => ({
    value: valueOf(f),
    onChange: (e: ChangeEvent<HTMLInputElement>) => setDrafts(d => ({ ...d, [f]: e.target.value })),
    onBlur: () => commit(f),
    onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => { if (e.key === 'Enter') commit(f); },
  });

  return (
    <div className="glass-card rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Settings2 size={18} className="text-cyan-400" style={{ filter: 'drop-shadow(0 0 4px rgba(0,255,255,0.5))' }} />
          <h2 className="text-base font-semibold text-cyan-400 tracking-wider" style={{ fontFamily: 'Orbitron, sans-serif', textShadow: '0 0 8px rgba(0,255,255,0.3)' }}>PID Tənzimləyici</h2>
        </div>
        <button
          onClick={resetGains}
          className="p-1.5 rounded-lg bg-[rgba(0,255,255,0.05)] text-slate-400 border border-[rgba(0,255,255,0.15)] hover:text-cyan-400 hover:border-cyan-400 hover:shadow-[0_0_8px_rgba(0,255,255,0.3)] transition-all"
          title={`Tənzimlənmiş standart dəyərlər (Kp ${DEFAULT_PID.kp}, Ki ${DEFAULT_PID.ki}, Kd ${DEFAULT_PID.kd})`}
          aria-label="PID dəyərlərini standarta qaytar"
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
            {...fieldProps('sp')}
            className={inputClass}
            style={{ fontFamily: 'Share Tech Mono, monospace' }}
            min="0" max="100" step="1"
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          {([
            { label: 'Kp', field: 'kp', step: '0.1' },
            { label: 'Ki', field: 'ki', step: '0.01' },
            { label: 'Kd', field: 'kd', step: '0.1' },
          ] as const).map(({ label, field, step }) => (
            <div key={label}>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider" style={{ fontFamily: 'Rajdhani, sans-serif' }}>
                {label}
              </label>
              <input
                type="number"
                {...fieldProps(field)}
                className={inputClass + ' text-sm px-2'}
                style={{ fontFamily: 'Share Tech Mono, monospace' }}
                min="0"
                step={step}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
