'use client';

import React from 'react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  backendHealth?: import('../types/perception').BackendHealthResponse | null;
}

export function Sidebar({ activeTab, onTabChange, backendHealth }: SidebarProps) {
  const isOnline = backendHealth !== null && backendHealth !== undefined && backendHealth.model_loaded;
  const navItems = [
    { id: 'workbench', label: 'Workbench', icon: 'tune' },
    { id: 'experiments', label: 'Experiments', icon: 'science' },
    { id: 'dataset', label: 'Dataset', icon: 'folder_data' },
    { id: 'models', label: 'Models', icon: 'deployed_code' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
  ];

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-[240px] bg-surface-container-lowest/90 backdrop-blur-xl border-r border-white/[0.08] z-50 flex flex-col justify-between select-none">
      <div className="flex flex-col">
        {/* System Console Header */}
        <div className="h-14 px-space-md border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-space-sm">
            <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-primary animate-pulse shadow-[0_0_8px_rgba(163,230,53,0.8)]' : 'bg-rose-500'}`} />
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-medium">
              SYSTEM CONSOLE
            </span>
          </div>
          <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono uppercase tracking-tight ${isOnline ? 'bg-primary/10 text-primary border border-primary/30' : 'bg-rose-500/10 text-rose-300 border border-rose-500/30'}`}>
            {isOnline ? 'LIVE' : 'OFFLINE'}
          </span>
        </div>

        {/* Navigation Items */}
        <nav className="flex flex-col py-space-sm px-space-xs gap-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`group flex items-center gap-space-sm px-space-sm py-2 rounded-DEFAULT transition-all uppercase tracking-wider text-left font-label-md text-label-md ${
                  isActive
                    ? 'bg-surface-container-high text-primary border-l-2 border-primary font-medium'
                    : 'text-on-surface-variant hover:bg-surface-container-high/60 hover:text-on-surface'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[18px] transition-colors ${
                    isActive ? 'text-primary' : 'group-hover:text-primary'
                  }`}
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Engine & UI Display Refresh Rate Footer */}
      <div className="p-space-md border-t border-white/[0.08] bg-surface-container-lowest/60 flex flex-col gap-space-xs">
        <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
          <span className="uppercase tracking-wider">ENGINE</span>
          <span className="text-primary font-semibold font-mono">
            {backendHealth?.model_architecture || 'YOLO11n-LAB'}
          </span>
        </div>
        <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
          <span className="uppercase tracking-wider">BACKEND</span>
          <div className="flex items-center gap-1.5">
            <span className={`inline-block w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-primary' : 'bg-rose-500'}`} />
            <span className={`font-mono text-[10px] ${isOnline ? 'text-primary font-semibold' : 'text-rose-400'}`}>
              {isOnline ? 'FASTAPI (ONLINE)' : 'OFFLINE'}
            </span>
          </div>
        </div>
        <div className="mt-space-xs pt-space-xs border-t border-white/[0.04] flex items-center justify-between font-label-sm text-label-sm text-outline">
          <span className="tracking-tight font-mono text-[11px]" title="Browser DOM render & animation tick frequency">UI REFRESH</span>
          <span className="text-on-surface font-mono">60 Hz</span>
        </div>
      </div>
    </aside>
  );
}
