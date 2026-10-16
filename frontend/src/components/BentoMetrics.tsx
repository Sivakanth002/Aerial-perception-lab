'use client';

import React from 'react';
import { ClassDistribution, PipelineLatency, ScaleProfile } from '../types/perception';

interface BentoMetricsProps {
  totalDetectionsCount: number;
  latencyMetrics: PipelineLatency;
  classDistributions: ClassDistribution[];
  scaleProfile: ScaleProfile;
  confThreshold: number;
  onConfChange: (val: number) => void;
  iouThreshold: number;
  onIouChange: (val: number) => void;
  isRealInference?: boolean;
  activeModelThreshold?: number;
  onRerunInference?: () => void;
  isImageMissing?: boolean;
}

export function BentoMetrics({
  totalDetectionsCount,
  latencyMetrics,
  classDistributions,
  scaleProfile,
  confThreshold,
  onConfChange,
  iouThreshold,
  onIouChange,
  isRealInference,
  activeModelThreshold,
  onRerunInference,
  isImageMissing,
}: BentoMetricsProps) {
  const isFilterDrift =
    isRealInference &&
    activeModelThreshold !== undefined &&
    Math.abs(confThreshold - activeModelThreshold) > 0.01;

  return (
    <div className="flex flex-col gap-space-sm select-none">
      {/* Top Metrics Twin Cards */}
      <div className="grid grid-cols-2 gap-space-sm">
        {/* Bento 1: Total Detections */}
        <div className="bg-surface-container-low p-space-md rounded-DEFAULT flex flex-col justify-between relative overflow-hidden border border-white/[0.04]">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">
              TOTAL DETECTIONS
            </span>
            <span className="material-symbols-outlined text-primary text-[18px]">radar</span>
          </div>

          <div className="my-2 flex items-baseline gap-2">
            <span className="font-headline-xl text-headline-xl text-primary font-bold leading-none font-mono">
              {totalDetectionsCount}
            </span>
            <span className="font-label-sm text-label-sm text-on-surface font-mono">OBJECTS</span>
          </div>

          <div className="flex items-center gap-1.5 font-label-sm text-label-sm text-on-surface-variant">
            {isRealInference ? (
              <span className="text-primary font-semibold flex items-center font-mono">
                <span className="material-symbols-outlined text-[14px]">check_circle</span> Real YOLO Output
              </span>
            ) : (
              <>
                <span className="text-primary font-semibold flex items-center font-mono">
                  <span className="material-symbols-outlined text-[14px]">arrow_upward</span> +12%
                </span>
                <span className="text-outline">vs prior survey flight</span>
              </>
            )}
          </div>
        </div>

        {/* Bento 2: Inference Latency */}
        <div className="bg-surface-container-low p-space-md rounded-DEFAULT flex flex-col justify-between relative overflow-hidden border border-white/[0.04]">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider" title="Sum of measured Ultralytics preprocessing, core inference, and postprocessing stages">
              MODEL STAGES (SUM)
            </span>
            <span className="material-symbols-outlined text-secondary text-[18px]">speed</span>
          </div>

          <div className="my-2 flex items-baseline gap-2">
            <span className="font-headline-xl text-headline-xl text-secondary font-bold leading-none font-mono">
              {latencyMetrics.totalMs}
            </span>
            <span className="font-label-sm text-label-sm text-on-surface font-mono">ms</span>
          </div>

          <div className="flex items-center justify-between font-label-sm text-label-sm text-outline font-mono text-[11px]">
            <span>{isRealInference ? 'CUDA PyTorch' : 'Simulated RPC'}</span>
            <span className="text-primary font-semibold" title="Estimated throughput from single-image stage sum: 1000 / sum of the three stage timings. Not a sustained batch throughput measurement.">
              ~{latencyMetrics.stageSumFps ?? latencyMetrics.fps} FPS (Stage-Sum Est.)
            </span>
          </div>
        </div>
      </div>

      {/* Bento 3: Latency Pipeline Stage Breakdown */}
      <div className="bg-surface-container-low p-space-md rounded-DEFAULT flex flex-col gap-space-xs border border-white/[0.04]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">
              MODEL STAGE BREAKDOWN
            </span>
            {isRealInference ? (
              <span className="text-[9px] px-1 bg-primary/10 text-primary rounded font-mono border border-primary/30">
                LIVE CUDA
              </span>
            ) : (
              <span className="text-[9px] px-1 bg-amber-500/10 text-amber-400 rounded font-mono border border-amber-500/20">
                SIMULATED
              </span>
            )}
          </div>
          <span className="font-label-sm text-label-sm text-secondary font-mono" title="Sum of measured model-stage timings">
            {latencyMetrics.totalMs}ms STAGE SUM
          </span>
        </div>

        {/* Multi-segment progress bar */}
        <div className="w-full h-2 bg-surface-container-lowest rounded-DEFAULT flex overflow-hidden my-1">
          <div
            className="h-full bg-secondary-fixed-dim transition-all"
            style={{ width: `${Math.min(100, Math.max(5, (latencyMetrics.preprocessMs / (latencyMetrics.totalMs || 1)) * 100))}%` }}
            title={`Preprocess: ${latencyMetrics.preprocessMs}ms`}
          />
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${Math.min(100, Math.max(5, (latencyMetrics.modelCoreMs / (latencyMetrics.totalMs || 1)) * 100))}%` }}
            title={`Model Core: ${latencyMetrics.modelCoreMs}ms (~${latencyMetrics.coreFps ?? (latencyMetrics.modelCoreMs > 0 ? Math.round(1000 / latencyMetrics.modelCoreMs) : 0)} FPS Core estimate)`}
          />
          <div
            className="h-full bg-tertiary-fixed-dim transition-all"
            style={{ width: `${Math.min(100, Math.max(5, (latencyMetrics.iouNmsMs / (latencyMetrics.totalMs || 1)) * 100))}%` }}
            title={`NMS / IoU: ${latencyMetrics.iouNmsMs}ms`}
          />
        </div>

        <div className="grid grid-cols-3 gap-1 pt-1 font-label-sm text-label-sm">
          <div className="flex flex-col">
            <span className="text-outline uppercase text-[10px]" title="Ultralytics letterboxing and tensor normalization">Preprocess</span>
            <span className="text-on-surface font-semibold font-mono">
              {latencyMetrics.preprocessMs}ms
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-outline uppercase text-[10px]" title="PyTorch forward pass on CUDA GPU">Model Core</span>
            <span className="text-primary font-semibold font-mono">
              {latencyMetrics.modelCoreMs}ms
            </span>
            <span className="text-outline text-[9px] font-mono" title="Estimated throughput from single-image model core latency: 1000 / inference_ms. Not a sustained batch throughput measurement.">
              {latencyMetrics.modelCoreMs > 0 ? `~${latencyMetrics.coreFps ?? Math.round(1000 / latencyMetrics.modelCoreMs)} FPS (Core Est.)` : '-'}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-outline uppercase text-[10px]" title="Non-Maximum Suppression and coordinate extraction">IoU / NMS</span>
            <span className="text-tertiary font-semibold font-mono">
              {latencyMetrics.iouNmsMs}ms
            </span>
          </div>
        </div>

        {/* Separately measured complete intervals */}
        {(latencyMetrics.routeHandlerMs !== undefined || latencyMetrics.backendRequestMs !== undefined || latencyMetrics.backendLifecycleMs !== undefined || latencyMetrics.clientObservedMs !== undefined) && (
          <div className="mt-2 pt-2 border-t border-white/[0.04] flex flex-col gap-1 font-mono text-[10px]">
            {(latencyMetrics.routeHandlerMs !== undefined || latencyMetrics.backendRequestMs !== undefined) && (
              <div className="flex items-center justify-between text-outline" title="Monotonic timer (time.perf_counter) measuring route handler execution (payload read, decode, inference, and detection formatting; stops before response serialization)">
                <span>Route Handler:</span>
                <span className="text-on-surface font-semibold">{latencyMetrics.routeHandlerMs ?? latencyMetrics.backendRequestMs} ms</span>
              </div>
            )}
            {latencyMetrics.backendLifecycleMs !== undefined && (
              <div className="flex items-center justify-between text-outline" title="Server application-processing duration measured by HTTP middleware (request intake, multipart parsing, handler execution, and response creation; stops before socket transmission of the response body to the client)">
                <span>Server App Processing:</span>
                <span className="text-on-surface font-semibold">{latencyMetrics.backendLifecycleMs} ms</span>
              </div>
            )}
            {latencyMetrics.clientObservedMs !== undefined && (
              <div className="flex items-center justify-between text-outline" title="Client-observed complete HTTP round trip measured with performance.now()">
                <span>Client Round-Trip:</span>
                <span className="text-primary font-semibold">
                  {latencyMetrics.clientObservedMs} ms
                  {latencyMetrics.clientEndToEndFps ? (
                    <span className="text-outline font-normal ml-1" title="Estimated throughput from single-image HTTP round trip: 1000 / clientObservedMs. Not a sustained throughput measurement.">
                      (~{latencyMetrics.clientEndToEndFps} FPS End-to-End Est.)
                    </span>
                  ) : null}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bento 4: Class Distribution Bar Breakdown */}
      <div className="bg-surface-container-low p-space-md rounded-DEFAULT flex flex-col gap-space-sm border border-white/[0.04]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">
              CLASS DISTRIBUTION
            </span>
            <span className="px-1.5 py-0.2 bg-surface-container-high rounded text-on-surface-variant font-label-sm text-label-sm font-mono">
              {classDistributions.length} Classes
            </span>
          </div>
          <span className="font-label-sm text-label-sm text-outline font-mono">
            CONF ≥ {confThreshold.toFixed(2)}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {classDistributions.length === 0 ? (
            <span className="font-mono text-outline text-[11px] py-2">No detections matching threshold.</span>
          ) : (
            classDistributions.map((cls) => (
              <div key={cls.name} className="flex flex-col gap-1">
                <div className="flex items-center justify-between font-label-sm text-label-sm">
                  <span className="text-on-surface font-medium capitalize">{cls.name.toLowerCase()}</span>
                  <span className="font-mono text-on-surface font-semibold">
                    {cls.count} <span className="text-outline font-normal">({cls.percentage}%)</span>
                  </span>
                </div>
                <div className="w-full h-1.5 bg-surface-container-lowest rounded-DEFAULT overflow-hidden">
                  <div
                    className={`h-full ${cls.color} transition-all duration-300`}
                    style={{ width: `${Math.min(100, cls.percentage)}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Bento 5: Object Scale & Spatial Resolution Binning */}
      <div className="bg-surface-container-low p-space-md rounded-DEFAULT flex flex-col gap-space-xs border border-white/[0.04]">
        <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">
          PIXEL SCALE PROFILE (BBOX AREA)
        </span>
        <div className="grid grid-cols-3 gap-2 mt-1">
          <div className="bg-surface-container p-2 rounded-DEFAULT text-center flex flex-col border border-white/[0.03]">
            <span className="font-label-sm text-label-sm text-outline font-mono">SMALL (&lt;32px)</span>
            <span className="font-headline-sm text-headline-sm text-on-surface font-bold font-mono">
              {scaleProfile.smallCount}
            </span>
            <span className="font-label-sm text-[9px] text-outline">Pedestrians</span>
          </div>
          <div className="bg-surface-container p-2 rounded-DEFAULT text-center flex flex-col border border-white/[0.03]">
            <span className="font-label-sm text-label-sm text-outline font-mono">MED (32-96px)</span>
            <span className="font-headline-sm text-headline-sm text-primary font-bold font-mono">
              {scaleProfile.medCount}
            </span>
            <span className="font-label-sm text-[9px] text-outline">Vehicles/Vans</span>
          </div>
          <div className="bg-surface-container p-2 rounded-DEFAULT text-center flex flex-col border border-white/[0.03]">
            <span className="font-label-sm text-label-sm text-outline font-mono">LRG (&gt;96px)</span>
            <span className="font-headline-sm text-headline-sm text-secondary font-bold font-mono">
              {scaleProfile.lrgCount}
            </span>
            <span className="font-label-sm text-[9px] text-outline">Trucks/Canopies</span>
          </div>
        </div>
      </div>

      {/* Bento 6: Interactive Tuning Sliders */}
      <div className="bg-surface-container-low p-space-md rounded-DEFAULT flex flex-col gap-space-sm border border-white/[0.04]">
        <div className="flex items-center justify-between">
          <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">
            DETECTOR TUNING
          </span>
          <span className="font-label-sm text-label-sm text-primary font-semibold font-mono">
            LIVE ACTIVE
          </span>
        </div>

        {/* Slider 1: Confidence */}
        <div className="flex flex-col gap-1">
          <div className="flex justify-between font-label-sm text-label-sm">
            <span className="text-on-surface">Confidence Threshold</span>
            <span className="text-primary font-mono font-semibold">
              {confThreshold.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min="5"
            max="95"
            value={Math.round(confThreshold * 100)}
            onChange={(e) => onConfChange(Number(e.target.value) / 100)}
            className="w-full h-1 bg-surface-container-lowest rounded-none accent-primary cursor-pointer"
          />
          <div className="flex justify-between font-label-sm text-[9px] text-outline font-mono">
            <span>0.05 (High Recall)</span>
            <span>0.95 (High Precision)</span>
          </div>

          {/* Contextual explanation of confidence threshold behaviour */}
          <div className="mt-1 px-2 py-1.5 bg-surface-container-high/60 border border-white/[0.04] rounded text-[10px] text-on-surface-variant leading-relaxed">
            <span className="text-primary font-semibold">Tuning Note: </span>
            Lowering the threshold permits more detections but may introduce false positives; raising it increases precision. Tuning this threshold filters inference output and does not retrain or alter the model.
          </div>

          {/* Transparent notice when slider differs from model inference cutoff */}
          {isFilterDrift && (
            <div className="mt-1 p-1.5 bg-amber-500/10 border border-amber-500/30 rounded font-mono text-[10px] text-amber-300 flex items-center justify-between">
              <span>Client filter active ({confThreshold.toFixed(2)} vs {activeModelThreshold?.toFixed(2)} model)</span>
              {onRerunInference && !isImageMissing && (
                <button
                  onClick={onRerunInference}
                  className="px-1.5 py-0.5 bg-amber-400 text-black font-bold uppercase rounded text-[9px] hover:bg-amber-300"
                >
                  Rerun Model
                </button>
              )}
            </div>
          )}
        </div>

        {/* Slider 2: IoU Threshold */}
        <div className="flex flex-col gap-1">
          <div className="flex justify-between font-label-sm text-label-sm">
            <span className="text-on-surface">IoU / NMS Cutoff</span>
            <span className="text-secondary font-mono font-semibold">
              {iouThreshold.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min="10"
            max="90"
            value={Math.round(iouThreshold * 100)}
            onChange={(e) => onIouChange(Number(e.target.value) / 100)}
            className="w-full h-1 bg-surface-container-lowest rounded-none accent-secondary cursor-pointer"
          />
        </div>

        {/* Secondary Hyperparameters */}
        <div className="grid grid-cols-2 gap-2 pt-1 font-label-sm text-label-sm">
          <div className="bg-surface-container px-2 py-1.5 rounded-DEFAULT flex justify-between border border-white/[0.03]">
            <span className="text-outline">Max Dets:</span>
            <span className="text-on-surface font-mono font-semibold">300</span>
          </div>
          <div className="bg-surface-container px-2 py-1.5 rounded-DEFAULT flex justify-between border border-white/[0.03]">
            <span className="text-outline">ImgSz:</span>
            <span className="text-on-surface font-mono font-semibold">640px</span>
          </div>
        </div>
      </div>
    </div>
  );
}
