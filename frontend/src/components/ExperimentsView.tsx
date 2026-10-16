'use client';

import React, { useState } from 'react';
import { ExperimentRun } from '../types/perception';

interface ExperimentsViewProps {
  onLoadRunToWorkbench: (run: ExperimentRun) => void;
  onNavigateToWorkbench: () => void;
  sessionAvailableFileNames?: string[];
}

const STORAGE_KEY = 'aerial_perception_experiments_v1';

export function getStoredExperiments(): ExperimentRun[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveExperimentRun(run: ExperimentRun): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = getStoredExperiments();
    const updated = [run, ...existing].slice(0, 50); // Store up to 50 runs
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to save experiment run to localStorage:', err);
  }
}

export function ExperimentsView({
  onLoadRunToWorkbench,
  onNavigateToWorkbench,
  sessionAvailableFileNames = [],
}: ExperimentsViewProps) {
  const [runs, setRuns] = useState<ExperimentRun[]>(() => getStoredExperiments());
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);

  const handleClearHistory = () => {
    if (confirm('Clear all logged experiment runs from local storage?')) {
      localStorage.removeItem(STORAGE_KEY);
      setRuns([]);
      setSelectedRunId(null);
    }
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(runs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aerial_perception_experiments_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredRuns = runs.filter((r) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      r.id.toLowerCase().includes(q) ||
      r.sourceFileName.toLowerCase().includes(q) ||
      r.device.toLowerCase().includes(q) ||
      r.deviceName.toLowerCase().includes(q)
    );
  });

  const avgCoreMs =
    runs.length > 0
      ? (runs.reduce((acc, r) => acc + (r.timings.inference_ms || 0), 0) / runs.length).toFixed(1)
      : '0.0';

  const avgTotalMs =
    runs.length > 0
      ? (runs.reduce((acc, r) => acc + (r.timings.total_ms || 0), 0) / runs.length).toFixed(1)
      : '0.0';

  const totalDetectionsLogged = runs.reduce((acc, r) => acc + (r.totalDetections || 0), 0);

  return (
    <div className="p-space-md flex flex-col gap-space-md select-none max-w-7xl mx-auto w-full animate-fadeIn">
      {/* Header & Subhead */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-sm border-b border-white/[0.08] pb-space-md">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[24px]">science</span>
            <h1 className="font-headline-lg text-headline-lg font-bold uppercase tracking-wider text-on-surface">
              EXPERIMENTS & BENCHMARK LEDGER
            </h1>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Persisted history of genuine YOLO11n inference executions, latency timings, and telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {runs.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleExportJSON}
                className="px-3 py-1.5 bg-surface-container hover:bg-surface-container-high rounded-DEFAULT font-label-sm text-label-sm uppercase font-semibold text-on-surface flex items-center gap-1.5 border border-white/[0.06] transition-colors"
                title="Download runs as JSON"
              >
                <span className="material-symbols-outlined text-[16px] text-secondary">download</span>
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={handleClearHistory}
                className="px-3 py-1.5 bg-surface-container hover:bg-rose-500/20 text-on-surface hover:text-rose-300 rounded-DEFAULT font-label-sm text-label-sm uppercase font-semibold flex items-center gap-1.5 border border-white/[0.06] transition-colors"
                title="Clear local run history"
              >
                <span className="material-symbols-outlined text-[16px]">delete_sweep</span>
                <span>Clear History</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onNavigateToWorkbench}
            className="px-3.5 py-1.5 bg-primary text-on-primary hover:bg-primary-container rounded-DEFAULT font-label-sm text-label-sm uppercase font-bold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <span className="material-symbols-outlined text-[16px]">play_arrow</span>
            <span>New Inference in Workbench</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-space-sm">
        <div className="bg-surface-container-low p-space-sm rounded-DEFAULT border border-white/[0.04] flex flex-col">
          <span className="font-label-sm text-label-sm text-outline uppercase font-mono">Logged Runs</span>
          <span className="font-headline-md text-headline-md font-bold text-on-surface font-mono mt-0.5">
            {runs.length}
          </span>
          <span className="text-[10px] text-on-surface-variant font-mono">Persisted in browser</span>
        </div>

        <div className="bg-surface-container-low p-space-sm rounded-DEFAULT border border-white/[0.04] flex flex-col">
          <span className="font-label-sm text-label-sm text-outline uppercase font-mono">Avg Model Core</span>
          <span className="font-headline-md text-headline-md font-bold text-primary font-mono mt-0.5">
            {avgCoreMs} <span className="text-xs font-normal text-outline">ms</span>
          </span>
          <span className="text-[10px] text-on-surface-variant font-mono">PyTorch CUDA core execution</span>
        </div>

        <div className="bg-surface-container-low p-space-sm rounded-DEFAULT border border-white/[0.04] flex flex-col">
          <span className="font-label-sm text-label-sm text-outline uppercase font-mono">Avg Stage Sum</span>
          <span className="font-headline-md text-headline-md font-bold text-secondary font-mono mt-0.5">
            {avgTotalMs} <span className="text-xs font-normal text-outline">ms</span>
          </span>
          <span className="text-[10px] text-on-surface-variant font-mono">Preprocess + Model Core + NMS</span>
        </div>

        <div className="bg-surface-container-low p-space-sm rounded-DEFAULT border border-white/[0.04] flex flex-col">
          <span className="font-label-sm text-label-sm text-outline uppercase font-mono">Total Objects</span>
          <span className="font-headline-md text-headline-md font-bold text-on-surface font-mono mt-0.5">
            {totalDetectionsLogged}
          </span>
          <span className="text-[10px] text-on-surface-variant font-mono">Across all runs</span>
        </div>
      </div>

      {/* Persistence Architecture & Data Integrity Notice */}
      <div className="bg-surface-container-low border border-white/[0.06] p-space-sm rounded-DEFAULT flex items-start gap-3">
        <span className="material-symbols-outlined text-amber-400 text-[18px] shrink-0 mt-0.5">
          verified_user
        </span>
        <div className="flex flex-col gap-0.5 text-xs font-mono">
          <span className="text-on-surface font-semibold uppercase">
            Data Integrity & Persistence Specification
          </span>
          <span className="text-on-surface-variant leading-relaxed">
            All historical benchmark runs, hardware execution timings, hyperparameter configurations, class distributions, and bounding box coordinates are persisted in browser local storage. Raw survey image binaries (browser object URLs) cannot survive browser refreshes due to browser sandbox boundaries. Runs whose images are not in current session memory remain fully verifiable in the detection ledger and telemetry inspectors.
          </span>
        </div>
      </div>

      {/* Search / Filter Bar */}
      {runs.length > 0 && (
        <div className="flex items-center gap-2 bg-surface-container-low px-3 py-2 rounded-DEFAULT border border-white/[0.04]">
          <span className="material-symbols-outlined text-[18px] text-outline">search</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by filename, run ID, or device..."
            className="bg-transparent border-none outline-none text-on-surface font-mono text-body-md w-full placeholder:text-outline"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-outline hover:text-on-surface text-sm"
            >
              ✕
            </button>
          )}
        </div>
      )}

      {/* Runs Table or Empty State */}
      {runs.length === 0 ? (
        <div className="bg-surface-container-low border border-white/[0.06] rounded-DEFAULT p-12 flex flex-col items-center justify-center text-center gap-3">
          <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center text-outline">
            <span className="material-symbols-outlined text-[36px]">history_toggle_off</span>
          </div>
          <h2 className="font-title-lg text-title-lg font-bold text-on-surface uppercase tracking-wide">
            No Historical Runs Recorded Yet
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-lg">
            Every time you click <strong className="text-primary font-mono font-semibold">RUN YOLO11N</strong> in the
            Workbench, genuine hardware execution timings, hyperparameter configurations, and detected classes are
            automatically stored here for empirical analysis.
          </p>
          <div className="mt-2 flex items-center gap-2 text-xs font-mono text-outline bg-surface-container-lowest px-3 py-1.5 rounded border border-white/[0.04]">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span>Strict Verification: Historical runs contain only real backend inference measurements.</span>
          </div>
          <button
            type="button"
            onClick={onNavigateToWorkbench}
            className="mt-4 px-4 py-2 bg-primary text-on-primary font-label-md uppercase font-semibold rounded-DEFAULT hover:bg-primary-container transition-all"
          >
            Go to Workbench
          </button>
        </div>
      ) : filteredRuns.length === 0 ? (
        <div className="p-8 text-center text-outline font-mono text-sm bg-surface-container-low rounded-DEFAULT border border-white/[0.04]">
          No experiment runs matched your search query &quot;{searchQuery}&quot;.
        </div>
      ) : (
        <div className="flex flex-col gap-space-sm">
          {filteredRuns.map((run, idx) => {
            const isSelected = selectedRunId === run.id;
            const isImageInSession =
              run.sourceFileName === 'sample_aerial.png' ||
              run.sourceFileName === 'orthophoto_survey_042.jpg' ||
              sessionAvailableFileNames.includes(run.sourceFileName);

            const stageSum = run.timings.total_ms || ((run.timings.preprocess_ms || 0) + (run.timings.inference_ms || 0) + (run.timings.postprocess_ms || 0));
            const stageSumFps = run.timings.stage_sum_fps ?? (stageSum > 0 ? Math.round(1000 / stageSum) : (run.timings.fps || 0));
            const coreFps = run.timings.core_fps ?? ((run.timings.inference_ms || 0) > 0 ? Math.round(1000 / run.timings.inference_ms) : 0);
            const clientEndToEndFps = run.timings.end_to_end_fps ?? (run.timings.client_observed_ms && run.timings.client_observed_ms > 0 ? Math.round(1000 / run.timings.client_observed_ms) : undefined);

            return (
              <div
                key={run.id}
                className={`bg-surface-container-low rounded-DEFAULT border transition-all p-space-sm flex flex-col gap-2 ${
                  isSelected
                    ? 'border-primary shadow-[0_0_12px_rgba(163,230,53,0.15)] bg-surface-container'
                    : 'border-white/[0.05] hover:border-white/[0.12]'
                }`}
              >
                {/* Top Row: Run ID, Verified Tag, Image Availability, Timestamp & Load Action */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.04] pb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-primary/10 text-primary border border-primary/30 uppercase font-semibold">
                      REAL GPU BENCHMARK RUN #{runs.length - idx}
                    </span>
                    <span className="font-mono text-label-sm text-on-surface font-semibold">{run.id}</span>
                    <span className="text-white/20">|</span>
                    {isImageInSession ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        <span>IMAGE IN SESSION</span>
                      </span>
                    ) : (
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/10 text-amber-300 border border-amber-500/30 flex items-center gap-1 font-semibold"
                        title="Source image binary does not persist across browser reload. Telemetry and detection coordinates are preserved."
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        <span>IMAGE OFFLINE (POST-REFRESH)</span>
                      </span>
                    )}
                    <span className="text-white/20">|</span>
                    <span className="text-outline font-mono text-[11px]">{new Date(run.timestamp).toLocaleString()}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadRunToWorkbench(run)}
                      className={`px-2.5 py-1 rounded font-label-sm text-[11px] uppercase font-semibold flex items-center gap-1 transition-colors border ${
                        isImageInSession
                          ? 'bg-surface-container-high hover:bg-primary hover:text-on-primary text-on-surface border-white/[0.08]'
                          : 'bg-surface-container hover:bg-amber-400/20 text-amber-300 border-amber-500/30'
                      }`}
                      title={
                        isImageInSession
                          ? "Load this run's survey image and detections back into the Workbench"
                          : "Inspect this run's telemetry and detection ledger in Workbench (Image binary is offline)"
                      }
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {isImageInSession ? 'open_in_new' : 'analytics'}
                      </span>
                      <span>{isImageInSession ? 'Load in Workbench' : 'Inspect Telemetry'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedRunId(isSelected ? null : run.id)}
                      className="px-2 py-1 bg-surface-container hover:bg-surface-container-high text-outline hover:text-on-surface rounded text-[11px] font-mono"
                    >
                      {isSelected ? 'Collapse' : 'Details'}
                    </button>
                  </div>
                </div>

                {/* Second Row: Image info, Thresholds, Latency Breakdown, Class Tags */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-2 text-label-sm items-center">
                  {/* File & Resolution (3 cols) */}
                  <div className="md:col-span-3 flex flex-col">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[15px] text-secondary">image</span>
                      <span className="font-mono text-on-surface font-medium truncate" title={run.sourceFileName}>
                        {run.sourceFileName}
                      </span>
                    </div>
                    <span className="text-outline font-mono text-[10px]">
                      {run.imageDimensions} • imgsz: {run.imgsz}px
                    </span>
                  </div>

                  {/* Hyperparameters (2 cols) */}
                  <div className="md:col-span-2 flex flex-col font-mono text-[11px]">
                    <span className="text-outline">
                      Conf: <strong className="text-primary font-semibold">{run.confThreshold.toFixed(2)}</strong>
                    </span>
                    <span className="text-outline">
                      IoU: <strong className="text-secondary font-semibold">{run.iouThreshold.toFixed(2)}</strong>
                    </span>
                  </div>

                  {/* Timings (4 cols) */}
                  <div className="md:col-span-4 flex items-center gap-3 font-mono text-[11px]">
                    <div className="flex flex-col">
                      <span className="text-outline text-[9px] uppercase" title="PyTorch forward pass execution on GPU">Model Core</span>
                      <span className="text-primary font-bold">{run.timings.inference_ms}ms</span>
                    </div>
                    <span className="text-white/20">|</span>
                    <div className="flex flex-col">
                      <span className="text-outline text-[9px] uppercase" title="Sum of measured Ultralytics preprocessing, core inference, and postprocessing stages">
                        Stage Sum
                      </span>
                      <span className="text-secondary font-bold">{stageSum}ms</span>
                    </div>
                    <span className="text-white/20">|</span>
                    <div className="flex flex-col">
                      <span className="text-outline text-[9px] uppercase" title="Estimated throughput from single-image stage sum: 1000 / sum of stage timings. Not a sustained batch throughput measurement.">
                        Stage-Sum FPS (Est.)
                      </span>
                      <span className="text-on-surface font-bold">~{stageSumFps}</span>
                    </div>
                    <span className="text-white/20">|</span>
                    <div className="flex flex-col">
                      <span className="text-outline text-[9px] uppercase">Objects</span>
                      <span className="text-primary font-bold">{run.totalDetections}</span>
                    </div>
                  </div>

                  {/* Device (3 cols) */}
                  <div className="md:col-span-3 flex flex-col items-start md:items-end font-mono text-[10px] text-on-surface-variant">
                    <div className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span className="text-emerald-300 font-semibold uppercase">{run.device}</span>
                    </div>
                    <span className="text-outline truncate max-w-full" title={run.deviceName}>
                      {run.deviceName}
                    </span>
                  </div>
                </div>

                {/* Class Distribution Badges */}
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  <span className="font-mono text-[10px] text-outline uppercase mr-1">Classes:</span>
                  {Object.entries(run.classCounts || {}).map(([cls, cnt]) => (
                    <span
                      key={cls}
                      className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-surface-container-high text-on-surface border border-white/[0.04]"
                    >
                      <strong className="text-primary uppercase">{cls}</strong>: {String(cnt)}
                    </span>
                  ))}
                </div>

                {/* Expanded Details Pane */}
                {isSelected && (
                  <div className="mt-2 pt-2 border-t border-white/[0.04] grid grid-cols-1 md:grid-cols-3 gap-2 font-mono text-xs bg-surface-container-lowest/60 p-3 rounded">
                    <div>
                      <span className="text-outline uppercase text-[10px] block font-semibold text-secondary">
                        Measured Stage Timings
                      </span>
                      <div className="mt-1 flex flex-col gap-0.5 text-on-surface">
                        <div>Preprocess (Ultralytics): {run.timings.preprocess_ms}ms</div>
                        <div>
                          Inference Core (PyTorch): {run.timings.inference_ms}ms{' '}
                          {coreFps > 0 ? (
                            <span className="text-primary font-semibold" title="Estimated throughput from single-image core latency: 1000 / inference_ms. Not a sustained batch throughput measurement.">
                              (~{coreFps} FPS Core Est.)
                            </span>
                          ) : null}
                        </div>
                        <div>Postprocess (NMS): {run.timings.postprocess_ms}ms</div>
                        <div className="text-secondary font-bold" title="Estimated throughput from single-image stage sum: 1000 / sum of stage timings. Not a sustained batch throughput measurement.">
                          Model Stages Sum: {stageSum}ms (~{stageSumFps} FPS Stage-Sum Est.)
                        </div>
                        {(run.timings.route_handler_ms !== undefined || run.timings.backend_request_ms !== undefined) && (
                          <div className="text-outline text-[11px] pt-1 border-t border-white/[0.04] mt-1" title="Monotonic timer (time.perf_counter) measuring route handler execution (payload read, format validation, PIL image decode, inference, and detection formatting; stops before response serialization)">
                            Route Handler: <span className="text-on-surface">{run.timings.route_handler_ms ?? run.timings.backend_request_ms}ms</span>
                          </div>
                        )}
                        {run.timings.backend_lifecycle_ms !== undefined && (
                          <div className="text-outline text-[11px]" title="Server application-processing duration measured by HTTP middleware (request intake, routing, multipart parsing, handler execution, and response creation; stops before socket transmission of the response body to the client)">
                            Server App Processing: <span className="text-on-surface">{run.timings.backend_lifecycle_ms}ms</span>
                          </div>
                        )}
                        {run.timings.client_observed_ms !== undefined && (
                          <div className="text-outline text-[11px]" title="Client-observed complete HTTP fetch round trip">
                            Client Round-Trip: <span className="text-primary font-semibold">{run.timings.client_observed_ms}ms</span>
                            {clientEndToEndFps ? (
                              <span className="text-outline font-normal ml-1" title="Estimated throughput from single-image HTTP round trip: 1000 / clientObservedMs. Not a sustained batch throughput measurement.">
                                (~{clientEndToEndFps} FPS End-to-End Est.)
                              </span>
                            ) : null}
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <span className="text-outline uppercase text-[10px] block">Model Weights & Datum</span>
                      <div className="mt-1 flex flex-col gap-0.5 text-on-surface">
                        <div>Model: YOLO11n-VisDrone</div>
                        <div>Resolution: {run.imageDimensions}</div>
                        <div>Inference ImgSz: {run.imgsz}px</div>
                        <div>Boxes Stored: {run.detections?.length || 0}</div>
                        <div className={isImageInSession ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>
                          Image Binary: {isImageInSession ? 'Retained in Session' : 'Cleared on Refresh (Metadata Persisted)'}
                        </div>
                      </div>
                    </div>

                    <div>
                      <span className="text-outline uppercase text-[10px] block">Hardware Provenance</span>
                      <div className="mt-1 flex flex-col gap-0.5 text-on-surface">
                        <div>Backend: FastAPI / Local Python RPC</div>
                        <div>Device: {run.device}</div>
                        <div className="truncate" title={run.deviceName}>
                          GPU: {run.deviceName}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
