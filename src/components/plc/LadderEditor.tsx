import { useState } from 'react';
import { createPortal } from 'react-dom';
import { GitMerge, Maximize2, X, ZoomIn, ZoomOut, RefreshCw, Activity } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { cn } from '../../lib/utils';

export function LadderEditor() {
  const { tags } = useStore();
  const [isExpanded, setIsExpanded] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);

  const getLineClass = (powered: boolean) =>
    powered ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]' : 'bg-slate-600/40';

  const getLabelClass = (powered: boolean) =>
    powered ? 'text-emerald-400' : 'text-slate-500';

  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 0.25, 2.5));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 0.25, 0.5));
  const handleResetZoom = () => setZoomLevel(1);

  const renderLadderLogic = (scale: number, isExpandedView: boolean) => (
    <div 
      className={cn(
        "min-w-[280px] sm:min-w-[500px] flex flex-col gap-6 sm:gap-8 relative border-l-4 border-cyan-500/30 pl-3 sm:pl-4 py-3 sm:py-4 transition-transform duration-300 origin-top-left",
        isExpandedView ? "min-h-[400px] sm:min-h-[600px]" : "h-full"
      )}
      style={{ transform: `scale(${scale})` }}
    >
      {/* Rung 1: PUMP_ENABLE */}
      <div className="flex items-center group relative cursor-pointer" title="Water Level <= 90 to allow pump">
        <div className="absolute -left-8 text-xs text-slate-500 opacity-50 group-hover:opacity-100 transition-opacity font-mono">001</div>
        <div className={cn("h-1 w-12 transition-colors duration-300", getLineClass(true))} />

        <div className="flex flex-col items-center mx-3 group-hover:-translate-y-1 transition-transform">
          <span className={cn("text-xs mb-1.5 transition-colors duration-300 font-bold", getLabelClass(!tags.HIGH_LIMIT))} style={{ fontFamily: 'Share Tech Mono, monospace' }}>HIGH_LIMIT (NC)</span>
          <div className="flex items-center h-10">
            <div className={cn("w-5 h-1 transition-colors duration-300", getLineClass(true))} />
            <div className={cn("w-1 h-8 transition-all duration-300", getLineClass(!tags.HIGH_LIMIT))} />
            <div className={cn("h-9 w-1.5 transform rotate-45 mx-0.5 transition-all duration-300 shadow-[0_0_5px_rgba(255,0,0,0.5)]", getLineClass(!tags.HIGH_LIMIT), !tags.HIGH_LIMIT ? "bg-red-500" : "")} />
            <div className={cn("w-1 h-8 transition-all duration-300", getLineClass(!tags.HIGH_LIMIT))} />
            <div className={cn("w-5 h-1 transition-colors duration-300", getLineClass(!tags.HIGH_LIMIT))} />
          </div>
        </div>

        <div className={cn("h-1 flex-1 transition-colors duration-300", getLineClass(!tags.HIGH_LIMIT))} />

        <div className="flex flex-col items-center mx-3 group-hover:-translate-y-1 transition-transform">
          <span className={cn("text-xs mb-1.5 transition-colors duration-300 font-bold", getLabelClass(tags.PUMP_ENABLE))} style={{ fontFamily: 'Share Tech Mono, monospace' }}>( ) PUMP_ENABLE</span>
          <div className="flex items-center h-10">
            <div className={cn("w-3 h-1", getLineClass(!tags.HIGH_LIMIT))} />
            <div className={cn("w-3 h-8 rounded-l-full border-l-4 border-y-4 border-r-0 transition-all duration-300", tags.PUMP_ENABLE ? "border-emerald-400 shadow-[-2px_0_8px_rgba(52,211,153,0.8)]" : "border-slate-600/40")} />
            <div className="w-4" />
            <div className={cn("w-3 h-8 rounded-r-full border-r-4 border-y-4 border-l-0 transition-all duration-300", tags.PUMP_ENABLE ? "border-emerald-400 shadow-[2px_0_8px_rgba(52,211,153,0.8)]" : "border-slate-600/40")} />
            <div className={cn("w-3 h-1", getLineClass(tags.PUMP_ENABLE))} />
          </div>
        </div>

        <div className={cn("h-1 w-12 transition-colors duration-300", getLineClass(tags.PUMP_ENABLE))} />
        <div className="w-4 h-full border-r-4 border-cyan-500/20 absolute right-0 top-0 bottom-0"></div>
      </div>

      {/* Rung 2: ALARM_HIGH */}
      <div className="flex items-center group relative cursor-pointer" title="Triggers HIGH ALARM if Level >= 95">
        <div className="absolute -left-8 text-xs text-slate-500 opacity-50 group-hover:opacity-100 transition-opacity font-mono">002</div>
        <div className={cn("h-1 w-12", getLineClass(true))} />

        <div className="flex flex-col items-center mx-3 group-hover:-translate-y-1 transition-transform">
          <span className={cn("text-xs mb-1.5 transition-colors duration-300 font-bold", getLabelClass(tags.ALARM_HIGH))} style={{ fontFamily: 'Share Tech Mono, monospace' }}>LEVEL &gt;= 95 (NO)</span>
          <div className="flex items-center h-10">
            <div className={cn("w-5 h-1", getLineClass(true))} />
            <div className={cn("w-1 h-8 transition-all duration-300", getLineClass(tags.ALARM_HIGH))} />
            <div className="w-4" />
            <div className={cn("w-1 h-8 transition-all duration-300", getLineClass(tags.ALARM_HIGH))} />
            <div className={cn("w-5 h-1 transition-colors duration-300", getLineClass(tags.ALARM_HIGH))} />
          </div>
        </div>

        <div className={cn("h-1 flex-1 transition-colors duration-300", getLineClass(tags.ALARM_HIGH))} />

        <div className="flex flex-col items-center mx-3 group-hover:-translate-y-1 transition-transform">
          <span className={cn("text-xs mb-1.5 transition-colors duration-300 font-bold", getLabelClass(tags.ALARM_HIGH))} style={{ fontFamily: 'Share Tech Mono, monospace' }}>( ) ALARM_HIGH</span>
          <div className="flex items-center h-10">
            <div className={cn("w-3 h-1", getLineClass(tags.ALARM_HIGH))} />
            <div className={cn("w-3 h-8 rounded-l-full border-l-4 border-y-4 border-r-0 transition-all duration-300", tags.ALARM_HIGH ? "border-red-500 shadow-[-2px_0_8px_rgba(239,68,68,0.8)]" : "border-slate-600/40")} />
            <div className="w-4" />
            <div className={cn("w-3 h-8 rounded-r-full border-r-4 border-y-4 border-l-0 transition-all duration-300", tags.ALARM_HIGH ? "border-red-500 shadow-[2px_0_8px_rgba(239,68,68,0.8)]" : "border-slate-600/40")} />
            <div className={cn("w-3 h-1", getLineClass(tags.ALARM_HIGH))} />
          </div>
        </div>

        <div className={cn("h-1 w-12 transition-colors duration-300", getLineClass(tags.ALARM_HIGH))} />
      </div>

      {/* Rung 3: ALARM_LOW */}
      <div className="flex items-center group relative cursor-pointer" title="Triggers LOW ALARM if Level <= 5">
        <div className="absolute -left-8 text-xs text-slate-500 opacity-50 group-hover:opacity-100 transition-opacity font-mono">003</div>
        <div className={cn("h-1 w-12", getLineClass(true))} />

        <div className="flex flex-col items-center mx-3 group-hover:-translate-y-1 transition-transform">
          <span className={cn("text-xs mb-1.5 transition-colors duration-300 font-bold", getLabelClass(tags.ALARM_LOW))} style={{ fontFamily: 'Share Tech Mono, monospace' }}>LEVEL &lt;= 5 (NO)</span>
          <div className="flex items-center h-10">
            <div className={cn("w-5 h-1", getLineClass(true))} />
            <div className={cn("w-1 h-8 transition-all duration-300", getLineClass(tags.ALARM_LOW))} />
            <div className="w-4" />
            <div className={cn("w-1 h-8 transition-all duration-300", getLineClass(tags.ALARM_LOW))} />
            <div className={cn("w-5 h-1 transition-colors duration-300", getLineClass(tags.ALARM_LOW))} />
          </div>
        </div>

        <div className={cn("h-1 flex-1 transition-colors duration-300", getLineClass(tags.ALARM_LOW))} />

        <div className="flex flex-col items-center mx-3 group-hover:-translate-y-1 transition-transform">
          <span className={cn("text-xs mb-1.5 transition-colors duration-300 font-bold", getLabelClass(tags.ALARM_LOW))} style={{ fontFamily: 'Share Tech Mono, monospace' }}>( ) ALARM_LOW</span>
          <div className="flex items-center h-10">
            <div className={cn("w-3 h-1", getLineClass(tags.ALARM_LOW))} />
            <div className={cn("w-3 h-8 rounded-l-full border-l-4 border-y-4 border-r-0 transition-all duration-300", tags.ALARM_LOW ? "border-amber-400 shadow-[-2px_0_8px_rgba(251,191,36,0.8)]" : "border-slate-600/40")} />
            <div className="w-4" />
            <div className={cn("w-3 h-8 rounded-r-full border-r-4 border-y-4 border-l-0 transition-all duration-300", tags.ALARM_LOW ? "border-amber-400 shadow-[2px_0_8px_rgba(251,191,36,0.8)]" : "border-slate-600/40")} />
            <div className={cn("w-3 h-1", getLineClass(tags.ALARM_LOW))} />
          </div>
        </div>

        <div className={cn("h-1 w-12 transition-colors duration-300", getLineClass(tags.ALARM_LOW))} />
      </div>

    </div>
  );

  const expandedModal = isExpanded ? createPortal(
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center p-0 sm:p-4 md:p-8 bg-slate-950/90 sm:bg-slate-950/80 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) setIsExpanded(false); }}
    >
      <div className="relative w-full h-full sm:max-w-[95vw] md:max-w-[90vw] xl:max-w-[1600px] sm:max-h-[95vh] md:max-h-[90vh] bg-slate-900/95 sm:border-2 border-cyan-500/50 sm:rounded-2xl shadow-[0_0_50px_rgba(6,182,212,0.15)] flex flex-col overflow-hidden">
        
        {/* Modal Header - Responsive */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 sm:p-4 border-b border-cyan-500/30 bg-slate-800/50 shrink-0 gap-3 sm:gap-0">
          {/* Title Row */}
          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-between sm:justify-start">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-1.5 sm:p-2 bg-cyan-500/20 rounded-lg shrink-0">
                <Activity size={18} className="text-cyan-400 sm:w-5 sm:h-5" />
              </div>
              <div>
                <h2 className="text-sm sm:text-lg md:text-xl font-bold font-manrope text-slate-100 leading-tight">Ladder Logic Monitor</h2>
                <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-mono text-emerald-400">
                  <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  ONLINE
                </div>
              </div>
            </div>
            {/* Close button - visible on mobile in title row */}
            <button 
              onClick={() => setIsExpanded(false)}
              className="sm:hidden p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg border border-red-500/20 transition-colors active:scale-95"
            >
              <X size={20} />
            </button>
          </div>
          
          {/* Controls Row */}
          <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto justify-between sm:justify-end">
            {/* Zoom Controls */}
            <div className="flex items-center gap-0.5 sm:gap-1 bg-slate-950/50 rounded-xl p-1 border border-slate-700">
              <button onClick={handleZoomOut} className="p-2.5 sm:p-2 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-sky-400 active:scale-90 transition-all" title="Zoom Out">
                <ZoomOut size={20} className="sm:w-[18px] sm:h-[18px]" />
              </button>
              <span className="text-xs font-mono text-slate-400 w-12 text-center tabular-nums">{Math.round(zoomLevel * 100)}%</span>
              <button onClick={handleZoomIn} className="p-2.5 sm:p-2 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-sky-400 active:scale-90 transition-all" title="Zoom In">
                <ZoomIn size={20} className="sm:w-[18px] sm:h-[18px]" />
              </button>
              <div className="w-px h-6 bg-slate-700 mx-0.5" />
              <button onClick={handleResetZoom} className="p-2.5 sm:p-2 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-sky-400 active:scale-90 transition-all" title="Reset Zoom">
                <RefreshCw size={18} className="sm:w-4 sm:h-4" />
              </button>
            </div>
            
            {/* Close button - desktop only */}
            <button 
              onClick={() => setIsExpanded(false)}
              className="hidden sm:flex p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-lg border border-red-500/20 transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Modal Content / Workspace */}
        <div className="flex-1 overflow-auto bg-slate-950/50 p-4 sm:p-6 md:p-8 overscroll-contain touch-pan-x touch-pan-y">
          <div className="inline-block min-w-full">
            {renderLadderLogic(zoomLevel, true)}
          </div>
        </div>
        
        {/* Modal Footer - Responsive */}
        <div className="border-t border-cyan-500/30 bg-slate-800/80 px-3 py-2 sm:px-4 flex flex-wrap justify-between items-center gap-1 text-[10px] sm:text-xs text-slate-400 font-mono shrink-0">
          <div className="flex gap-3 sm:gap-4">
            <span>Rungs: 3</span>
            <span>Active: {[!tags.HIGH_LIMIT && tags.PUMP_ENABLE, tags.ALARM_HIGH, tags.ALARM_LOW].filter(Boolean).length}</span>
          </div>
          <div>Cycle: 12ms</div>
        </div>
      </div>
    </div>,
    document.body
  ) : null;

  return (
    <>
      <div className="bg-slate-900/70 backdrop-blur-md rounded-2xl border border-slate-700/50 p-5 shadow-lg flex-1 flex flex-col min-h-0 relative group">
        <div className="flex items-center gap-2 mb-4 shrink-0">
          <GitMerge size={18} className="text-sky-400" />
          <h2 className="text-base font-semibold font-manrope text-slate-100">Ladder Məntiqi</h2>
          <span className="ml-auto text-xs text-slate-400 font-mono hidden sm:block">IEC 61131-3</span>
          
          <button 
            onClick={() => setIsExpanded(true)}
            className="ml-2 sm:ml-4 p-1.5 rounded-lg bg-slate-800/50 hover:bg-sky-500/20 text-slate-400 hover:text-sky-400 transition-colors"
            title="Expand Ladder Monitor"
          >
            <Maximize2 size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-x-auto overflow-y-hidden">
          {renderLadderLogic(0.8, false)}
        </div>
      </div>

      {/* PORTAL EXPANDED MODAL */}
      {expandedModal}
    </>
  );
}
