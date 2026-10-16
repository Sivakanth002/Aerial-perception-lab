'use client';

import React, { useState } from 'react';
import { BackendHealthResponse } from '../types/perception';

interface ModelsViewProps {
  backendHealth: BackendHealthResponse | null;
  onRefreshHealth: () => Promise<void>;
  onNavigateToWorkbench: () => void;
}

export function ModelsView({
  backendHealth,
  onRefreshHealth,
  onNavigateToWorkbench,
}: ModelsViewProps) {
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [pingLatency, setPingLatency] = useState<number | null>(null);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    const start = performance.now();
    try {
      await onRefreshHealth();
      const elapsed = Math.round(performance.now() - start);
      setPingLatency(elapsed);
    } catch {
      setPingLatency(null);
    } finally {
      setIsRefreshing(false);
    }
  };

  const isOnline = backendHealth !== null && backendHealth.model_loaded;

  return (
    <div className="p-space-md flex flex-col gap-space-md select-none max-w-7xl mx-auto w-full animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-sm border-b border-white/[0.08] pb-space-md">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[24px]">deployed_code</span>
            <h1 className="font-headline-lg text-headline-lg font-bold uppercase tracking-wider text-on-surface">
              MODEL RUNTIMES & COMPUTE TOPOLOGY
            </h1>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Real-time telemetry from FastAPI perception service, CUDA PyTorch runtime, and model weights.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-3.5 py-1.5 bg-surface-container hover:bg-surface-container-high rounded-DEFAULT font-label-sm text-label-sm uppercase font-semibold text-on-surface flex items-center gap-1.5 border border-white/[0.08] transition-colors disabled:opacity-50"
          >
            <span
              className={`material-symbols-outlined text-[16px] text-primary ${
                isRefreshing ? 'animate-spin' : ''
              }`}
            >
              refresh
            </span>
            <span>{isRefreshing ? 'Pinging /health...' : 'Refresh Status'}</span>
          </button>

          <button
            type="button"
            onClick={onNavigateToWorkbench}
            className="px-3.5 py-1.5 bg-primary text-on-primary hover:bg-primary-container rounded-DEFAULT font-label-sm text-label-sm uppercase font-bold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <span className="material-symbols-outlined text-[16px]">tune</span>
            <span>Open Workbench</span>
          </button>
        </div>
      </div>

      {/* Primary Status Banner */}
      <div
        className={`p-space-md rounded-DEFAULT border flex flex-col md:flex-row md:items-center justify-between gap-space-sm ${
          isOnline
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
            : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-4 h-4 rounded-full ${
              isOnline ? 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]' : 'bg-rose-500'
            }`}
          />
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-headline-sm text-headline-sm font-bold uppercase tracking-wider">
                {isOnline
                  ? 'FASTAPI BACKEND & YOLO11N ONLINE'
                  : backendHealth?.status === 'error'
                  ? 'BACKEND MODEL INITIALIZATION ERROR'
                  : 'BACKEND INFERENCE SERVICE OFFLINE / DEGRADED'}
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-black/30 border border-current uppercase">
                {backendHealth?.status || 'UNREACHABLE'}
              </span>
            </div>
            <span className="text-xs font-mono opacity-80 mt-0.5">
              {isOnline
                ? `Endpoint http://127.0.0.1:8000/health active • PyTorch v${backendHealth.pytorch_version || 'N/A'} • API v${backendHealth.api_version} • CUDA PyTorch hot`
                : backendHealth?.load_error
                ? `Model Checkpoint Error: ${backendHealth.load_error}`
                : 'Could not connect to FastAPI server at http://127.0.0.1:8000. Ensure run_server.py is running.'}
            </span>
          </div>
        </div>

        {pingLatency !== null && (
          <div className="flex items-center gap-1 font-mono text-xs bg-black/20 px-2.5 py-1 rounded border border-white/[0.08]">
            <span className="opacity-70">Health Ping Latency:</span>
            <span className="font-bold text-on-surface">{pingLatency} ms</span>
          </div>
        )}
      </div>

      {/* Offline Troubleshooting Guidance (if degraded) */}
      {!isOnline && (
        <div className="bg-surface-container-low border border-rose-500/20 p-space-md rounded-DEFAULT flex flex-col gap-2">
          <span className="font-label-sm text-label-sm font-bold uppercase text-rose-400 font-mono">
            Diagnostics & Guidance:
          </span>
          <div className="text-xs font-mono text-on-surface-variant flex flex-col gap-1">
            {backendHealth?.load_error ? (
              <div className="text-rose-300">
                Backend reported error: <code className="text-rose-200">{backendHealth.load_error}</code>
              </div>
            ) : null}
            <div>1. Verify Python virtual environment: <code className="text-primary">C:\Users\sivak\venvs\visdrone-yolo</code></div>
            <div>2. Start backend server: <code className="text-primary">&quot;C:\Users\sivak\venvs\visdrone-yolo\Scripts\python.exe&quot; backend\run_server.py</code></div>
            <div>3. Confirm port 8000 is open and listening for HTTP requests from localhost.</div>
          </div>
        </div>
      )}

      {/* Model Specifications & Compute Topology Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
        {/* Left Column: Model Checkpoint & Architecture */}
        <div className="bg-surface-container-low p-space-md rounded-DEFAULT border border-white/[0.04] flex flex-col gap-space-sm">
          <div className="flex items-center gap-2 border-b border-white/[0.04] pb-2">
            <span className="material-symbols-outlined text-[20px] text-primary">memory</span>
            <span className="font-label-md text-label-md font-bold uppercase text-on-surface">
              Model Checkpoint Specifications
            </span>
          </div>

          <div className="flex flex-col gap-3 font-mono text-xs">
            <div className="flex flex-col gap-0.5">
              <span className="text-outline uppercase text-[10px]">Model Architecture</span>
              <span className="text-on-surface font-semibold text-sm">
                {backendHealth?.model_architecture || 'Unavailable (Offline)'}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-outline uppercase text-[10px]">Checkpoint Filepath</span>
              <span
                className="text-primary break-all bg-surface-container px-2 py-1 rounded border border-white/[0.03]"
                title={backendHealth?.checkpoint_path || 'Unavailable'}
              >
                {backendHealth?.checkpoint_path || 'Unavailable (Offline)'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="bg-surface-container p-2 rounded border border-white/[0.03] flex flex-col">
                <span className="text-outline text-[10px] uppercase">Model State</span>
                <span className={backendHealth?.model_loaded ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                  {backendHealth?.model_loaded ? 'HOT & LOADED' : 'UNLOADED / OFFLINE'}
                </span>
              </div>
              <div className="bg-surface-container p-2 rounded border border-white/[0.03] flex flex-col">
                <span className="text-outline text-[10px] uppercase">Default Inference Size</span>
                <span className="text-on-surface font-bold">
                  {backendHealth?.model_loaded && backendHealth?.input_resolution
                    ? `${backendHealth.input_resolution}×${backendHealth.input_resolution} (Default Baseline)`
                    : 'Unavailable'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Compute Device & CUDA Acceleration */}
        <div className="bg-surface-container-low p-space-md rounded-DEFAULT border border-white/[0.04] flex flex-col gap-space-sm">
          <div className="flex items-center gap-2 border-b border-white/[0.04] pb-2">
            <span className="material-symbols-outlined text-[20px] text-secondary">developer_board</span>
            <span className="font-label-md text-label-md font-bold uppercase text-on-surface">
              Compute Device & Acceleration
            </span>
          </div>

          <div className="flex flex-col gap-3 font-mono text-xs">
            <div className="flex flex-col gap-0.5">
              <span className="text-outline uppercase text-[10px]">Active Compute Device</span>
              <span className="text-secondary font-bold text-sm">
                {backendHealth?.device || 'Unavailable (Offline)'}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-outline uppercase text-[10px]">GPU Hardware Identification</span>
              <span className="text-on-surface font-semibold bg-surface-container px-2 py-1 rounded border border-white/[0.03]">
                {backendHealth?.device_name || 'Unavailable (Offline)'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="bg-surface-container p-2 rounded border border-white/[0.03] flex flex-col">
                <span className="text-outline text-[10px] uppercase" title="CUDA version used to build PyTorch (torch.version.cuda), not NVIDIA driver version">
                  PyTorch CUDA Build
                </span>
                <span className={backendHealth?.cuda_available ? 'text-primary font-bold' : 'text-outline font-bold'}>
                  {backendHealth?.cuda_available
                    ? backendHealth.cuda_version
                      ? `CUDA ${backendHealth.cuda_version} (PyTorch Build)`
                      : 'ACTIVE (CUDA)'
                    : backendHealth
                    ? 'DISABLED (CPU)'
                    : 'Unavailable'}
                </span>
              </div>
              <div className="bg-surface-container p-2 rounded border border-white/[0.03] flex flex-col">
                <span className="text-outline text-[10px] uppercase">Precision Profile</span>
                <span className="text-on-surface font-bold">
                  {backendHealth?.precision
                    ? `${backendHealth.precision} (PyTorch)`
                    : backendHealth
                    ? 'Unavailable'
                    : 'Unavailable'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Supported Classes Matrix */}
      <div className="bg-surface-container-low p-space-md rounded-DEFAULT border border-white/[0.04] flex flex-col gap-space-sm">
        <div className="flex items-center justify-between border-b border-white/[0.04] pb-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px] text-primary">category</span>
            <span className="font-label-md text-label-md font-bold uppercase text-on-surface">
              Supported Detection Classes ({backendHealth?.classes ? Object.keys(backendHealth.classes).length : 'Unavailable'})
            </span>
          </div>
          <span className="font-mono text-xs text-outline">
            {backendHealth?.classes ? 'Derived from live backend checkpoint metadata' : 'Awaiting live backend connection'}
          </span>
        </div>

        {!backendHealth?.classes || Object.keys(backendHealth.classes).length === 0 ? (
          <div className="p-4 text-center text-outline font-mono text-xs bg-surface-container rounded">
            Class taxonomy unavailable while backend is offline or uninitialized.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 pt-1 font-mono text-xs">
            {Object.entries(backendHealth.classes).map(([id, name]) => {
              const isVehicle = ['car', 'van', 'truck', 'bus'].includes(name.toLowerCase());
              const isMicro = ['bicycle', 'motor', 'tricycle', 'awning-tricycle'].includes(name.toLowerCase());
              const color = isVehicle ? 'text-primary' : isMicro ? 'text-secondary' : 'text-tertiary-fixed-dim';

              return (
                <div
                  key={id}
                  className="bg-surface-container p-2.5 rounded-DEFAULT border border-white/[0.03] flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-outline text-[10px]">ID: {id}</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-primary/60" />
                  </div>
                  <span className={`font-bold uppercase text-sm mt-1 ${color}`}>{name}</span>
                  <span className="text-outline text-[9px] mt-0.5">
                    {isVehicle ? 'Vehicle' : isMicro ? 'Micro-mobility' : 'Pedestrian'}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
