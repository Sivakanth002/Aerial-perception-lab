'use client';

import React, { useState } from 'react';
import { BoundingBox, DetectionCategory } from '../types/perception';
import { exportToCSV, exportToGeoJSON, exportToCocoJSON } from '../data/mockPerceptionData';

interface DetectionLedgerProps {
  detections: BoundingBox[];
  selectedBoxId: string | null;
  onSelectBox: (id: string | null) => void;
  isRealInference?: boolean;
}

export function DetectionLedger({
  detections,
  selectedBoxId,
  onSelectBox,
  isRealInference,
}: DetectionLedgerProps) {
  const [activeFilter, setActiveFilter] = useState<'all' | DetectionCategory>('all');

  const allCount = detections.length;
  const vehiclesCount = detections.filter((d) => d.category === 'vehicles').length;
  const infraCount = detections.filter((d) => d.category === 'infrastructure').length;
  const flaggedCount = detections.filter(
    (d) => d.category === 'flagged' || d.category === 'pedestrians'
  ).length;

  // Filtered rows
  const filteredRows = detections.filter((d) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'flagged') return d.category === 'flagged' || d.category === 'pedestrians';
    return d.category === activeFilter;
  });

  return (
    <section className="p-space-sm select-none">
      <div className="bg-surface-container-low rounded-DEFAULT flex flex-col overflow-hidden border border-white/[0.04]">
        {/* Table Header & Filter Bar */}
        <div className="p-space-md bg-surface-container flex flex-wrap items-center justify-between gap-space-sm border-b border-white/[0.04]">
          <div className="flex items-center gap-space-sm flex-wrap">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-primary">table_rows</span>
              <span className="font-headline-sm text-headline-sm text-on-surface font-bold uppercase tracking-tight">
                DETECTION LEDGER
              </span>
              <span className="font-label-sm text-[10px] px-1.5 py-0.2 rounded font-mono border ml-1 uppercase text-outline">
                {isRealInference ? 'LIVE OUTPUT' : 'SYNTHETIC DEMO'}
              </span>
            </div>
            <span className="text-white/20">|</span>

            {/* Filtering Chips matching screen.png with dynamic counts */}
            <div className="flex items-center gap-1.5 font-label-sm text-label-sm">
              <button
                onClick={() => setActiveFilter('all')}
                className={`px-2 py-0.5 rounded-DEFAULT font-semibold transition-colors ${
                  activeFilter === 'all'
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-high text-on-surface hover:text-primary'
                }`}
              >
                All ({allCount})
              </button>

              <button
                onClick={() => setActiveFilter('vehicles')}
                className={`px-2 py-0.5 rounded-DEFAULT transition-colors ${
                  activeFilter === 'vehicles'
                    ? 'bg-primary text-on-primary font-semibold'
                    : 'bg-surface-container-high text-on-surface hover:text-primary'
                }`}
              >
                Vehicles ({vehiclesCount})
              </button>

              <button
                onClick={() => setActiveFilter('infrastructure')}
                className={`px-2 py-0.5 rounded-DEFAULT transition-colors ${
                  activeFilter === 'infrastructure'
                    ? 'bg-primary text-on-primary font-semibold'
                    : 'bg-surface-container-high text-on-surface hover:text-primary'
                }`}
              >
                Infrastructure ({infraCount})
              </button>

              <button
                onClick={() => setActiveFilter('flagged')}
                className={`px-2 py-0.5 rounded-DEFAULT transition-colors ${
                  activeFilter === 'flagged'
                    ? 'bg-tertiary-container text-on-tertiary-container font-semibold'
                    : 'bg-surface-container-high text-tertiary-fixed-dim hover:text-tertiary'
                }`}
              >
                Flagged / Low Conf ({flaggedCount})
              </button>
            </div>
          </div>

          {/* Export Format Action Buttons */}
          <div className="flex items-center gap-2 font-label-sm text-label-sm">
            <span className="text-outline text-[11px] font-mono">Export format:</span>
            <button
              onClick={() => exportToCSV(filteredRows)}
              className="px-2 py-1 bg-surface-container-high hover:bg-surface-container-highest text-on-surface rounded-DEFAULT font-mono transition-colors"
              title="Download Detection Ledger as CSV"
            >
              .CSV
            </button>
            <button
              onClick={() => exportToGeoJSON(filteredRows)}
              className="px-2 py-1 bg-surface-container-high hover:bg-surface-container-highest text-on-surface rounded-DEFAULT font-mono transition-colors"
              title="Download GeoJSON Feature Collection"
            >
              .GEOJSON
            </button>
            <button
              onClick={() => exportToCocoJSON(filteredRows)}
              className="px-2 py-1 bg-surface-container-high hover:bg-surface-container-highest text-on-surface rounded-DEFAULT font-mono transition-colors"
              title="Download COCO Annotation JSON"
            >
              .COCO_JSON
            </button>
          </div>
        </div>

        {/* Technical Scrollable Table */}
        <div className="overflow-x-auto max-h-72">
          <table className="w-full text-left font-label-sm text-label-sm select-text">
            <thead className="bg-surface-container-lowest text-outline sticky top-0 uppercase tracking-wider font-semibold border-b border-white/[0.04] z-10">
              <tr>
                <th className="py-2.5 px-space-md">Target ID</th>
                <th className="py-2.5 px-space-md">Predicted Class</th>
                <th className="py-2.5 px-space-md">Confidence</th>
                <th className="py-2.5 px-space-md">Bounding Box [X1, Y1, X2, Y2]</th>
                <th className="py-2.5 px-space-md">Footprint Area</th>
                <th className="py-2.5 px-space-md">Geo Location (Lat / Lon)</th>
                <th className="py-2.5 px-space-md">Status</th>
                <th className="py-2.5 px-space-md text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04] text-on-surface font-mono">
              {filteredRows.map((row) => {
                const isSelected = selectedBoxId === row.id;
                const isInfra = row.category === 'infrastructure';
                const isFlagged = row.category === 'flagged' || row.category === 'pedestrians';

                return (
                  <tr
                    key={row.id}
                    onClick={() => onSelectBox(isSelected ? null : row.id)}
                    className={`transition-colors group cursor-pointer ${
                      isSelected
                        ? 'bg-surface-container-highest border-l-2 border-primary'
                        : isFlagged
                        ? 'bg-tertiary-container/5 hover:bg-surface-container'
                        : 'hover:bg-surface-container'
                    }`}
                  >
                    <td
                      className={`py-2 px-space-md font-bold ${
                        isFlagged ? 'text-tertiary-fixed-dim' : 'text-primary'
                      }`}
                    >
                      {row.id}
                    </td>

                    <td className="py-2 px-space-md font-sans font-medium flex items-center gap-1.5">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isInfra
                            ? 'bg-secondary'
                            : isFlagged
                            ? 'bg-tertiary-fixed-dim'
                            : 'bg-primary'
                        }`}
                      />
                      <span className={isFlagged ? 'text-tertiary-fixed' : ''}>
                        {row.predictedClass}
                      </span>
                    </td>

                    <td
                      className={`py-2 px-space-md font-semibold ${
                        isInfra
                          ? 'text-secondary'
                          : isFlagged
                          ? 'text-tertiary-fixed-dim'
                          : 'text-primary'
                      }`}
                    >
                      {(row.confidence * 100).toFixed(1)}%
                    </td>

                    <td className="py-2 px-space-md text-on-surface-variant">
                      [{row.pixelCoords.join(', ')}]
                    </td>

                    <td className="py-2 px-space-md">
                      {row.footprintAreaM2 !== undefined ? `${row.footprintAreaM2} m²` : 'N/A (Pixel)'}
                    </td>

                    <td className="py-2 px-space-md text-outline">
                      {row.geoCoords
                        ? `${row.geoCoords.lat.toFixed(5)}, ${row.geoCoords.lon.toFixed(5)}`
                        : 'N/A (Pixel Frame)'}
                    </td>

                    <td className="py-2 px-space-md">
                      {isFlagged ? (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.2 bg-tertiary-container/30 text-tertiary-fixed rounded text-[9px] uppercase font-sans font-semibold border border-tertiary-container/50">
                          Review Reqd
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.2 bg-primary/10 text-primary rounded text-[9px] uppercase font-sans font-semibold border border-primary/30">
                          Verified
                        </span>
                      )}
                    </td>

                    <td className="py-2 px-space-md text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectBox(isSelected ? null : row.id);
                        }}
                        className={`transition-colors p-1 rounded hover:bg-white/5 ${
                          isFlagged
                            ? 'text-tertiary-fixed-dim hover:text-tertiary'
                            : 'text-outline group-hover:text-primary'
                        }`}
                        title="Highlight on Canvas"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {isFlagged ? 'flag' : 'center_focus_strong'}
                        </span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
