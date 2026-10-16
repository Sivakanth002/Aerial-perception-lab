import React from 'react';
import { BackendHealthResponse } from '../types/perception';

interface HeaderProps {
  backendHealth?: BackendHealthResponse | null;
  isRealInference?: boolean;
  realLatencyMs?: number | null;
}

export function Header({
  backendHealth,
  isRealInference,
  realLatencyMs,
}: HeaderProps) {
  const isBackendOnline = backendHealth?.status === 'online';
  const modelName = isBackendOnline
    ? `${backendHealth.model_architecture} (Active)`
    : 'Ultralytics YOLO11n (Simulated)';

  const deviceLabel = isBackendOnline
    ? `${backendHealth.device_name} / ${backendHealth.device.toUpperCase()}`
    : 'Local Host / Backend Offline';

  return (
    <header className="fixed top-0 left-[240px] right-0 h-14 bg-surface-container-lowest/90 backdrop-blur-xl border-b border-white/[0.08] z-40 flex items-center justify-between px-space-md select-none">
      {/* Brand & Mission Designation */}
      <div className="flex items-center gap-space-md shrink-0">
        <div className="flex items-center gap-space-sm shrink-0">
          <div className="h-8 w-8 rounded-full bg-primary/10 border border-primary/40 flex items-center justify-center text-primary shadow-[0_0_12px_rgba(163,230,53,0.3)]">
            <span className="material-symbols-outlined text-[18px]">radar</span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline-sm text-headline-sm uppercase tracking-tight text-on-surface font-bold leading-none">
              AERIAL PERCEPTION LAB
            </span>
            <span className="font-label-sm text-label-sm tracking-widest text-outline uppercase mt-0.5">
              COMPUTER VISION RESEARCH STATION
            </span>
          </div>
        </div>

        {/* Dynamic Mode Indicator: Demo vs Real Inference Output */}
        {isRealInference ? (
          <div className="hidden lg:flex items-center gap-1.5 px-2 py-0.5 bg-primary/15 border border-primary/40 rounded-DEFAULT text-primary">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="font-label-sm text-[10px] tracking-wider uppercase font-semibold font-mono">
              REAL INFERENCE OUTPUT
            </span>
          </div>
        ) : (
          <div className="hidden lg:flex items-center gap-1.5 px-2 py-0.5 bg-amber-500/10 border border-amber-500/30 rounded-DEFAULT text-amber-300">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span className="font-label-sm text-[10px] tracking-wider uppercase font-semibold font-mono">
              DEMO MODE {isBackendOnline ? '(MODEL READY)' : '(SYNTHETIC)'}
            </span>
          </div>
        )}
      </div>

      {/* Genuine Model & Device Telemetry Cards */}
      <div className="hidden 2xl:flex items-center gap-space-xs font-label-sm text-label-sm overflow-hidden">
        <div className="flex items-center px-2 py-1 bg-surface-container-high/60 border border-white/[0.06] rounded-DEFAULT text-on-surface-variant">
          <span className="text-outline mr-1.5 font-mono">MODEL:</span>
          <span className="text-on-surface font-medium truncate max-w-[220px]" title={modelName}>
            {modelName}
          </span>
        </div>

        <div className="flex items-center px-2 py-1 bg-surface-container-high/60 border border-white/[0.06] rounded-DEFAULT text-on-surface-variant">
          <span className="text-outline mr-1.5 font-mono">DEVICE:</span>
          <span className="text-on-surface font-medium truncate max-w-[260px]" title={deviceLabel}>
            {deviceLabel}
          </span>
          <span
            className={`inline-flex items-center gap-1 ml-2 font-mono ${
              isBackendOnline ? 'text-primary' : 'text-amber-400'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isBackendOnline ? 'bg-primary animate-pulse' : 'bg-amber-400'
              }`}
            />
            {isBackendOnline
              ? realLatencyMs !== null && realLatencyMs !== undefined
                ? `${realLatencyMs}ms stage sum`
                : 'ONLINE'
              : 'OFFLINE'}
          </span>
        </div>

        <div className="flex items-center px-2 py-1 bg-secondary-container/10 border border-secondary/30 rounded-DEFAULT text-secondary">
          <span className="mr-1 opacity-70 font-mono">EXP:</span>
          <span className="font-semibold text-secondary-fixed font-mono">
            {isRealInference ? '#LIVE-SURVEY-EVAL' : '#EXP-0842-URBAN-CANOPY'}
          </span>
        </div>
      </div>

      {/* User & Station Operator Profile */}
      <div className="flex items-center gap-space-md shrink-0">
        <div className="flex items-center gap-space-sm pl-space-sm border-l border-white/[0.08]">
          <div className="flex flex-col text-right hidden sm:flex">
            <span className="font-body-sm text-body-sm text-on-surface font-semibold leading-none font-mono">
              LOCAL OPERATOR
            </span>
            <span className="font-label-sm text-[10px] text-outline mt-0.5 leading-none font-mono tracking-wider uppercase">
              STATION AUTH &bull; ACTIVE
            </span>
          </div>
          <div className="w-8 h-8 rounded-full bg-surface-container-high border border-white/[0.12] flex items-center justify-center text-on-surface-variant">
            <span className="material-symbols-outlined text-[18px]">person</span>
          </div>
        </div>
      </div>
    </header>
  );
}
