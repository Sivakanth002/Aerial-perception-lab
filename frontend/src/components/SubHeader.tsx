'use client';

import React, { useRef } from 'react';
import { SensorTelemetry, BoundingBox } from '../types/perception';
import { exportToGeoJSON } from '../data/mockPerceptionData';

interface SubHeaderProps {
  telemetry: SensorTelemetry;
  viewMode: 'split' | 'annotated' | 'raw';
  onViewModeChange: (mode: 'split' | 'annotated' | 'raw') => void;
  isInferring: boolean;
  onRunInference: () => void;
  filteredDetections: BoundingBox[];
  onUploadImage?: (file: File) => void;
  isImageMissing?: boolean;
}

export function SubHeader({
  telemetry,
  viewMode,
  onViewModeChange,
  isInferring,
  onRunInference,
  filteredDetections,
  onUploadImage,
  isImageMissing,
}: SubHeaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      if (onUploadImage) {
        onUploadImage(e.target.files[0]);
      }
    }
  };

  return (
    <section className="w-full bg-surface-container-lowest/80 backdrop-blur-xl px-space-md py-space-xs flex flex-wrap items-center justify-between gap-space-sm select-none border-b border-white/[0.08]">
      {/* Left: Source Sensor Telemetry */}
      <div className="flex items-center gap-space-sm min-w-0">
        <div className="flex items-center gap-1.5 px-2 py-1 bg-surface-container-high rounded-DEFAULT text-outline">
          <span className="material-symbols-outlined text-[15px] text-primary">satellite_alt</span>
          <span className="font-label-sm text-label-sm uppercase text-on-surface tracking-wider font-semibold">
            ORTHO FEED
          </span>
        </div>
        <div className="truncate flex items-center gap-2">
          <span className="font-label-md text-label-md text-on-surface font-semibold tracking-tight truncate">
            {telemetry.orthoFileName}
          </span>
          <span className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container-low px-1.5 py-0.5 rounded-DEFAULT font-mono hidden sm:inline">
            {telemetry.resolution}
          </span>
        </div>
      </div>

      {/* Center: View Mode Segmented Controls */}
      <div className="flex items-center bg-surface-container-low p-0.5 rounded-DEFAULT">
        <button
          type="button"
          onClick={() => onViewModeChange('split')}
          className={`px-2.5 py-1 font-label-sm text-label-sm uppercase tracking-wide rounded-DEFAULT transition-all flex items-center gap-1 ${
            viewMode === 'split'
              ? 'bg-surface-container-high text-primary font-semibold shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
          title="Split Compare: Left Raw / Right Annotated"
        >
          <span className="material-symbols-outlined text-[14px]">splitscreen</span>
          <span>Split Compare</span>
        </button>

        <button
          type="button"
          onClick={() => onViewModeChange('annotated')}
          className={`px-2.5 py-1 font-label-sm text-label-sm uppercase tracking-wide rounded-DEFAULT transition-all flex items-center gap-1 ${
            viewMode === 'annotated'
              ? 'bg-surface-container-high text-primary font-semibold shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
          title="Annotated: Full Bounding Boxes & Class Tags"
        >
          <span className="material-symbols-outlined text-[14px]">view_in_ar</span>
          <span>Annotated</span>
        </button>

        <button
          type="button"
          onClick={() => onViewModeChange('raw')}
          className={`px-2.5 py-1 font-label-sm text-label-sm uppercase tracking-wide rounded-DEFAULT transition-all flex items-center gap-1 ${
            viewMode === 'raw'
              ? 'bg-surface-container-high text-primary font-semibold shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
          title="Raw Sensor: Unfiltered Aerial Imagery"
        >
          <span className="material-symbols-outlined text-[14px]">visibility</span>
          <span>Raw Sensor</span>
        </button>
      </div>

      {/* Right: Operational Actions */}
      <div className="flex items-center gap-space-xs">
        <input
          id="survey-file-input"
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          className="sr-only"
          style={{
            position: 'absolute',
            width: '1px',
            height: '1px',
            padding: 0,
            margin: '-1px',
            overflow: 'hidden',
            clip: 'rect(0, 0, 0, 0)',
            whiteSpace: 'nowrap',
            border: 0,
          }}
          aria-label="Upload Aerial Survey Image"
        />
        <button
          type="button"
          id="survey-img-btn"
          onClick={() => {
            if (fileInputRef.current) {
              fileInputRef.current.value = '';
              fileInputRef.current.click();
            }
          }}
          className="px-2.5 py-1 bg-surface-container text-on-surface hover:bg-surface-container-high font-label-sm text-label-sm uppercase tracking-wider rounded-DEFAULT flex items-center gap-1.5 transition-colors cursor-pointer"
          title="Upload Aerial Survey Image (JPEG, PNG, WebP)"
        >
          <span className="material-symbols-outlined text-[15px] text-secondary">cloud_upload</span>
          <span>Survey Img</span>
        </button>

        <button
          type="button"
          onClick={() => exportToGeoJSON(filteredDetections)}
          className="px-2.5 py-1 bg-surface-container text-on-surface hover:bg-surface-container-high font-label-sm text-label-sm uppercase tracking-wider rounded-DEFAULT flex items-center gap-1.5 transition-colors"
          title="Quick Export GeoJSON (Requires georeferenced datum)"
        >
          <span className="material-symbols-outlined text-[15px] text-outline">download</span>
          <span>GeoJSON / COCO</span>
        </button>

        <div className="h-4 w-px bg-surface-variant mx-0.5" />

        {/* Primary Inference Action */}
        <button
          type="button"
          onClick={onRunInference}
          disabled={isInferring || isImageMissing}
          className={`px-3 py-1 font-label-sm text-label-sm uppercase tracking-wider font-semibold rounded-DEFAULT flex items-center gap-1.5 transition-all ${
            isImageMissing
              ? 'bg-surface-container text-outline border border-white/[0.08] cursor-not-allowed opacity-60'
              : isInferring
              ? 'bg-primary text-on-primary opacity-80 cursor-wait'
              : 'bg-primary text-on-primary hover:bg-primary-container active:scale-[0.98] cursor-pointer'
          }`}
          title={
            isImageMissing
              ? 'Cannot run inference: Original survey image binary was cleared on page reload. Please upload an image to run new inference.'
              : 'Execute genuine YOLO11n inference on local CUDA GPU via POST /predict'
          }
        >
          <span
            className={`material-symbols-outlined text-[15px] ${
              isInferring ? 'animate-spin' : ''
            }`}
          >
            {isInferring ? 'sync' : isImageMissing ? 'block' : 'play_arrow'}
          </span>
          <span>{isInferring ? 'Inferring (CUDA)...' : isImageMissing ? 'Image Offline' : 'Run YOLO11n'}</span>
        </button>

        <div className="flex items-center gap-1 px-2 py-1 bg-surface-container-low rounded-DEFAULT text-on-surface-variant font-label-sm text-label-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
          <span className="font-mono">QUEUE: 14</span>
        </div>
      </div>
    </section>
  );
}
