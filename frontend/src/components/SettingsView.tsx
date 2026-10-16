'use client';

import React, { useState } from 'react';
import { UserSettings } from '../types/perception';

interface SettingsViewProps {
  settings: UserSettings;
  onSaveSettings: (newSettings: UserSettings) => void;
  onNavigateToWorkbench: () => void;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  defaultConf: 0.25,
  defaultIou: 0.45,
  defaultImgSz: 640,
  defaultViewMode: 'annotated',
  showLabels: true,
  showConf: true,
  classHue: true,
  apiUrl: 'http://127.0.0.1:8000',
};

export function SettingsView({ settings, onSaveSettings, onNavigateToWorkbench }: SettingsViewProps) {
  const [formState, setFormState] = useState<UserSettings>(settings);
  const [saveToast, setSaveToast] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(formState);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 4000);
  };

  const handleReset = () => {
    if (confirm('Reset all perception parameters to factory baseline?')) {
      setFormState(DEFAULT_USER_SETTINGS);
      onSaveSettings(DEFAULT_USER_SETTINGS);
      setSaveToast(true);
      setTimeout(() => setSaveToast(false), 4000);
    }
  };

  return (
    <div className="p-space-md flex flex-col gap-space-md select-none max-w-5xl mx-auto w-full animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-sm border-b border-white/[0.08] pb-space-md">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[24px]">tune</span>
            <h1 className="font-headline-lg text-headline-lg font-bold uppercase tracking-wider text-on-surface">
              STATION PREFERENCES & MODEL PARAMETERS
            </h1>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Configure default thresholds, inference resolution, and viewport behavior across sessions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onNavigateToWorkbench}
            className="px-3.5 py-1.5 bg-surface-container hover:bg-surface-container-high rounded-DEFAULT font-label-sm text-label-sm uppercase font-semibold text-on-surface flex items-center gap-1.5 border border-white/[0.08] transition-colors"
          >
            <span className="material-symbols-outlined text-[16px] text-primary">tune</span>
            <span>Return to Workbench</span>
          </button>
        </div>
      </div>

      {/* Save Success Alert */}
      {saveToast && (
        <div className="bg-primary/10 border border-primary/30 px-space-md py-2 rounded-DEFAULT flex items-center gap-2 text-primary font-mono text-sm animate-fadeIn">
          <span className="material-symbols-outlined text-[18px]">check_circle</span>
          <span>Preferences saved successfully to local browser storage.</span>
        </div>
      )}

      {/* Rerun Requirement Disclosure Notice */}
      <div className="bg-amber-500/10 border border-amber-500/30 p-space-sm rounded-DEFAULT flex items-start gap-3">
        <span className="material-symbols-outlined text-amber-400 text-[20px] shrink-0 mt-0.5">warning</span>
        <div className="flex flex-col gap-0.5 text-xs text-on-surface-variant leading-relaxed">
          <span className="font-semibold text-amber-300 font-mono uppercase">Model Execution Notice:</span>
          <span>
            Changes to default confidence, IoU/NMS cutoff, and inference image resolution apply to future executions.
            To recompute detections for the current survey image in the Workbench, click <strong className="text-on-surface font-semibold">&quot;Run YOLO11n&quot;</strong> after updating these parameters.
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-space-md">
        {/* Section 1: Default Inference Hyperparameters */}
        <div className="bg-surface-container-low p-space-md rounded-DEFAULT border border-white/[0.04] flex flex-col gap-space-md">
          <div className="flex items-center gap-2 border-b border-white/[0.04] pb-2">
            <span className="material-symbols-outlined text-[20px] text-primary">tune</span>
            <span className="font-label-md text-label-md font-bold uppercase text-on-surface">
              Default Perception Hyperparameters
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
            {/* Confidence Threshold */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between font-label-sm text-label-sm">
                <label htmlFor="conf-slider" className="text-on-surface font-semibold">
                  Default Confidence Threshold
                </label>
                <span className="font-mono text-primary font-bold text-sm">
                  {formState.defaultConf.toFixed(2)}
                </span>
              </div>
              <input
                id="conf-slider"
                type="range"
                min="5"
                max="95"
                value={Math.round(formState.defaultConf * 100)}
                onChange={(e) =>
                  setFormState((prev: UserSettings) => ({ ...prev, defaultConf: Number(e.target.value) / 100 }))
                }
                className="w-full h-1.5 bg-surface-container-lowest rounded-none accent-primary cursor-pointer"
              />
              <div className="flex justify-between font-mono text-[10px] text-outline">
                <span>0.05 (High Recall)</span>
                <span>0.95 (High Precision)</span>
              </div>
              <span className="text-[11px] text-on-surface-variant">
                Minimum score required to retain a candidate bounding box.
              </span>
            </div>

            {/* IoU / NMS Cutoff */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between font-label-sm text-label-sm">
                <label htmlFor="iou-slider" className="text-on-surface font-semibold">
                  Default IoU / NMS Cutoff
                </label>
                <span className="font-mono text-secondary font-bold text-sm">
                  {formState.defaultIou.toFixed(2)}
                </span>
              </div>
              <input
                id="iou-slider"
                type="range"
                min="10"
                max="90"
                value={Math.round(formState.defaultIou * 100)}
                onChange={(e) =>
                  setFormState((prev: UserSettings) => ({ ...prev, defaultIou: Number(e.target.value) / 100 }))
                }
                className="w-full h-1.5 bg-surface-container-lowest rounded-none accent-secondary cursor-pointer"
              />
              <div className="flex justify-between font-mono text-[10px] text-outline">
                <span>0.10 (Aggressive De-duplication)</span>
                <span>0.90 (Permissive Overlap)</span>
              </div>
              <span className="text-[11px] text-on-surface-variant">
                Intersection over Union threshold for Non-Maximum Suppression suppression.
              </span>
            </div>

            {/* Inference Resolution (ImgSz) */}
            <div className="flex flex-col gap-2">
              <label htmlFor="imgsz-select" className="text-on-surface font-semibold font-label-sm text-label-sm">
                Default Inference Image Resolution (imgsz)
              </label>
              <select
                id="imgsz-select"
                value={formState.defaultImgSz}
                onChange={(e) =>
                  setFormState((prev: UserSettings) => ({ ...prev, defaultImgSz: Number(e.target.value) }))
                }
                className="bg-surface-container border border-white/[0.08] text-on-surface p-2 rounded font-mono text-sm outline-none focus:border-primary"
              >
                <option value={320}>320px (Ultra-Fast / Low Latency)</option>
                <option value={640}>640px (Standard Drone Baseline - Recommended)</option>
                <option value={1024}>1024px (High-Density Ortho)</option>
                <option value={1280}>1280px (Fine-Grained Small Object Aerial)</option>
              </select>
              <span className="text-[11px] text-on-surface-variant">
                Higher resolutions improve small pedestrian detection at the expense of CUDA inference latency.
              </span>
            </div>

            {/* Default View Mode */}
            <div className="flex flex-col gap-2">
              <label htmlFor="viewmode-select" className="text-on-surface font-semibold font-label-sm text-label-sm">
                Default Viewport Presentation Mode
              </label>
              <select
                id="viewmode-select"
                value={formState.defaultViewMode}
                onChange={(e) =>
                  setFormState((prev: UserSettings) => ({
                    ...prev,
                    defaultViewMode: e.target.value as 'split' | 'annotated' | 'raw',
                  }))
                }
                className="bg-surface-container border border-white/[0.08] text-on-surface p-2 rounded font-mono text-sm outline-none focus:border-primary"
              >
                <option value="annotated">Annotated (Full BBoxes & Class Tags)</option>
                <option value="split">Split Compare (Raw Left / Annotated Right)</option>
                <option value="raw">Raw Sensor (Unfiltered Orthophoto)</option>
              </select>
              <span className="text-[11px] text-on-surface-variant">
                Initial display style applied when new survey frames are loaded.
              </span>
            </div>
          </div>
        </div>

        {/* Section 2: HUD & Viewport Display Defaults */}
        <div className="bg-surface-container-low p-space-md rounded-DEFAULT border border-white/[0.04] flex flex-col gap-space-md">
          <div className="flex items-center gap-2 border-b border-white/[0.04] pb-2">
            <span className="material-symbols-outlined text-[20px] text-secondary">visibility</span>
            <span className="font-label-md text-label-md font-bold uppercase text-on-surface">
              HUD & Annotation Overlay Defaults
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
            <label className="flex items-center gap-2.5 p-3 bg-surface-container rounded border border-white/[0.03] cursor-pointer">
              <input
                type="checkbox"
                checked={formState.showLabels}
                onChange={(e) =>
                  setFormState((prev: UserSettings) => ({ ...prev, showLabels: e.target.checked }))
                }
                className="accent-primary w-4 h-4 rounded cursor-pointer"
              />
              <div className="flex flex-col">
                <span className="text-on-surface font-semibold text-xs uppercase font-mono">
                  Show Class Labels
                </span>
                <span className="text-[10px] text-outline">Render tactical text labels</span>
              </div>
            </label>

            <label className="flex items-center gap-2.5 p-3 bg-surface-container rounded border border-white/[0.03] cursor-pointer">
              <input
                type="checkbox"
                checked={formState.showConf}
                onChange={(e) =>
                  setFormState((prev: UserSettings) => ({ ...prev, showConf: e.target.checked }))
                }
                className="accent-primary w-4 h-4 rounded cursor-pointer"
              />
              <div className="flex flex-col">
                <span className="text-on-surface font-semibold text-xs uppercase font-mono">
                  Show Confidence Scores
                </span>
                <span className="text-[10px] text-outline">Display [0.XX] score in tag</span>
              </div>
            </label>

            <label className="flex items-center gap-2.5 p-3 bg-surface-container rounded border border-white/[0.03] cursor-pointer">
              <input
                type="checkbox"
                checked={formState.classHue}
                onChange={(e) =>
                  setFormState((prev: UserSettings) => ({ ...prev, classHue: e.target.checked }))
                }
                className="accent-secondary w-4 h-4 rounded cursor-pointer"
              />
              <div className="flex flex-col">
                <span className="text-on-surface font-semibold text-xs uppercase font-mono">
                  Class Color Coding
                </span>
                <span className="text-[10px] text-outline">Differentiate vehicles & pedestrians</span>
              </div>
            </label>
          </div>
        </div>

        {/* Section 3: Backend API Base URL */}
        <div className="bg-surface-container-low p-space-md rounded-DEFAULT border border-white/[0.04] flex flex-col gap-2">
          <div className="flex items-center gap-2 border-b border-white/[0.04] pb-2">
            <span className="material-symbols-outlined text-[20px] text-outline">dns</span>
            <span className="font-label-md text-label-md font-bold uppercase text-on-surface">
              FastAPI Inference Endpoint
            </span>
          </div>

          <div className="flex flex-col gap-1 mt-1">
            <label htmlFor="api-url-input" className="text-outline text-xs font-mono uppercase">
              Target Service URL
            </label>
            <input
              id="api-url-input"
              type="text"
              value={formState.apiUrl}
              onChange={(e) =>
                setFormState((prev: UserSettings) => ({ ...prev, apiUrl: e.target.value }))
              }
              className="bg-surface-container border border-white/[0.08] text-on-surface p-2 rounded font-mono text-sm outline-none focus:border-primary max-w-md"
            />
            <span className="text-[11px] text-on-surface-variant font-mono">
              Default local endpoint: http://127.0.0.1:8000
            </span>
          </div>
        </div>

        {/* Save & Reset Actions */}
        <div className="flex items-center justify-between pt-space-sm border-t border-white/[0.08]">
          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 bg-surface-container hover:bg-surface-container-high text-outline hover:text-on-surface rounded font-label-sm text-label-sm uppercase font-semibold transition-colors"
          >
            Reset to Baseline
          </button>

          <button
            type="submit"
            className="px-5 py-2 bg-primary text-on-primary hover:bg-primary-container rounded font-label-sm text-label-sm uppercase font-bold transition-all shadow-md flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]">save</span>
            <span>Save Preferences</span>
          </button>
        </div>
      </form>
    </div>
  );
}
