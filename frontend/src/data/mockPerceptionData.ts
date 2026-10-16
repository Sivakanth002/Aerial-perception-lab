import { BoundingBox, ClassDistribution, PipelineLatency, ScaleProfile, SensorTelemetry } from '../types/perception';

export const INITIAL_SENSOR_TELEMETRY: SensorTelemetry = {
  orthoFileName: 'DJI_MAVIC3E_ORTHO_20241018_0944Z.RAW',
  resolution: '3840×2160 @ GSD 1.4cm/px',
  gsd: 'GSD 1.41 cm/px (Optimal)',
  missionId: 'DJI-P-901',
  altitudeAgl: '120.4m AGL',
  pitch: '-89.8°',
  timestamp: '2024-10-18T09:44:12.450Z',
  groundFootprint: '54.1m × 30.5m (1,650 m²)',
};

export const INITIAL_LATENCY_METRICS: PipelineLatency = {
  preprocessMs: 1.1,
  modelCoreMs: 4.8,
  iouNmsMs: 0.9,
  totalMs: 6.8,
  stageSumFps: 147,
  coreFps: 208,
  fps: 147,
};

export const INITIAL_SCALE_PROFILE: ScaleProfile = {
  smallCount: 4,
  medCount: 38,
  lrgCount: 6,
};

export const INITIAL_CLASS_DISTRIBUTION: ClassDistribution[] = [
  { name: 'Sedans & Compacts', category: 'vehicles', count: 22, percentage: 45.8, color: 'bg-primary' },
  { name: 'SUVs / Light Pickups', category: 'vehicles', count: 14, percentage: 29.2, color: 'bg-primary/80' },
  { name: 'Commercial Vans (Fleet)', category: 'vehicles', count: 6, percentage: 12.5, color: 'bg-secondary' },
  { name: 'Solar Canopy Bays', category: 'infrastructure', count: 4, percentage: 8.3, color: 'bg-secondary-container' },
  { name: 'Pedestrians / Ground Crew', category: 'flagged', count: 2, percentage: 4.2, color: 'bg-tertiary-fixed-dim' },
];

// The 12 canonical bounding boxes rendered directly on the aerial canvas
export const CANVAS_BOUNDING_BOXES: BoundingBox[] = [
  {
    id: '#DET-001',
    label: 'solar_array #01',
    predictedClass: 'solar_canopy_bay',
    category: 'infrastructure',
    confidence: 0.96,
    topPct: 23,
    leftPct: 23,
    widthPct: 25,
    heightPct: 11,
    colorScheme: 'secondary',
    status: 'Verified',
    pixelCoords: [882, 496, 1842, 734],
    footprintAreaM2: 184.2,
    geoCoords: { lat: 37.42218, lon: -122.08442 },
  },
  {
    id: '#DET-002',
    label: 'solar_array #02',
    predictedClass: 'solar_canopy_bay',
    category: 'infrastructure',
    confidence: 0.97,
    topPct: 23,
    leftPct: 51,
    widthPct: 25,
    heightPct: 11,
    colorScheme: 'secondary',
    status: 'Verified',
    pixelCoords: [1958, 496, 2920, 734],
    footprintAreaM2: 185.0,
    geoCoords: { lat: 37.42219, lon: -122.08380 },
  },
  {
    id: '#DET-008',
    label: 'comm_van',
    predictedClass: 'commercial_van',
    category: 'vehicles',
    confidence: 0.93,
    topPct: 66,
    leftPct: 68,
    widthPct: 4.5,
    heightPct: 6.5,
    colorScheme: 'primary',
    status: 'Verified',
    pixelCoords: [2611, 1425, 2784, 1565],
    footprintAreaM2: 13.0,
    geoCoords: { lat: 37.42192, lon: -122.08340 },
  },
  {
    id: '#DET-003',
    label: 'comm_van',
    predictedClass: 'commercial_van',
    category: 'vehicles',
    confidence: 0.95,
    topPct: 66,
    leftPct: 56,
    widthPct: 4.4,
    heightPct: 6.2,
    colorScheme: 'primary',
    status: 'Verified',
    pixelCoords: [2150, 1425, 2320, 1560],
    footprintAreaM2: 12.8,
    geoCoords: { lat: 37.42194, lon: -122.08372 },
  },
  {
    id: '#DET-005',
    label: 'utility_van',
    predictedClass: 'utility_van',
    category: 'vehicles',
    confidence: 0.89,
    topPct: 79,
    leftPct: 66,
    widthPct: 5.0,
    heightPct: 6.5,
    colorScheme: 'primary',
    status: 'Verified',
    pixelCoords: [2534, 1706, 2726, 1846],
    footprintAreaM2: 13.2,
    geoCoords: { lat: 37.42177, lon: -122.08346 },
  },
  {
    id: '#DET-004',
    label: 'sedan',
    predictedClass: 'sedan',
    category: 'vehicles',
    confidence: 0.94,
    topPct: 50,
    leftPct: 44,
    widthPct: 3.4,
    heightPct: 4.2,
    colorScheme: 'primary',
    status: 'Verified',
    pixelCoords: [1689, 1080, 1820, 1170],
    footprintAreaM2: 8.4,
    geoCoords: { lat: 37.42205, lon: -122.08405 },
  },
  {
    id: '#DET-009',
    label: 'sedan',
    predictedClass: 'sedan',
    category: 'vehicles',
    confidence: 0.92,
    topPct: 52,
    leftPct: 28.5,
    widthPct: 3.5,
    heightPct: 4.2,
    colorScheme: 'primary',
    status: 'Verified',
    pixelCoords: [1094, 1123, 1228, 1214],
    footprintAreaM2: 8.5,
    geoCoords: { lat: 37.42207, lon: -122.08435 },
  },
  {
    id: '#DET-007',
    label: 'suv',
    predictedClass: 'suv',
    category: 'vehicles',
    confidence: 0.91,
    topPct: 52,
    leftPct: 70,
    widthPct: 3.6,
    heightPct: 4.4,
    colorScheme: 'primary',
    status: 'Verified',
    pixelCoords: [2688, 1123, 2826, 1218],
    footprintAreaM2: 9.1,
    geoCoords: { lat: 37.42203, lon: -122.08337 },
  },
  {
    id: '#DET-010',
    label: 'sedan',
    predictedClass: 'sedan',
    category: 'vehicles',
    confidence: 0.96,
    topPct: 75,
    leftPct: 33.5,
    widthPct: 3.4,
    heightPct: 4.2,
    colorScheme: 'primary',
    status: 'Verified',
    pixelCoords: [1286, 1620, 1416, 1710],
    footprintAreaM2: 8.3,
    geoCoords: { lat: 37.42181, lon: -122.08422 },
  },
  {
    id: '#DET-006',
    label: 'ped',
    predictedClass: 'pedestrian',
    category: 'flagged',
    confidence: 0.79,
    topPct: 89.5,
    leftPct: 50.8,
    widthPct: 1.4,
    heightPct: 2.5,
    colorScheme: 'tertiary',
    status: 'Review Reqd',
    pixelCoords: [1950, 1933, 2004, 1987],
    footprintAreaM2: 0.8,
    geoCoords: { lat: 37.42168, lon: -122.08390 },
  },
  {
    id: '#DET-011',
    label: 'ped',
    predictedClass: 'pedestrian',
    category: 'flagged',
    confidence: 0.81,
    topPct: 22,
    leftPct: 50.3,
    widthPct: 1.3,
    heightPct: 2.2,
    colorScheme: 'tertiary',
    status: 'Review Reqd',
    pixelCoords: [1931, 475, 1981, 522],
    footprintAreaM2: 0.7,
    geoCoords: { lat: 37.42235, lon: -122.08392 },
  },
  {
    id: '#DET-012',
    label: 'pickup',
    predictedClass: 'pickup',
    category: 'vehicles',
    confidence: 0.94,
    topPct: 59,
    leftPct: 56.5,
    widthPct: 3.8,
    heightPct: 4.8,
    colorScheme: 'primary',
    status: 'Verified',
    pixelCoords: [2169, 1274, 2315, 1378],
    footprintAreaM2: 9.8,
    geoCoords: { lat: 37.42199, lon: -122.08369 },
  },
];

// Full detection ledger items (48 items) matching table rows from screen.png
export const MOCK_DETECTIONS: BoundingBox[] = [
  {
    id: '#DET-001',
    label: 'solar_canopy_bay',
    predictedClass: 'solar_canopy_bay',
    category: 'infrastructure',
    confidence: 0.968,
    topPct: 23,
    leftPct: 23,
    widthPct: 25,
    heightPct: 11,
    colorScheme: 'secondary',
    status: 'Verified',
    pixelCoords: [882, 496, 1842, 734],
    footprintAreaM2: 184.2,
    geoCoords: { lat: 37.42218, lon: -122.08442 },
  },
  {
    id: '#DET-002',
    label: 'solar_canopy_bay',
    predictedClass: 'solar_canopy_bay',
    category: 'infrastructure',
    confidence: 0.971,
    topPct: 23,
    leftPct: 51,
    widthPct: 25,
    heightPct: 11,
    colorScheme: 'secondary',
    status: 'Verified',
    pixelCoords: [1958, 496, 2920, 734],
    footprintAreaM2: 185.0,
    geoCoords: { lat: 37.42219, lon: -122.08380 },
  },
  {
    id: '#DET-003',
    label: 'commercial_van',
    predictedClass: 'commercial_van',
    category: 'vehicles',
    confidence: 0.954,
    topPct: 66,
    leftPct: 56,
    widthPct: 4.4,
    heightPct: 6.2,
    colorScheme: 'primary',
    status: 'Verified',
    pixelCoords: [2150, 1425, 2320, 1560],
    footprintAreaM2: 12.8,
    geoCoords: { lat: 37.42194, lon: -122.08372 },
  },
  {
    id: '#DET-004',
    label: 'sedan',
    predictedClass: 'sedan',
    category: 'vehicles',
    confidence: 0.942,
    topPct: 50,
    leftPct: 44,
    widthPct: 3.4,
    heightPct: 4.2,
    colorScheme: 'primary',
    status: 'Verified',
    pixelCoords: [1689, 1080, 1820, 1170],
    footprintAreaM2: 8.4,
    geoCoords: { lat: 37.42205, lon: -122.08405 },
  },
  {
    id: '#DET-005',
    label: 'utility_van',
    predictedClass: 'utility_van',
    category: 'vehicles',
    confidence: 0.891,
    topPct: 79,
    leftPct: 66,
    widthPct: 5.0,
    heightPct: 6.5,
    colorScheme: 'primary',
    status: 'Verified',
    pixelCoords: [2534, 1706, 2726, 1846],
    footprintAreaM2: 13.2,
    geoCoords: { lat: 37.42177, lon: -122.08346 },
  },
  {
    id: '#DET-006',
    label: 'pedestrian',
    predictedClass: 'pedestrian',
    category: 'flagged',
    confidence: 0.793,
    topPct: 89.5,
    leftPct: 50.8,
    widthPct: 1.4,
    heightPct: 2.5,
    colorScheme: 'tertiary',
    status: 'Review Reqd',
    pixelCoords: [1950, 1933, 2004, 1987],
    footprintAreaM2: 0.8,
    geoCoords: { lat: 37.42168, lon: -122.08390 },
  },
  {
    id: '#DET-007',
    label: 'suv',
    predictedClass: 'suv',
    category: 'vehicles',
    confidence: 0.914,
    topPct: 52,
    leftPct: 70,
    widthPct: 3.6,
    heightPct: 4.4,
    colorScheme: 'primary',
    status: 'Verified',
    pixelCoords: [2688, 1123, 2826, 1218],
    footprintAreaM2: 9.1,
    geoCoords: { lat: 37.42203, lon: -122.08337 },
  },
  ...Array.from({ length: 41 }, (_, i) => {
    const num = i + 8;
    const isInfra = num <= 9;
    const isPed = num === 10;
    const isSuv = num % 3 === 0;
    const cat: 'vehicles' | 'infrastructure' | 'flagged' = isInfra ? 'infrastructure' : isPed ? 'flagged' : 'vehicles';
    const predClass = isInfra ? 'solar_canopy_bay' : isPed ? 'pedestrian' : isSuv ? 'suv' : 'sedan';
    const conf = isPed ? 0.74 + (num % 5) * 0.01 : 0.88 + (num % 10) * 0.01;
    const color: 'primary' | 'secondary' | 'tertiary' = isInfra ? 'secondary' : isPed ? 'tertiary' : 'primary';

    return {
      id: `#DET-${String(num).padStart(3, '0')}`,
      label: predClass,
      predictedClass: predClass,
      category: cat,
      confidence: parseFloat(conf.toFixed(3)),
      topPct: 30 + ((num * 7) % 55),
      leftPct: 15 + ((num * 11) % 70),
      widthPct: isInfra ? 18.0 : isPed ? 1.4 : 3.5,
      heightPct: isInfra ? 9.0 : isPed ? 2.3 : 4.4,
      colorScheme: color,
      status: isPed ? ('Review Reqd' as const) : ('Verified' as const),
      pixelCoords: [
        Math.round(400 + ((num * 73) % 2800)),
        Math.round(300 + ((num * 47) % 1500)),
        Math.round(520 + ((num * 73) % 2800)),
        Math.round(420 + ((num * 47) % 1500)),
      ] as [number, number, number, number],
      footprintAreaM2: isInfra ? 120.5 : isPed ? 0.9 : parseFloat((8.0 + (num % 6) * 1.1).toFixed(1)),
      geoCoords: {
        lat: parseFloat((37.42200 + ((num % 20) * 0.00003)).toFixed(5)),
        lon: parseFloat((-122.08400 + ((num % 20) * 0.00004)).toFixed(5)),
      },
    };
  }),
];

// Helper export functions
export function exportToCSV(detections: BoundingBox[]): void {
  const headers = ['Target ID', 'Class', 'Category', 'Confidence', 'Status', 'BBox X1', 'BBox Y1', 'BBox X2', 'BBox Y2', 'Footprint Area m2', 'Latitude', 'Longitude'];
  const rows = detections.map(d => [
    d.id,
    d.predictedClass,
    d.category,
    (d.confidence * 100).toFixed(1) + '%',
    d.status,
    d.pixelCoords[0],
    d.pixelCoords[1],
    d.pixelCoords[2],
    d.pixelCoords[3],
    d.footprintAreaM2 !== undefined ? d.footprintAreaM2 : 'N/A',
    d.geoCoords ? d.geoCoords.lat : 'N/A (Pixel Frame)',
    d.geoCoords ? d.geoCoords.lon : 'N/A (Pixel Frame)',
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `aerial_perception_detections_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToGeoJSON(detections: BoundingBox[]): void {
  const geoDetections = detections.filter(d => d.geoCoords !== undefined);

  if (geoDetections.length === 0) {
    alert('Notice: The active image is an uncalibrated survey frame with pixel-space coordinates rather than a georeferenced GIS orthophoto (no EPSG / datum attached). Please use .CSV or .COCO_JSON for pixel bounding box export.');
    return;
  }

  const featureCollection = {
    type: 'FeatureCollection',
    features: geoDetections.map(d => ({
      type: 'Feature',
      properties: {
        id: d.id,
        label: d.label,
        class: d.predictedClass,
        confidence: d.confidence,
        status: d.status,
        areaM2: d.footprintAreaM2 ?? null,
      },
      geometry: {
        type: 'Point',
        coordinates: [d.geoCoords!.lon, d.geoCoords!.lat],
      },
    })),
  };

  const jsonStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(featureCollection, null, 2));
  const link = document.createElement('a');
  link.setAttribute('href', jsonStr);
  link.setAttribute('download', `aerial_perception_geojson_${Date.now()}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToCocoJSON(
  detections: BoundingBox[],
  imageMeta?: { width: number; height: number; fileName: string }
): void {
  const imgWidth = imageMeta?.width || 3840;
  const imgHeight = imageMeta?.height || 2160;
  const fileName = imageMeta?.fileName || INITIAL_SENSOR_TELEMETRY.orthoFileName;

  const categories = Array.from(new Set(detections.map(d => d.predictedClass))).map((name, idx) => ({
    id: idx + 1,
    name,
    supercategory: 'aerial_object',
  }));

  const categoryMap = new Map(categories.map(c => [c.name, c.id]));

  const cocoData = {
    info: {
      description: 'Aerial Perception Lab Export',
      version: '1.0',
      year: new Date().getFullYear(),
      contributor: 'LOCAL OPERATOR',
      date_created: new Date().toISOString(),
    },
    images: [
      {
        id: 1,
        file_name: fileName,
        width: imgWidth,
        height: imgHeight,
      },
    ],
    categories,
    annotations: detections.map((d, index) => {
      const width = d.pixelCoords[2] - d.pixelCoords[0];
      const height = d.pixelCoords[3] - d.pixelCoords[1];
      return {
        id: index + 1,
        image_id: 1,
        category_id: categoryMap.get(d.predictedClass) || 1,
        category_name: d.predictedClass,
        bbox: [d.pixelCoords[0], d.pixelCoords[1], width, height],
        area: Math.round(width * height),
        score: d.confidence,
        iscrowd: 0,
      };
    }),
  };

  const jsonStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(cocoData, null, 2));
  const link = document.createElement('a');
  link.setAttribute('href', jsonStr);
  link.setAttribute('download', `aerial_perception_coco_${Date.now()}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
