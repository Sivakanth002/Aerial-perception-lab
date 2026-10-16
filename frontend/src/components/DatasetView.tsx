'use client';

import React, { useState, useRef } from 'react';
import { DatasetItem } from '../types/perception';

interface DatasetViewProps {
  datasetItems: DatasetItem[];
  onImportFiles: (files: File[]) => void;
  onRemoveItem: (id: string) => void;
  onLoadImageToWorkbench: (file: File) => void;
  onNavigateToWorkbench: () => void;
}

export function DatasetView({
  datasetItems,
  onImportFiles,
  onRemoveItem,
  onLoadImageToWorkbench,
  onNavigateToWorkbench,
}: DatasetViewProps) {
  const [isDraggingOver, setIsDraggingOver] = useState<boolean>(false);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      onImportFiles(files);
      e.target.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files).filter((f) =>
        ['image/jpeg', 'image/png', 'image/webp'].includes(f.type) ||
        /\.(jpg|jpeg|png|webp)$/i.test(f.name)
      );
      if (files.length > 0) {
        onImportFiles(files);
      }
    }
  };

  const totalBytes = datasetItems.reduce((acc, item) => acc + item.fileSize, 0);
  const totalMB = (totalBytes / (1024 * 1024)).toFixed(2);

  // Format distribution breakdown
  const formatCounts = datasetItems.reduce<Record<string, number>>((acc, item) => {
    const ext = item.fileName.split('.').pop()?.toUpperCase() || 'UNKNOWN';
    acc[ext] = (acc[ext] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="p-space-md flex flex-col gap-space-md select-none max-w-7xl mx-auto w-full animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-sm border-b border-white/[0.08] pb-space-md">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary text-[24px]">folder_data</span>
            <h1 className="font-headline-lg text-headline-lg font-bold uppercase tracking-wider text-on-surface">
              DATASET & SURVEY IMAGERY INGEST
            </h1>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Import, inspect, and stage aerial orthophotos, UAS frames, and survey imagery for perception workloads.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleFileSelection}
            className="sr-only"
            id="multi-dataset-file-input"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-1.5 bg-secondary text-on-secondary hover:bg-secondary/90 rounded-DEFAULT font-label-sm text-label-sm uppercase font-bold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <span className="material-symbols-outlined text-[16px]">add_photo_alternate</span>
            <span>Import Aerial Images</span>
          </button>
          <button
            type="button"
            onClick={onNavigateToWorkbench}
            className="px-3.5 py-1.5 bg-surface-container hover:bg-surface-container-high rounded-DEFAULT font-label-sm text-label-sm uppercase font-semibold text-on-surface flex items-center gap-1.5 border border-white/[0.08] transition-colors"
          >
            <span className="material-symbols-outlined text-[16px] text-primary">tune</span>
            <span>Workbench</span>
          </button>
        </div>
      </div>

      {/* Dataset Scope Disclosure Alert */}
      <div className="bg-surface-container-low border border-white/[0.06] p-space-sm rounded-DEFAULT flex items-start gap-3">
        <span className="material-symbols-outlined text-amber-400 text-[20px] shrink-0 mt-0.5">info</span>
        <div className="flex flex-col gap-0.5 text-xs text-on-surface-variant leading-relaxed">
          <span className="font-semibold text-on-surface font-mono uppercase">Session Ingest Policy:</span>
          <span>
            Only files explicitly selected or dropped below are imported into this session dataset. The application does
            not claim to have scanned the external VisDrone directory unless those frames are specifically chosen by you.
            Selecting an image here does not overwrite the active Workbench survey until you click &quot;Load in Workbench&quot;.
          </span>
        </div>
      </div>

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-space-sm">
        <div className="bg-surface-container-low p-space-sm rounded-DEFAULT border border-white/[0.04] flex flex-col">
          <span className="font-label-sm text-label-sm text-outline uppercase font-mono">Imported Images</span>
          <span className="font-headline-md text-headline-md font-bold text-on-surface font-mono mt-0.5">
            {datasetItems.length}
          </span>
          <span className="text-[10px] text-on-surface-variant font-mono">Active in session</span>
        </div>

        <div className="bg-surface-container-low p-space-sm rounded-DEFAULT border border-white/[0.04] flex flex-col">
          <span className="font-label-sm text-label-sm text-outline uppercase font-mono">Total Ingest Size</span>
          <span className="font-headline-md text-headline-md font-bold text-secondary font-mono mt-0.5">
            {totalMB} <span className="text-xs font-normal text-outline">MB</span>
          </span>
          <span className="text-[10px] text-on-surface-variant font-mono">Local memory footprint</span>
        </div>

        <div className="bg-surface-container-low p-space-sm rounded-DEFAULT border border-white/[0.04] flex flex-col">
          <span className="font-label-sm text-label-sm text-outline uppercase font-mono">Supported Formats</span>
          <span className="font-headline-md text-headline-md font-bold text-primary font-mono mt-0.5">
            JPEG, PNG, WebP
          </span>
          <span className="text-[10px] text-on-surface-variant font-mono">Aerial orthophoto compliant</span>
        </div>

        <div className="bg-surface-container-low p-space-sm rounded-DEFAULT border border-white/[0.04] flex flex-col">
          <span className="font-label-sm text-label-sm text-outline uppercase font-mono">Format Breakdown</span>
          <div className="flex items-center gap-1.5 flex-wrap mt-1">
            {Object.keys(formatCounts).length === 0 ? (
              <span className="text-outline text-xs font-mono">0 files</span>
            ) : (
              Object.entries(formatCounts).map(([fmt, cnt]) => (
                <span
                  key={fmt}
                  className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-surface-container-high text-on-surface border border-white/[0.04]"
                >
                  {fmt}: {cnt}
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingOver(true);
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-DEFAULT p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
          isDraggingOver
            ? 'border-secondary bg-secondary/10 shadow-[0_0_16px_rgba(56,189,248,0.2)]'
            : 'border-white/[0.12] bg-surface-container-low hover:border-white/[0.25] hover:bg-surface-container'
        }`}
      >
        <div className="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center text-secondary mb-2">
          <span className="material-symbols-outlined text-[28px]">cloud_upload</span>
        </div>
        <p className="font-label-md text-label-md font-bold uppercase tracking-wider text-on-surface">
          Drag & Drop Aerial Survey Images Here, or Click to Browse
        </p>
        <p className="font-body-sm text-body-sm text-outline mt-1 font-mono">
          Select multiple .jpg, .jpeg, .png, or .webp files from your local drone survey folders
        </p>
      </div>

      {/* Ingested Images Gallery / List */}
      <div className="flex flex-col gap-space-sm">
        <div className="flex items-center justify-between">
          <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider font-semibold">
            Imported Survey Imagery Catalog ({datasetItems.length})
          </span>
          <span className="text-[11px] font-mono text-outline">Click &quot;Load in Workbench&quot; to inspect & run YOLO11n</span>
        </div>

        {datasetItems.length === 0 ? (
          <div className="bg-surface-container-low border border-white/[0.06] rounded-DEFAULT p-8 text-center flex flex-col items-center justify-center gap-2">
            <span className="material-symbols-outlined text-[32px] text-outline">photo_library</span>
            <p className="font-body-md text-body-md text-outline font-mono">
              No survey imagery has been imported into this session yet.
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-2 px-3 py-1.5 bg-surface-container-high hover:bg-secondary hover:text-on-secondary rounded text-xs font-mono uppercase font-bold text-on-surface transition-colors"
            >
              Select Images Now
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-sm">
            {datasetItems.map((item) => {
              const isSelected = selectedItemId === item.id;
              return (
                <div
                  key={item.id}
                  className={`bg-surface-container-low rounded-DEFAULT border overflow-hidden flex flex-col transition-all ${
                    isSelected
                      ? 'border-secondary shadow-[0_0_12px_rgba(56,189,248,0.2)]'
                      : 'border-white/[0.05] hover:border-white/[0.12]'
                  }`}
                >
                  {/* Thumbnail / Image Preview */}
                  <div
                    onClick={() => setSelectedItemId(isSelected ? null : item.id)}
                    className="relative h-44 bg-surface-container-lowest flex items-center justify-center overflow-hidden cursor-pointer group"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.objectUrl}
                      alt={item.fileName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-surface-container-lowest/90 font-mono text-[10px] text-primary border border-primary/30">
                      {item.width && item.height ? `${item.width}×${item.height}` : 'Loading dims...'}
                    </div>
                    <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-surface-container-lowest/90 font-mono text-[10px] text-on-surface border border-white/10 uppercase">
                      {(item.fileSize / 1024).toFixed(1)} KB
                    </div>
                  </div>

                  {/* Metadata and Actions */}
                  <div className="p-3 flex flex-col gap-2">
                    <div className="flex flex-col">
                      <span className="font-mono text-sm text-on-surface font-semibold truncate" title={item.fileName}>
                        {item.fileName}
                      </span>
                      <span className="font-mono text-[10px] text-outline">
                        Imported: {new Date(item.importedAt).toLocaleTimeString()} • {item.fileType || 'image'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-white/[0.04]">
                      <button
                        type="button"
                        onClick={() => onLoadImageToWorkbench(item.file)}
                        className="px-2.5 py-1 bg-primary text-on-primary hover:bg-primary-container rounded font-label-sm text-[11px] uppercase font-bold flex items-center gap-1 transition-colors"
                        title="Load this image into Workbench as the active survey"
                      >
                        <span className="material-symbols-outlined text-[14px]">tune</span>
                        <span>Load in Workbench</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        className="p-1 hover:bg-rose-500/20 text-outline hover:text-rose-400 rounded transition-colors"
                        title="Remove from dataset session"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Reference Model Dataset Taxonomy (VisDrone Specs) */}
      <div className="bg-surface-container-low p-space-md rounded-DEFAULT border border-white/[0.04] flex flex-col gap-2 mt-space-sm">
        <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider font-semibold">
          VisDrone-2021 Aerial Benchmark Taxonomy Reference
        </span>
        <p className="font-body-sm text-body-sm text-on-surface-variant">
          The underlying YOLO11n checkpoint was trained against the VisDrone benchmark dataset for drone-based object
          detection in urban, agricultural, and transportation canopies. Target classes include:
        </p>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 pt-1 font-mono text-xs">
          <div className="bg-surface-container p-2 rounded border border-white/[0.03]">
            <span className="text-primary font-bold">0: Pedestrian</span>
            <div className="text-[10px] text-outline">Walking ground human</div>
          </div>
          <div className="bg-surface-container p-2 rounded border border-white/[0.03]">
            <span className="text-primary font-bold">1: People</span>
            <div className="text-[10px] text-outline">Stationary / groups</div>
          </div>
          <div className="bg-surface-container p-2 rounded border border-white/[0.03]">
            <span className="text-secondary font-bold">2: Bicycle</span>
            <div className="text-[10px] text-outline">Micro-mobility cyclist</div>
          </div>
          <div className="bg-surface-container p-2 rounded border border-white/[0.03]">
            <span className="text-primary font-bold">3: Car</span>
            <div className="text-[10px] text-outline">Sedans, compacts</div>
          </div>
          <div className="bg-surface-container p-2 rounded border border-white/[0.03]">
            <span className="text-secondary font-bold">4: Van</span>
            <div className="text-[10px] text-outline">Commercial, delivery</div>
          </div>
          <div className="bg-surface-container p-2 rounded border border-white/[0.03]">
            <span className="text-secondary font-bold">5: Truck</span>
            <div className="text-[10px] text-outline">Heavy freight, haulers</div>
          </div>
          <div className="bg-surface-container p-2 rounded border border-white/[0.03]">
            <span className="text-tertiary-fixed-dim font-bold">6: Tricycle</span>
            <div className="text-[10px] text-outline">3-wheel utility</div>
          </div>
          <div className="bg-surface-container p-2 rounded border border-white/[0.03]">
            <span className="text-tertiary-fixed-dim font-bold">7: Awning-Tricycle</span>
            <div className="text-[10px] text-outline">Covered commuter</div>
          </div>
          <div className="bg-surface-container p-2 rounded border border-white/[0.03]">
            <span className="text-secondary font-bold">8: Bus</span>
            <div className="text-[10px] text-outline">Public transit coach</div>
          </div>
          <div className="bg-surface-container p-2 rounded border border-white/[0.03]">
            <span className="text-secondary font-bold">9: Motor</span>
            <div className="text-[10px] text-outline">Motorcycles, scooters</div>
          </div>
        </div>
      </div>
    </div>
  );
}
