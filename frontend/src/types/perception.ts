export type DetectionCategory = 'vehicles' | 'infrastructure' | 'flagged' | 'pedestrians';

export interface BoundingBox {
  id: string;
  label: string;
  predictedClass: string;
  category: DetectionCategory;
  confidence: number;
  topPct: number;
  leftPct: number;
  widthPct: number;
  heightPct: number;
  colorScheme: 'primary' | 'secondary' | 'tertiary';
  status: 'Verified' | 'Review Reqd';
  pixelCoords: [number, number, number, number]; // [x1, y1, x2, y2]
  footprintAreaM2?: number;
  geoCoords?: { lat: number; lon: number };
}

export interface ClassDistribution {
  name: string;
  category: DetectionCategory;
  count: number;
  percentage: number;
  color: string;
}

export interface PipelineLatency {
  preprocessMs: number;
  modelCoreMs: number;
  iouNmsMs: number;
  totalMs: number; // Sum of the three measured model-stage timings (preprocess + core + postprocess)
  stageSumFps: number; // Single-image stage-sum throughput estimate = 1000 / totalMs (Estimate, not sustained throughput)
  coreFps: number; // Single-image core inference throughput estimate = 1000 / modelCoreMs (Estimate, not sustained throughput)
  routeHandlerMs?: number; // Route handler execution interval (buffer read, decode, inference, formatting)
  backendLifecycleMs?: number; // Server application-processing duration (pre-response) from request intake to response creation (stops before socket transmission)
  backendRequestMs?: number; // Legacy alias for routeHandlerMs
  clientObservedMs?: number; // Measured client HTTP round trip
  clientEndToEndFps?: number; // Single-image end-to-end throughput estimate = 1000 / clientObservedMs (Estimate, not sustained throughput)
  fps: number; // Legacy alias matching stageSumFps for backward compatibility
}

export interface ScaleProfile {
  smallCount: number;  // < 32px
  medCount: number;    // 32 - 96px
  lrgCount: number;    // > 96px
}

export interface SensorTelemetry {
  orthoFileName: string;
  resolution: string;
  gsd: string;
  missionId: string;
  altitudeAgl: string;
  pitch: string;
  timestamp: string;
  groundFootprint: string;
  isRealInference?: boolean;
}

// Backend API schemas matching backend/app/schemas.py
export interface BackendHealthResponse {
  status: string;
  api_version: string;
  model_loaded: boolean;
  checkpoint_path: string;
  model_architecture: string;
  device: string;
  device_name: string;
  cuda_available: boolean;
  cuda_version?: string | null;
  cudnn_version?: number | null;
  pytorch_version?: string | null;
  precision?: string | null;
  input_resolution?: number | null;
  load_error?: string | null;
  classes: Record<string, string>;
}

export interface BackendDetectionItem {
  target_id: string;
  class_id: number;
  class_name: string;
  confidence: number;
  bbox: [number, number, number, number];
  normalized_bbox: [number, number, number, number];
  area_pixels: number;
}

export interface BackendPredictionResponse {
  success: boolean;
  image_width: number;
  image_height: number;
  total_detections: number;
  detections: BackendDetectionItem[];
  class_counts: Record<string, number>;
  timings: {
    preprocess_ms: number;
    inference_ms: number;
    postprocess_ms: number;
    total_ms: number; // Sum of measured model-stage timings
    route_handler_ms?: number; // Route handler execution interval (pre-response serialization)
    backend_lifecycle_ms?: number; // Server application-processing duration (pre-response) obtained from response header
    backend_request_ms?: number; // Alias for route_handler_ms (backward compatibility)
    client_observed_ms?: number; // Client-observed complete HTTP round trip measured with performance.now()
  };
  device: string;
  device_name: string;
  timestamp: string;
}

// Historical Experiment Run log item
export interface ExperimentRun {
  id: string;
  timestamp: string;
  sourceFileName: string;
  imageDimensions: string;
  confThreshold: number;
  iouThreshold: number;
  imgsz: number;
  totalDetections: number;
  classCounts: Record<string, number>;
  timings: {
    preprocess_ms: number;
    inference_ms: number;
    postprocess_ms: number;
    total_ms: number; // Sum of measured model-stage timings
    route_handler_ms?: number;
    backend_lifecycle_ms?: number;
    backend_request_ms?: number;
    client_observed_ms?: number;
    stage_sum_fps?: number; // 1000 / total_ms (Single-image throughput estimate)
    core_fps?: number; // 1000 / inference_ms (Single-image throughput estimate)
    end_to_end_fps?: number; // 1000 / client_observed_ms (Single-image throughput estimate)
    fps?: number; // Legacy field for existing runs
  };
  device: string;
  deviceName: string;
  imageSrc?: string;
  detections: BoundingBox[];
}

// Ingested Dataset Item
export interface DatasetItem {
  id: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  importedAt: string;
  width?: number;
  height?: number;
  file: File;
  objectUrl: string;
}

// Persisted User Configuration Settings
export interface UserSettings {
  defaultConf: number;
  defaultIou: number;
  defaultImgSz: number;
  defaultViewMode: 'split' | 'annotated' | 'raw';
  showLabels: boolean;
  showConf: boolean;
  classHue: boolean;
  apiUrl: string;
}


