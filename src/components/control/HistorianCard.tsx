import { Database, Download, Trash2 } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../lib/db';
import { useState } from 'react';

export function HistorianCard() {
  const records = useLiveQuery(() => db.historian.orderBy('timestamp').reverse().limit(10).toArray());
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    const allRecords = await db.historian.orderBy('timestamp').toArray();
    const csvContent = [
      "ID,Tarix,Səviyyə(%),Hədəf(%),Nasos(%),Çıxış(%),Q_in(L/s),Q_out(L/s)",
      ...allRecords.map(r =>
        `${r.id},${new Date(r.timestamp).toISOString()},${r.level.toFixed(2)},${r.setpoint},${r.pumpPWM.toFixed(2)},${r.drainRate},${r.qIn?.toFixed(2) ?? ''},${r.qOut?.toFixed(2) ?? ''}`
      )
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `historian_${new Date().getTime()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsExporting(false);
  };

  const handleClear = async () => {
    if (confirm('Arxivi təmizləmək istədiyinizə əminsiniz?')) {
      await db.historian.clear();
    }
  };

  return (
    <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col h-64">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Database size={18} className="text-cyan-400" style={{ filter: 'drop-shadow(0 0 4px rgba(0,255,255,0.5))' }} />
          <h2 className="text-base font-semibold text-cyan-400 tracking-wider" style={{ fontFamily: 'Orbitron, sans-serif', textShadow: '0 0 8px rgba(0,255,255,0.3)' }}>Məlumat Arxivi</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            disabled={isExporting}
            className="p-1.5 rounded-lg bg-[rgba(0,255,255,0.05)] text-slate-400 border border-[rgba(0,255,255,0.15)] hover:text-emerald-400 hover:border-emerald-500/40 hover:shadow-[0_0_8px_rgba(16,185,129,0.3)] transition-all"
            title="CSV İxrac Et"
          >
            <Download size={14} />
          </button>
          <button
            onClick={handleClear}
            className="p-1.5 rounded-lg bg-[rgba(0,255,255,0.05)] text-slate-400 border border-[rgba(0,255,255,0.15)] hover:text-red-400 hover:border-red-500/40 hover:shadow-[0_0_8px_rgba(239,68,68,0.3)] transition-all"
            title="Arxivi Təmizlə"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto rounded-xl border border-[rgba(0,255,255,0.1)] bg-[rgba(0,0,0,0.3)]">
        <table className="w-full text-left">
          <thead className="sticky top-0 bg-[rgba(0,255,255,0.05)] border-b border-[rgba(0,255,255,0.1)]">
            <tr>
              {['Vaxt', 'Səviyyə', 'Nasos', 'Q in/out'].map(h => (
                <th key={h} className="px-3 py-2 text-[10px] font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap" style={{ fontFamily: 'Rajdhani, sans-serif' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgba(0,255,255,0.05)]">
            {records?.map((record) => (
              <tr key={record.id} className="hover:bg-[rgba(0,255,255,0.03)] transition-colors">
                <td className="px-3 py-1.5 text-[11px] text-slate-500" style={{ fontFamily: 'Share Tech Mono, monospace' }}>
                  {new Date(record.timestamp).toLocaleTimeString('az-AZ', { hour12: false })}
                </td>
                <td className="px-3 py-1.5 text-[11px] text-cyan-400" style={{ fontFamily: 'Share Tech Mono, monospace' }}>
                  {record.level.toFixed(1)}%
                </td>
                <td className="px-3 py-1.5 text-[11px] text-emerald-400" style={{ fontFamily: 'Share Tech Mono, monospace' }}>
                  {record.pumpPWM.toFixed(1)}%
                </td>
                <td className="px-3 py-1.5 text-[11px] text-slate-400 whitespace-nowrap" style={{ fontFamily: 'Share Tech Mono, monospace' }}>
                  {record.qIn !== undefined && record.qOut !== undefined ? `${record.qIn.toFixed(1)}/${record.qOut.toFixed(1)}` : '—'}
                </td>
              </tr>
            ))}
            {!records?.length && (
              <tr>
                <td colSpan={4} className="px-3 py-4 text-center text-xs text-slate-600 italic" style={{ fontFamily: 'Rajdhani, sans-serif' }}>
                  Məlumat yoxdur
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
