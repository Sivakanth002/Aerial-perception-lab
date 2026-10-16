'use client';

import React, { useState, useRef, useEffect } from 'react';
import { BoundingBox, SensorTelemetry } from '../types/perception';
import { CANVAS_BOUNDING_BOXES } from '../data/mockPerceptionData';

interface ViewportCanvasProps {
  telemetry: SensorTelemetry;
  viewMode: 'split' | 'annotated' | 'raw';
  confThreshold: number;
  selectedBoxId: string | null;
  onSelectBox: (id: string | null) => void;
  customImageSrc?: string | null;
  boxes?: BoundingBox[];
  isRealInference?: boolean;
  isImageMissing?: boolean;
  onClearMissingImage?: () => void;
}

export function ViewportCanvas({
  telemetry,
  viewMode,
  confThreshold,
  selectedBoxId,
  onSelectBox,
  customImageSrc,
  boxes,
  isRealInference,
  isImageMissing,
  onClearMissingImage,
}: ViewportCanvasProps) {
  const [zoom, setZoom] = useState<number>(100);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanMode, setIsPanMode] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [showBoxes, setShowBoxes] = useState<boolean>(true);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [showConf, setShowConf] = useState<boolean>(true);
  const [classHue, setClassHue] = useState<boolean>(true);
  const [cursorCoords, setCursorCoords] = useState<{
    x: number;
    y: number;
    lat: string;
    lon: string;
  }>({
    x: 1920,
    y: 1080,
    lat: '37.42202',
    lon: '122.08411',
  });

  const frameRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    initialPanX: number;
    initialPanY: number;
    button: number;
  }>({
    startX: 0,
    startY: 0,
    initialPanX: 0,
    initialPanY: 0,
    button: 0,
  });

  const defaultImgSrc =
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBkokW0HhE2a8_coSwmsxZBWeAKSj8P6PnJuCc8IfCClL9dpPaOj_zOpylmCbXuPcpXPV4y-j76Rx-h2RN5mOqEjb2ipZoAhODzU-tKJz01raFSSKE860A8r-mNMgXhSvEZ7778_jER3WoBG7cQhzRpysnLdA5Eylms1QAIy4txHb_jsvhcLJ4AYI4rKGSwQ0ktJ-W2y-vPNIs6InMLGBiJSOqRY0DmSOJ8SIAPoq0zcBClMMGznGQA7Q';

  const imageSrc = customImageSrc || defaultImgSrc;

  // Zoom handlers
  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 25, 250));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 25, 75));
  const handleZoomFit = () => {
    setZoom(100);
    setPanOffset({ x: 0, y: 0 });
  };

  // Drag panning mousedown handler
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    // Middle-mouse button (1) or left-mouse button (0) when Pan mode is enabled
    if (e.button === 1 || (isPanMode && e.button === 0)) {
      e.preventDefault();
      setIsDragging(true);
      dragRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        initialPanX: panOffset.x,
        initialPanY: panOffset.y,
        button: e.button,
      };
    }
  };

  // Mouse coordinate tracker and active dragging updater
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isDragging) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      setPanOffset({
        x: dragRef.current.initialPanX + dx,
        y: dragRef.current.initialPanY + dy,
      });
    }

    if (!frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const relX = Math.round(((e.clientX - rect.left) / rect.width) * 3840);
    const relY = Math.round(((e.clientY - rect.top) / rect.height) * 2160);
    const lat = (37.4225 - (relY / 2160) * 0.001).toFixed(5);
    const lon = (-122.0848 + (relX / 3840) * 0.0014).toFixed(5);
    setCursorCoords({
      x: Math.max(0, Math.min(3840, relX)),
      y: Math.max(0, Math.min(2160, relY)),
      lat,
      lon: Math.abs(parseFloat(lon)).toFixed(5),
    });
  };

  const handleMouseUp = () => {
    if (isDragging) {
      setIsDragging(false);
    }
  };

  // Window-level mouse listeners while dragging so fast dragging or dragging beyond viewport boundaries works seamlessly
  useEffect(() => {
    if (!isDragging) return;

    const handleWindowMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      setPanOffset({
        x: dragRef.current.initialPanX + dx,
        y: dragRef.current.initialPanY + dy,
      });
    };

    const handleWindowMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);
    };
  }, [isDragging]);

  // Determine active detections: if dynamic real boxes passed, use them, otherwise canonical default
  const sourceBoxes = boxes !== undefined ? boxes : CANVAS_BOUNDING_BOXES;

  const visibleDetections = sourceBoxes.filter((d) => {
    if (viewMode === 'raw' || !showBoxes) return false;
    if (d.confidence < confThreshold) return false;
    // In split mode, left half is raw sensor, right half is annotated
    if (viewMode === 'split' && d.leftPct < 50) return false;
    return true;
  });

  // Cursor style determination
  const cursorStyle = isDragging
    ? 'cursor-grabbing'
    : isPanMode
    ? 'cursor-grab'
    : 'cursor-default';

  return (
    <div className="flex flex-col gap-space-sm select-none">
      {/* Primary Viewport Frame */}
      <div
        ref={frameRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onAuxClick={(e) => {
          if (e.button === 1) e.preventDefault();
        }}
        className={`relative bg-surface-container-lowest rounded-DEFAULT overflow-hidden group min-h-[520px] lg:min-h-[640px] flex items-center justify-center border border-white/[0.08] ${cursorStyle}`}
      >
        {/* Background Aerial Image with smooth zoom & pan transform and tightly bound overlay */}
        <div
          className={`relative max-h-full max-w-full flex items-center justify-center origin-center ${
            isDragging ? 'transition-none' : 'transition-transform duration-200 ease-out'
          }`}
          style={{
            transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom / 100})`,
          }}
        >
          {isImageMissing ? (
            <div className="w-[620px] max-w-full min-h-[400px] bg-surface-container-lowest/95 border border-amber-500/30 rounded-DEFAULT p-8 flex flex-col items-center justify-center text-center shadow-2xl backdrop-blur-md">
              <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4 shadow-[0_0_20px_rgba(251,191,36,0.15)]">
                <span className="material-symbols-outlined text-[36px]">image_not_supported</span>
              </div>
              <div className="font-headline-sm text-headline-sm font-bold uppercase tracking-wider text-on-surface">
                SURVEY IMAGE NOT IN SESSION MEMORY
              </div>
              <div className="text-xs font-mono text-amber-400 mt-1 uppercase font-semibold">
                HISTORICAL RUN INSPECTION • RUN {telemetry.missionId}
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-md mt-2">
                Because browser object URLs do not persist across page reloads, the source image binary for{' '}
                <strong className="text-on-surface font-mono">{telemetry.orthoFileName}</strong> is no longer in
                browser memory.
              </p>
              <div className="mt-3 p-2 bg-surface-container-low rounded border border-white/[0.04] text-[11px] font-mono text-on-surface-variant flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary" />
                <span>
                  Detection ledger ({boxes ? boxes.length : 0} objects), hardware timings, and metrics remain fully
                  intact below.
                </span>
              </div>
              {onClearMissingImage && (
                <div className="mt-5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClearMissingImage}
                    className="px-3.5 py-1.5 bg-surface-container hover:bg-surface-container-high text-on-surface font-label-sm uppercase font-semibold rounded-DEFAULT border border-white/[0.08] transition-colors"
                  >
                    Reset to Default Sensor Feed
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="relative inline-block overflow-hidden rounded-sm shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt="Aerial Orthophoto Canvas"
                src={imageSrc}
                draggable={false}
                className="max-h-[600px] w-auto max-w-full object-contain select-none pointer-events-none block"
              />

              {/* Split Compare Divider Visual Indicator (if active) */}
              {viewMode === 'split' && (
                <div className="absolute inset-y-0 left-1/2 w-0.5 bg-secondary/80 pointer-events-none shadow-[0_0_12px_rgba(56,189,248,0.8)] z-20 flex flex-col justify-between items-center py-4">
                  <span className="bg-surface-container-lowest/90 text-on-surface-variant font-label-sm text-[9px] px-1 py-0.5 rounded border border-white/10 uppercase tracking-widest font-mono">
                    RAW
                  </span>
                  <div className="w-4 h-4 rounded-full bg-secondary text-on-secondary flex items-center justify-center text-[10px] font-bold">
                    ↔
                  </div>
                  <span className="bg-surface-container-lowest/90 text-primary font-label-sm text-[9px] px-1 py-0.5 rounded border border-primary/40 uppercase tracking-widest font-mono font-semibold">
                    ANNOTATED
                  </span>
                </div>
              )}

              {/* Dynamic Detection Overlays Container */}
              <div
                className={`absolute inset-0 transition-opacity duration-200 ${
                  showBoxes && viewMode !== 'raw'
                    ? isDragging
                      ? 'opacity-100 pointer-events-none'
                      : 'opacity-100 pointer-events-auto'
                    : 'opacity-0 pointer-events-none'
                }`}
              >
                {visibleDetections.map((box) => {
                  const isSelected = selectedBoxId === box.id;
                  const isSecondary = classHue && box.colorScheme === 'secondary';
                  const isTertiary = classHue && box.colorScheme === 'tertiary';

                  const borderClass = isSelected
                    ? 'border-2 border-primary shadow-[0_0_16px_rgba(163,230,53,0.8)] ring-2 ring-primary/40'
                    : isSecondary
                    ? 'border-2 border-secondary/80 bg-secondary/10'
                    : isTertiary
                    ? 'border border-tertiary-fixed-dim bg-tertiary-container/20'
                    : 'border-2 border-primary bg-primary/15';

                  const tagColor = isSecondary
                    ? 'text-secondary border-secondary/40'
                    : isTertiary
                    ? 'text-tertiary-fixed-dim border-tertiary-fixed-dim/40'
                    : 'text-primary border-primary/40';

                  return (
                    <div
                      key={box.id}
                      onClick={() => onSelectBox(isSelected ? null : box.id)}
                      className={`absolute group/box cursor-crosshair transition-all duration-150 ${borderClass}`}
                      style={{
                        top: `${box.topPct}%`,
                        left: `${box.leftPct}%`,
                        width: `${box.widthPct}%`,
                        height: `${box.heightPct}%`,
                      }}
                      title={`${box.label} (${(box.confidence * 100).toFixed(1)}%) - [${box.pixelCoords.join(', ')}]`}
                    >
                      {/* Tactical Corner Crosshairs */}
                      <div
                        className={`absolute -top-1 -left-1 w-2 h-2 border-t-2 border-l-2 ${
                          isSecondary ? 'border-secondary' : isTertiary ? 'border-amber-400' : 'border-primary'
                        }`}
                      />
                      <div
                        className={`absolute -top-1 -right-1 w-2 h-2 border-t-2 border-r-2 ${
                          isSecondary ? 'border-secondary' : isTertiary ? 'border-amber-400' : 'border-primary'
                        }`}
                      />
                      <div
                        className={`absolute -bottom-1 -left-1 w-2 h-2 border-b-2 border-l-2 ${
                          isSecondary ? 'border-secondary' : isTertiary ? 'border-amber-400' : 'border-primary'
                        }`}
                      />
                      <div
                        className={`absolute -bottom-1 -right-1 w-2 h-2 border-b-2 border-r-2 ${
                          isSecondary ? 'border-secondary' : isTertiary ? 'border-amber-400' : 'border-primary'
                        }`}
                      />

                      {/* Tactical Identification Tag */}
                      {showLabels && (
                        <span
                          className={`absolute -top-3.5 left-0 px-1 py-0.2 bg-surface-container-lowest/90 font-label-sm text-[9px] uppercase tracking-wider font-semibold border whitespace-nowrap select-none ${tagColor}`}
                        >
                          {box.label}
                          {showConf && ` [${box.confidence.toFixed(2)}]`}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Optical Overlay Vignette / HUD Scanline Layer */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-surface-container-lowest/80 via-transparent to-surface-container-lowest/40" />
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(12,14,18,0.35)_100%)]" />
        {/* HUD Center Crosshair / Calibrator Target */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-40">
          <div className="relative w-12 h-12">
            <div className="absolute top-1/2 left-0 right-0 h-px bg-white/40" />
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/40" />
            <div className="absolute inset-2 border border-white/30 rounded-full" />
          </div>
        </div>

        {/* HUD Floating Instrument Overlays: Top Left Telemetry Bar */}
        <div className="absolute top-3 left-3 flex flex-col gap-1 pointer-events-auto z-30">
          <div className="flex items-center gap-2 px-2.5 py-1 bg-surface-container-lowest/85 backdrop-blur-md rounded-DEFAULT font-label-sm text-label-sm text-on-surface border border-white/[0.08]">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            <span className="text-outline uppercase">MISSION ID:</span>
            <span className="font-semibold text-primary font-mono">{telemetry.missionId}</span>
            <span className="text-white/20">|</span>
            <span className="text-outline uppercase">ALT:</span>
            <span className="font-mono">{telemetry.altitudeAgl}</span>
            <span className="text-white/20">|</span>
            <span className="text-outline uppercase">PITCH:</span>
            <span className="font-mono">{telemetry.pitch}</span>
          </div>

          <div className="flex items-center gap-2 px-2.5 py-0.5 bg-surface-container-lowest/70 backdrop-blur-md rounded-DEFAULT font-label-sm text-label-sm text-on-surface-variant border border-white/[0.04]">
            <span className="font-mono text-outline">CRS:</span>
            <span className="text-on-surface font-mono">
              X: {cursorCoords.x}px | Y: {cursorCoords.y}px | Lat: {cursorCoords.lat}° N, Lon: {cursorCoords.lon}° W
            </span>
          </div>
        </div>

        {/* HUD Floating Controls: Top Right Canvas Tools */}
        <div className="absolute top-3 right-3 flex items-center gap-1 bg-surface-container-lowest/85 backdrop-blur-md p-1 rounded-DEFAULT pointer-events-auto border border-white/[0.08] z-30">
          <button
            onClick={handleZoomOut}
            className="p-1 hover:bg-surface-container-high text-on-surface rounded-DEFAULT transition-colors flex items-center justify-center"
            title="Zoom Out"
          >
            <span className="material-symbols-outlined text-[16px]">remove</span>
          </button>

          <span className="font-label-sm text-label-sm px-1.5 font-semibold text-on-surface font-mono">
            {zoom}%
          </span>

          <button
            onClick={handleZoomIn}
            className="p-1 hover:bg-surface-container-high text-on-surface rounded-DEFAULT transition-colors flex items-center justify-center"
            title="Zoom In"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
          </button>

          <button
            type="button"
            onClick={handleZoomFit}
            className="p-1 hover:bg-surface-container-high text-on-surface rounded-DEFAULT transition-colors flex items-center justify-center"
            title="Fit to Screen (Reset Zoom & Pan)"
          >
            <span className="material-symbols-outlined text-[16px]">fit_screen</span>
          </button>

          <button
            type="button"
            id="pan-tool-btn"
            onClick={() => setIsPanMode(!isPanMode)}
            className={`p-1 rounded-DEFAULT transition-colors flex items-center justify-center ${
              isPanMode
                ? 'bg-primary/20 text-primary border border-primary/40 shadow-[0_0_8px_rgba(163,230,53,0.3)]'
                : 'hover:bg-surface-container-high text-on-surface'
            }`}
            title={isPanMode ? 'Pan Tool Active (Left-drag or Middle-mouse to pan)' : 'Pan Tool (Click to toggle Left-drag pan, or Middle-drag)'}
          >
            <span className="material-symbols-outlined text-[16px]">pan_tool</span>
          </button>

          <div className="w-px h-4 bg-white/10 mx-0.5" />

          <button
            type="button"
            onClick={() => setShowBoxes(!showBoxes)}
            className={`px-2 py-0.5 rounded-DEFAULT font-label-sm text-label-sm uppercase flex items-center gap-1 font-semibold transition-colors ${
              showBoxes
                ? 'bg-primary/10 text-primary hover:bg-primary/20'
                : 'bg-white/5 text-outline hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[14px]">
              {showBoxes ? 'layers' : 'layers_clear'}
            </span>
            <span>{showBoxes ? 'Boxes On' : 'Boxes Off'}</span>
          </button>
        </div>

        {/* HUD Bottom Bar: Detection Stats Banner */}
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-auto z-30">
          <div className="flex items-center gap-2 bg-surface-container-lowest/90 backdrop-blur-md px-3 py-1.5 rounded-DEFAULT border border-white/[0.08]">
            <span className="font-label-sm text-label-sm uppercase text-outline">Active Layer:</span>
            <span className="font-label-sm text-label-sm font-semibold text-primary font-mono">
              {isRealInference ? 'YOLO11n-VISDRONE-LIVE' : 'YOLO11n-RGB-SEG-0.50'}
            </span>
            <span className="text-white/20">|</span>
            <span className="font-label-sm text-label-sm text-on-surface font-mono">
              {visibleDetections.length} Detections {isRealInference ? '(Genuine Model)' : '(Demo Mode)'}
            </span>
          </div>

          <div className="flex items-center gap-3 bg-surface-container-lowest/90 backdrop-blur-md px-3 py-1.5 rounded-DEFAULT font-label-sm text-label-sm border border-white/[0.08]">
            <label className="flex items-center gap-1.5 cursor-pointer text-on-surface select-none">
              <input
                type="checkbox"
                checked={showLabels}
                onChange={(e) => setShowLabels(e.target.checked)}
                className="accent-primary rounded-none cursor-pointer"
              />
              <span>Labels</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer text-on-surface select-none">
              <input
                type="checkbox"
                checked={showConf}
                onChange={(e) => setShowConf(e.target.checked)}
                className="accent-primary rounded-none cursor-pointer"
              />
              <span>Conf Score</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer text-on-surface select-none">
              <input
                type="checkbox"
                checked={classHue}
                onChange={(e) => setClassHue(e.target.checked)}
                className="accent-secondary rounded-none cursor-pointer"
              />
              <span>Class Hue</span>
            </label>
          </div>
        </div>
      </div>

      {/* Quick Control Ribbon / Ortho Timeline */}
      <div className="bg-surface-container-low p-space-sm rounded-DEFAULT flex flex-wrap items-center justify-between gap-space-sm border border-white/[0.04]">
        <div className="flex items-center gap-space-md flex-wrap">
          <div className="flex flex-col">
            <span className="font-label-sm text-label-sm text-outline uppercase font-mono">Frame Timestamp</span>
            <span className="font-label-md text-label-md text-on-surface font-semibold font-mono">
              {telemetry.timestamp}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-label-sm text-label-sm text-outline uppercase font-mono">
              Photogrammetry Quality
            </span>
            <span className="font-label-md text-label-md text-primary font-semibold font-mono">
              {telemetry.gsd}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-label-sm text-label-sm text-outline uppercase font-mono">Ground Footprint</span>
            <span className="font-label-md text-label-md text-on-surface font-semibold font-mono">
              {telemetry.groundFootprint}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => alert('Polygon measurement active: Tap vertices on the ortho canvas.')}
            className="px-2.5 py-1 bg-surface-container hover:bg-surface-container-high rounded-DEFAULT text-on-surface font-label-sm text-label-sm uppercase flex items-center gap-1 transition-colors"
          >
            <span className="material-symbols-outlined text-[15px]">straighten</span>
            <span>Measure Poly</span>
          </button>
          <button
            onClick={() => alert('BBox Crop active: Drag rectangle over region of interest.')}
            className="px-2.5 py-1 bg-surface-container hover:bg-surface-container-high rounded-DEFAULT text-on-surface font-label-sm text-label-sm uppercase flex items-center gap-1 transition-colors"
          >
            <span className="material-symbols-outlined text-[15px]">crop</span>
            <span>BBox Crop</span>
          </button>
          <button
            onClick={handleZoomFit}
            className="px-2.5 py-1 bg-surface-container hover:bg-surface-container-high rounded-DEFAULT text-on-surface font-label-sm text-label-sm uppercase flex items-center gap-1 transition-colors"
          >
            <span className="material-symbols-outlined text-[15px]">fullscreen</span>
            <span>Focus HUD</span>
          </button>
        </div>
      </div>
    </div>
  );
}
