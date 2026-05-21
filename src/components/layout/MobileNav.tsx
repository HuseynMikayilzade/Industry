import React from 'react';
import { LayoutDashboard, Sliders, Cpu, AlertTriangle } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useStore } from '../../store/useStore';

interface MobileNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function MobileNav({ activeTab, setActiveTab }: MobileNavProps) {
  const { tags } = useStore();
  const hasAlarms = tags.ALARM_HIGH || tags.ALARM_LOW;

  const tabs = [
    { id: 'overview', label: 'Baxış', icon: LayoutDashboard },
    { id: 'control', label: 'İdarə', icon: Sliders },
    { id: 'logic', label: 'PLC', icon: Cpu },
    { id: 'system', label: 'Sistem', icon: AlertTriangle, alert: hasAlarms }
  ];

  return (
    <div className="xl:hidden fixed bottom-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-xl border-t border-slate-700/50 pb-safe">
      <div className="flex items-center justify-around px-2 py-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="relative flex flex-col items-center justify-center w-16 gap-1"
            >
              <div className={cn(
                "p-2 rounded-xl transition-all duration-300 relative",
                isActive 
                  ? "bg-cyan-500/20 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]" 
                  : "text-slate-400 hover:text-slate-200"
              )}>
                <Icon size={24} />
                {tab.alert && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-slate-900 animate-pulse" />
                )}
              </div>
              <span className={cn(
                "text-[10px] font-semibold transition-colors duration-300",
                isActive ? "text-cyan-400" : "text-slate-500"
              )}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
