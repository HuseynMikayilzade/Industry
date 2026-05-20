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
      "ID,Tarix,Səviyyə(%),Hədəf(%),Nasos(%),Çıxış(%)",
      ...allRecords.map(r => 
        `${r.id},${new Date(r.timestamp).toISOString()},${r.level.toFixed(2)},${r.setpoint},${r.pumpPWM.toFixed(2)},${r.drainRate}`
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
    <div className="bg-slate-900/70 backdrop-blur-md rounded-2xl border border-slate-700/50 p-5 shadow-lg flex flex-col h-64">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-sky-400">
          <Database size={20} />
          <h2 className="text-lg font-semibold font-manrope text-slate-100">Məlumat Arxivi</h2>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleExport}
            disabled={isExporting}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-emerald-400 hover:bg-slate-700 transition-colors"
            title="CSV İxrac Et"
          >
            <Download size={16} />
          </button>
          <button 
            onClick={handleClear}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-rose-400 hover:bg-slate-700 transition-colors"
            title="Arxivi Təmizlə"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto rounded-xl border border-slate-700/50 bg-slate-950/50">
        <table className="w-full text-left text-xs text-slate-400">
          <thead className="text-xs text-slate-300 bg-slate-800/80 sticky top-0">
            <tr>
              <th className="px-3 py-2 font-medium">Vaxt</th>
              <th className="px-3 py-2 font-medium">Səviyyə</th>
              <th className="px-3 py-2 font-medium">Nasos</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {records?.map((record) => (
              <tr key={record.id} className="hover:bg-slate-800/50 transition-colors">
                <td className="px-3 py-2 font-mono">
                  {new Date(record.timestamp).toLocaleTimeString('az-AZ', { hour12: false })}
                </td>
                <td className="px-3 py-2 font-mono text-sky-400">{record.level.toFixed(1)}%</td>
                <td className="px-3 py-2 font-mono text-emerald-400">{record.pumpPWM.toFixed(1)}%</td>
              </tr>
            ))}
            {!records?.length && (
              <tr>
                <td colSpan={3} className="px-3 py-4 text-center text-slate-500 italic">Məlumat yoxdur</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
